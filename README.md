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

## Pendiente

- **Correo del formulario.** En `me-quiero-apuntar/index.html`, cambia `TU_CORREO@ejemplo.com` (atributo `data-endpoint`) por el correo que debe recibir las inscripciones. El formulario usa [FormSubmit](https://formsubmit.co): la primera inscripción manda un correo de activación a esa dirección y hay que confirmarlo una vez.
- **Dominio.** Para que `alphaensanse.es` muestre esta web, añade un archivo `CNAME` con `alphaensanse.es` y apunta el DNS del dominio a GitHub Pages.

## Cambios respecto a la web original

- Corregidas erratas: "siguente" → "siguiente", "un curso corta duración" → "un curso de corta duración", "dió" → "dio", "se realiza en a nivel mundial" → "se realiza a nivel mundial".
- Quitados los textos de plantilla que nunca se rellenaron ("Título de diapositiva", "Escriba su subtítulo aquí", "Botón").
