# ALPHA — web de Alpha en Sanse

Nueva versión de [alphaensanse.es](https://alphaensanse.es), migrada desde el editor de webs (Duda) a una web estática en GitHub Pages.

## Páginas

| Página | Archivo | Equivale a |
|---|---|---|
| Inicio | `index.html` | `alphaensanse.es/` |
| Preguntas frecuentes | `descripcion/index.html` | `alphaensanse.es/descripción` |
| Me quiero apuntar | `me-quiero-apuntar/index.html` | `alphaensanse.es/me-quiero-apuntar` |

Estilos en `assets/css/styles.css`; cuenta atrás y envío del formulario en `assets/js/main.js`.

## Imágenes y vídeo

Todas las imágenes y el vídeo de la web original están en `assets/img/` y `assets/video/`, con nombres descriptivos:

| Archivo | Dónde se usa |
|---|---|
| `alpha-en-sanse.png` | Logotipo de la cabecera |
| `logo-alpha.png` | Icono de la pestaña del navegador |
| `video-poster.jpg`, `../video/alpha-sanse.mp4` | Vídeo de la portada |
| `testimonio-karla.jpg`, `testimonio-ana.png`, `testimonio-eliana-ersys.png` | Testimonios (portada) |
| `mesa-compartida.jpg` | Foto antes de "¿Te apuntas?" (portada) |
| `comida.jpg`, `charla.jpg`, `debate.jpg` | Preguntas frecuentes; `charla.jpg` también en "Me quiero apuntar" |

No se han traído los tres marcos vacíos (`cuadros2.001/002/003`) que usaba el editor como fondo de las tarjetas.

## Formulario de inscripción

Cada inscripción se guarda en la pestaña **Inscripciones** de la [hoja de cálculo](https://docs.google.com/spreadsheets/d/1Frow9LwykxrJxQsav0mkGQFb53dFvcgI49W0u2Hv94A/edit) y llega un aviso a **secretaria@sansebastianmartir.es** (al responder, se contesta a la persona inscrita). Lo hace el script `formulario/apps-script.gs`, que se instala una vez en Google:

1. Abre la hoja de cálculo en un ordenador → **Extensiones → Apps Script**.
2. Borra lo que haya en `Código.gs`, pega el contenido de [`formulario/apps-script.gs`](https://raw.githubusercontent.com/javierscervera-rgb/Alpha/main/formulario/apps-script.gs) y guarda.
3. Elige la función **probar** y pulsa **Ejecutar**. Acepta los permisos (Revisar permisos → tu cuenta → Configuración avanzada → Ir a… → Permitir). Debe aparecer la pestaña *Inscripciones* con una fila de prueba y llegar un correo a secretaría.
4. **Implementar → Nueva implementación → Aplicación web**. *Ejecutar como:* Yo. *Quién tiene acceso:* Cualquier usuario. Pulsa **Implementar** y copia la URL que acaba en `/exec`.
5. Pega esa URL en `me-quiero-apuntar/index.html`, en `data-endpoint="…"`.

Si más adelante cambias el script, usa **Implementar → Gestionar implementaciones → Editar → Nueva versión** para que la URL siga siendo la misma.

## Dominio alphaensanse.es (IONOS)

En IONOS → **Dominios y SSL** → alphaensanse.es → **DNS**, deja así los registros de la web (los de correo, DKIM, DMARC y SPF no se tocan):

| Tipo | Nombre de host | Valor |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | javierscervera-rgb.github.io |

Los registros A y AAAA antiguos (217.160.0.192 y 2001:8d8:100f:f000::200, de MyWebsite) se editan o se desactivan; no puede quedar ninguno. Después se añade a este repositorio un archivo `CNAME` con `www.alphaensanse.es` y se activa **Enforce HTTPS** en Settings → Pages.

## Cambios respecto a la web original

- Corregidas erratas: "siguente" → "siguiente", "un curso corta duración" → "un curso de corta duración", "dió" → "dio", "se realiza en a nivel mundial" → "se realiza a nivel mundial".
- Quitados los textos de plantilla que nunca se rellenaron ("Título de diapositiva", "Escriba su subtítulo aquí", "Botón").
