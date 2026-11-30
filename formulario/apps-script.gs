/**
 * Inscripciones de Alpha en Sanse
 *
 * Recibe el formulario de "Me quiero apuntar", añade cada inscripción como
 * una fila nueva en la hoja de cálculo y avisa por correo a secretaría.
 *
 * Cómo instalarlo: ver README.md del repositorio (apartado "Formulario").
 */

const CORREO_AVISO = 'secretaria@sansebastianmartir.es';
// Hoja de cálculo donde se guardan (la pestaña se crea sola si no existe)
const ID_HOJA_CALCULO = '1Frow9LwykxrJxQsav0mkGQFb53dFvcgI49W0u2Hv94A';
const NOMBRE_HOJA = 'Inscripciones';

// Columnas de la hoja, en el mismo orden que los datos de cada inscripción
const CAMPOS = [
  'Nombre',
  'Correo',
  'Teléfono',
  'Edad aprox.',
  'Comentarios, alergias, etc.',
  '¿Viene con alguien?',
  'Situación'
];

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Campo trampa: si viene relleno, lo ha enviado un robot
  if (p._honey) return responder({ ok: true });

  if (!p.nombre || !p.correo) {
    return responder({ ok: false, error: 'Faltan el nombre o el correo.' });
  }

  const datos = [
    p.nombre,
    p.correo,
    p.telefono || '',
    p.edad || '',
    p.comentarios || '',
    p.acompanante || '',
    ((e.parameters && e.parameters.situacion) || []).join('; ')
  ].map(limpiar);

  guardarEnHoja(datos);

  try {
    avisarPorCorreo(datos);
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
    const hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(['Fecha'].concat(CAMPOS));
      hoja.getRange(1, 1, 1, CAMPOS.length + 1).setFontWeight('bold');
      hoja.setFrozenRows(1);
    }
    hoja.appendRow([new Date()].concat(datos));
  } finally {
    lock.releaseLock();
  }
}

function avisarPorCorreo(datos) {
  const lineas = CAMPOS.map(function (campo, i) {
    return campo + ': ' + (String(datos[i]).replace(/^'/, '') || '—');
  });
  const correo = String(datos[1]).replace(/^'/, '');
  const mensaje = {
    to: CORREO_AVISO,
    subject: 'Nueva inscripción en Alpha: ' + String(datos[0]).replace(/^'/, ''),
    body:
      'Ha llegado una nueva inscripción desde la web de Alpha en Sanse.\n\n' +
      lineas.join('\n') +
      '\n\nTodas las inscripciones están en la hoja de cálculo:\n' +
      SpreadsheetApp.openById(ID_HOJA_CALCULO).getUrl()
  };
  // Al pulsar "Responder" se contesta directamente a la persona inscrita
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) mensaje.replyTo = correo;
  MailApp.sendEmail(mensaje);
}

// Evita que un texto que empiece por =, +, - o @ se interprete como fórmula
// (por ejemplo, un teléfono "+34 600..." se guarda tal cual)
function limpiar(valor) {
  const texto = String(valor).trim().slice(0, 2000);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Prueba: ejecútala una vez desde el editor (botón "Ejecutar") para dar
 * permisos y comprobar que se crea la fila y llega el correo.
 * Después puedes borrar la fila de prueba de la hoja.
 */
function probar() {
  doPost({
    parameter: {
      nombre: 'Prueba de la web',
      correo: CORREO_AVISO,
      telefono: '+34 600 000 000',
      edad: '25-35',
      comentarios: 'Inscripción de prueba',
      acompanante: ''
    },
    parameters: { situacion: ['Me han invitado a hacer Alpha y quiero conocerlo'] }
  });
}
