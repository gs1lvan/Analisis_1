# Compás · Análisis musical

App estática de estudio con 49 documentos, 149 páginas de lectura y 111 tarjetas de repaso.

Abre `index.html` con todas las carpetas junto a él o consulta [LEEME.txt](LEEME.txt) para servirla desde tu NAS con Docker.

El progreso se guarda en el navegador; se puede exportar e importar mediante JSON. No se sincroniza automáticamente.

Incluye los materiales originales sin cambios y avisos sobre las distintas obras de Monteverdi presentes en el material. Los documentos PAU corresponden al curso 2025-2026. No hay grabaciones de audio.

## Repaso de documentos de texto

Los 18 documentos de texto incluyen un resumen con referencias a sus páginas, tarjetas y un test final con explicaciones. Hay 94 preguntas repartidas según la extensión y el contenido de cada documento. Las partituras, los esquemas gráficos y el archivo que solo contiene un enlace conservan su visor de consulta. En los documentos mixtos el repaso se basa exclusivamente en las páginas escritas.

En Inicio, «Ver documentos con repaso» abre el filtro correspondiente. En el visor, «Repasar documento» permite ir al resumen y al test final. Los resultados se guardan en este navegador y se incluyen en las copias del progreso. Se mantiene la compatibilidad con las copias anteriores.

`repaso-contenidos.js` contiene los resúmenes, preguntas y referencias de fuente; `repaso.js` gestiona el repaso en el visor.
