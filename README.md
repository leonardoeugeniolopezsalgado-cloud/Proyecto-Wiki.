# Saga Wiki: Star Wars
**Alumno:** _____ **No. de control:** _____ **Grupo:** _____  
**Aplicación publicada:** _____ **Video:** _____

## Introducción y justificación
Wiki sobre Star Wars, una saga con muchos personajes, naves y planetas fáciles de clasificar. _(Agrega por qué la elegiste tú.)_

## Objetivos
General: desarrollar y publicar una wiki web que integre las unidades 1 a 4.
Específicos: consultar, buscar y filtrar registros; administrarlos; intercambiarlos en XML.

## Tecnologías
HTML5, CSS3, JavaScript, XML, DTD, XSLT, Python 3 y SQLite.

## Arquitectura (cliente-servidor, 3 capas)
```mermaid
flowchart LR
 N[Navegador: HTML, CSS, JS] <-->|HTTP: XML y JSON| S[servidor.py] <--> B[(SQLite)]
```
- **2 capas:** el cliente habla directo con los datos. **3 capas:** presentación, lógica y datos (este proyecto). **N capas:** se agregan caché, balanceadores o microservicios.
- **Web 1.0:** páginas de solo lectura. **2.0:** el usuario participa (comentarios, administración). **3.0:** datos semánticos y servicios descentralizados.
- **Seguridad:** escape de HTML contra XSS, consultas parametrizadas, servidor solo en localhost, bloqueo de /database y HTTPS en GitHub Pages. La administración no tiene inicio de sesión: antes de publicar un backend habría que agregarlo.

## Bocetos
Barra superior con buscador, menú lateral y contenido (ver `docs/propuesta.svg`). En celular el menú pasa a horizontal.

## Estructura
`index.html`, `css/`, `js/`, `data/` (XML, DTD, XSL), `backend/`, `database/`, `docs/`.

## Código principal (js/app.js)
- `cargar` y `parsear`: piden el XML y lo leen con DOMParser.
- `pintar` y `vistas`: cambian de vista según el hash.
- `filtrar`: búsqueda, categoría, favoritos y orden.
- `cambiar`: alta, edición y baja.
- `arte`: genera cada ilustración en SVG.

## Base de datos y servicio XML
Tabla `registros` (ver `database/schema.sql`). Se llena desde el XML la primera vez. `GET /api/catalogo.xml` devuelve XML; `POST` y `DELETE /api/registros` modifican datos. Borra `wiki.db` para recargar el XML.

## XML, DTD y XSLT
`data/catalogo.xml` tiene 15 registros definidos por `catalogo.dtd`.
Validar: `xmllint --noout --valid data/catalogo.xml`
Transformar: `xsltproc data/catalogo.xsl data/catalogo.xml > data/catalogo.html`

- **SGML:** estándar para definir lenguajes de marcado. **XML:** subconjunto estricto de SGML para datos. **XHTML:** HTML con reglas de XML.
- **SAX:** lee por eventos, usa poca memoria. **DOM:** carga el árbol completo y permite modificarlo.

## Instalación local
Con Python 3: `python backend/servidor.py` y abre http://localhost:8000

## Manual de usuario
Usa el menú o el buscador. En el catálogo filtra y ordena; en cada ficha marca favoritos; en Administrar agrega, edita o elimina. Para poner imagen: guárdala en `assets/` y escribe `assets/archivo.jpg` en el campo imagen, con su crédito.

## En línea y en local
En GitHub Pages funciona el frontend; administración y comentarios se guardan solo en el navegador. La base de datos y el servicio XML requieren ejecución local.

## Capturas, problemas y conclusiones
_(Completa con tus capturas, lo que se te complicó y tus conclusiones.)_

## Referencias y créditos
- StarWars.com Databank: https://www.starwars.com/databank
- MDN Web Docs: https://developer.mozilla.org/es/
- Ilustraciones generadas por el código del proyecto. Desarrollo apoyado con IA.
