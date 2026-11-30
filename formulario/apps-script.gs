/**
 * Inscripciones de Alpha en Sanse
 *
 * Recibe el formulario de "Me quiero apuntar" de la web, añade cada inscripción
 * como una fila nueva en "Hoja 1" de la hoja de cálculo "Alpha enero 2027"
 * (las mismas columnas que usaba la web antigua) y avisa por correo a secretaría.
 */

const CORREO_AVISO = 'secretaria@sansebastianmartir.es';
const ID_HOJA_CALCULO = '1Frow9LwykxrJxQsav0mkGQFb53dFvcgI49W0u2Hv94A';
const ID_PESTANA = 0; // "Hoja 1" (gid=0 en la dirección de la hoja)
const TITULO_FORMULARIO = 'Contáctenos';

// Cada dato de la web y cómo reconocer su columna por el encabezado de la fila 1.
// Si hay dos columnas con el mismo encabezado, se usa la primera.
const CAMPOS = [
  { clave: 'fecha',       etiqueta: 'Fecha',                 columna: /submission date|fecha/i },
  { clave: 'formulario',  etiqueta: 'Formulario',            columna: /form title|formulario/i },
  { clave: 'nombre',      etiqueta: 'Nombre',                columna: /^name$|nombre/i },
  { clave: 'correo',      etiqueta: 'Correo',                columna: /email|correo/i },
  { clave: 'telefono',    etiqueta: 'Teléfono',              columna: /phone|tel[eé]fono/i },
  { clave: 'edad',        etiqueta: 'Edad aprox.',           columna: /edad/i },
  { clave: 'comentarios', etiqueta: 'Comentarios, alergias', columna: /comentario/i },
  { clave: 'acompanante', etiqueta: '¿Viene con alguien?',   columna: /vienes|amigo/i },
  { clave: 'situacion',   etiqueta: 'Situación',             columna: /selecciona|situaci/i }
];

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Campo trampa: si viene relleno, lo ha enviado un robot
  if (p._honey) return responder({ ok: true });

  if (!p.nombre || !p.correo) {
    return responder({ ok: false, error: 'Faltan el nombre o el correo.' });
  }

  const datos = {
    fecha: Utilities.formatDate(new Date(), 'UTC', "yyyy-MM-dd HH:mm:ss 'UTC'"),
    formulario: TITULO_FORMULARIO,
    nombre: limpiar(p.nombre),
    correo: limpiar(p.correo),
    telefono: limpiar(p.telefono),
    edad: limpiar(p.edad),
    comentarios: limpiar(p.comentarios),
    acompanante: limpiar(p.acompanante),
    situacion: limpiar(((e.parameters && e.parameters.situacion) || []).join(', '))
  };

  const fila = guardarEnHoja(datos);

  try {
    avisarPorCorreo(datos, fila);
  } catch (err) {
    // La inscripción ya está guardada aunque falle el aviso
    console.error('No se pudo enviar el aviso por correo: ' + err);
  }

  return responder({ ok: true });
}

function guardarEnHoja(datos) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const libro = SpreadsheetApp.openById(ID_HOJA_CALCULO);
    let hoja = libro.getSheets().filter(function (h) { return h.getSheetId() === ID_PESTANA; })[0];
    if (!hoja) {
      hoja = libro.getSheetByName('Inscripciones web') || libro.insertSheet('Inscripciones web');
    }
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(CAMPOS.map(function (c) { return c.etiqueta; }));
      hoja.setFrozenRows(1);
    }

    // Coloca cada dato en la columna cuyo encabezado le corresponde
    const encabezados = hoja.getRange(1, 1, 1, Math.max(hoja.getLastColumn(), 1)).getValues()[0];
    const fila = encabezados.map(function () { return ''; });
    const usadas = {};
    CAMPOS.forEach(function (campo) {
      for (let i = 0; i < encabezados.length; i++) {
        if (!usadas[i] && campo.columna.test(String(encabezados[i]).trim())) {
          fila[i] = datos[campo.clave] || '';
          usadas[i] = true;
          break;
        }
      }
    });

    hoja.appendRow(fila);
    return hoja.getLastRow();
  } finally {
    lock.releaseLock();
  }
}

function avisarPorCorreo(datos, fila) {
  const sinApostrofo = function (v) { return String(v || '').replace(/^'/, ''); };
  const lineas = CAMPOS
    .filter(function (c) { return c.clave !== 'fecha' && c.clave !== 'formulario'; })
    .map(function (c) { return c.etiqueta + ': ' + (sinApostrofo(datos[c.clave]) || '—'); });
  const correo = sinApostrofo(datos.correo);
  const url = 'https://docs.google.com/spreadsheets/d/' + ID_HOJA_CALCULO + '/edit#gid=' + ID_PESTANA + '&range=A' + fila;

  const mensaje = {
    to: CORREO_AVISO,
    subject: 'Nueva inscripción en Alpha: ' + sinApostrofo(datos.nombre),
    body:
      'Ha llegado una nueva inscripción desde la web de Alpha en Sanse.\n\n' +
      lineas.join('\n') +
      '\n\nEstá en la fila ' + fila + ' de la hoja de cálculo:\n' + url
  };
  // Al pulsar "Responder" se contesta directamente a la persona inscrita
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) mensaje.replyTo = correo;
  MailApp.sendEmail(mensaje);
}

// Evita que un texto que empiece por =, +, - o @ se interprete como fórmula
// (por ejemplo, un teléfono "+34 600..." se guarda tal cual)
function limpiar(valor) {
  const texto = String(valor || '').trim().slice(0, 2000);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Prueba: ejecútala desde el editor (botón "Ejecutar") para dar permisos y
 * comprobar que se añade la fila y llega el correo. Luego borra esa fila.
 */
function probar() {
  doPost({
    parameter: {
      nombre: 'PRUEBA web nueva (borrar)',
      correo: CORREO_AVISO,
      telefono: '+34 600 000 000',
      edad: '25-35',
      comentarios: 'Inscripción de prueba',
      acompanante: 'No'
    },
    parameters: { situacion: ['Me han invitado a hacer Alpha y quiero conocerlo'] }
  });
}
