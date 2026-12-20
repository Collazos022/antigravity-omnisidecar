# Registro de cambios

Todos los cambios relevantes del proyecto se documentan aquí siguiendo [SemVer](https://semver.org/lang/es/).

## [v1.6.0] - 2026-12-20

### Visor 3D Fase 2, filtro rápido y despliegue automatizado
- **Visor 3D — plano de corte, medición y captura:** añadidos plano de corte interactivo en ejes `X`, `Y` y `Z` con slider e inversión de lado, medición punto a punto en milímetros mediante raycasting sobre la malla y descarga directa de captura PNG.
- **Filtro rápido en el explorador (`Ctrl + P`):** barra de búsqueda instantánea en la cabecera del árbol de archivos con expansión automática de carpetas con coincidencias y limpieza rápida con `Escape`.
- **Verificación real de actualizaciones:** nuevo endpoint `GET /api/check-update` con caché de 12 horas contra GitHub Releases (`Collazos022/antigravity-omnisidecar`) y estado en vivo dentro del tooltip del logotipo (tolerante a modo sin conexión).
- **Automatización de instalación y sincronización:** añadidos `scripts/sync.js` (`npm run sync`) e instalador `install.ps1` para Windows, y publicación oficial en GitHub.

## [v1.5.0] - 2026-10-26

### Identidad, UX e integración con Antigravity 2.0
- Renombrado oficial del plugin a **OmniSidecar** (`antigravity-omnisidecar`) en manifiestos (`package.json`, `plugin.json`, `sidecars/omnisidecar/sidecar.json`), interfaz y documentación.
- Adopción del logotipo oficial con el isotipo de Antigravity en `assets/logo.svg`, `public/logo.svg` y `assets/banner.svg`.
- Tooltip interactivo en hover sobre el logotipo de la cabecera con nombre, versión, estado, descripción, enlace clicable a GitHub y lista de módulos.
- Tooltips del árbol de archivos simplificados a nombre completo y ruta absoluta.
- Apertura por defecto en la primera carpeta configurada del proyecto activo en Antigravity (`~/.gemini/config/projects/<project_id>.json` vía `conversationId`), sin depender de selecciones previas guardadas en disco.
- Apertura remota de archivos desde el chat mediante `open_omnisidecar(filePath)` en `mcp_entry.js` y endpoints `/api/open-file`, `/api/open-file-event` y `/api/open-file-ack` con confirmación de consumo.

## [v1.4.2] - 2026-10-25

### Interfaz y editor PDF
- Ajustado el color de archivos y carpetas inactivos del explorador a `#9d9d9d` para coincidir con el panel nativo Open File; el archivo activo se mantiene en `#ffffff`.
- Sustituido el icono de lápiz de la herramienta de texto en PDF por el glifo tipográfico `T`.
- Corregido el bug de arrastre en anotaciones PDF al evitar que `renderPdfAnnotations()` reconstruyera el nodo DOM durante `mousedown`; la selección y los tiradores de esquina ahora operan directo sobre el elemento activo.

## [v1.4.1] - 2026-10-25

### Recarga, atajo `Ctrl + 0` y visor 3D
- Añadido botón de recarga desde disco (`#btnReloadDocument`) junto al botón de guardar para refrescar cambios externos o descartar ediciones en código, PDF, imágenes y modelos 3D.
- Añadido el atajo `Ctrl + 0` en toda la suite para encuadrar la cámara en 3D, ajustar imágenes a la ventana o encuadrar el ancho de página en PDF.
- Configurado `side: THREE.DoubleSide` y recálculo de normales en materiales 3D para evitar caras invertidas en archivos OBJ y STL.
- Eliminada la llamada inválida `threeBBoxHelper.dispose()` en Three.js r128 y migrada la carga a `fetch` con `Cache-Control: no-cache` y `loader.parse()` para alternar entre modelos 3D sin errores.

## [v1.4.0] - 2026-10-25

### Visor 3D WebGL (Three.js)
- Incorporada la vista `#viewModel3d` para archivos `.stl`, `.obj`, `.gltf` y `.glb`, servidos en modo raw desde `/api/file?path=...&raw=1` con sus tipos MIME correspondientes.
- Barra de herramientas adaptativa que deshabilita los controles no compatibles con el formato activo e informa el motivo en tooltip (rotación automática, centrado, rejilla base XZ, modo alámbrico, caja de cotas en milímetros $X \times Y \times Z$, selector de color y reproductor de animaciones GLTF/GLB).
- Métricas de dimensiones, conteo de triángulos y formato en cabecera.
- Integración local de `public/three.bundle.js` (Three.js r128, OrbitControls, STLLoader, OBJLoader y GLTFLoader) para operar sin conexión.

## [v1.3.6] - 2026-10-25

### Visor de imágenes
- Eliminado `overflow: hidden` en `#imageCheckerBackdrop` y aplicada transformación `translate(panX, panY) scale(imageZoomScale)` para evitar recortes en niveles altos de zoom.
- Activado `image-rendering: pixelated` por encima de 200% de zoom para conservar bordes nítidos en sprites e iconos.

## [v1.3.5] - 2026-10-25

### Paneo y zoom de imágenes
- Añadido arrastre con botón izquierdo (`cursor: grab` / `grabbing`) sobre imágenes ampliadas.
- Ajustado el zoom con rueda del ratón para enfocar hacia la posición actual del cursor.
- Añadido doble clic para alternar entre ajuste a ventana y escala 100% (1:1).

## [v1.3.4] - 2026-10-25

### Inicio limpio y visor de imágenes
- Eliminada la apertura automática del primer archivo del repositorio al cargar el panel; ahora inicia en estado vacío hasta que el usuario o un evento MCP elija un documento.
- Incorporada la vista `#viewImage` para `.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.webp`, `.ico`, `.bmp` y `.avif` con fondo cuadriculado, lectura de resolución nativa y peso, controles de zoom y alternancia entre vista gráfica y código XML en archivos `.svg`.

## [v1.3.3] - 2026-10-25

### Explorador redimensionable
- Añadido divisor vertical interactivo (`#sidebarResizer`) con rango de 120 px a 650 px y persistencia en `localStorage` (`ws_sidebar_width`).
- Eliminado el nodo raíz duplicado en el árbol de archivos; ahora muestra directamente el primer nivel con subcarpetas colapsadas por defecto.
- Unificado el cambio de carpeta haciendo clic sobre el título del repositorio (`#btnChangeWorkspace`).

## [v1.3.2] - 2026-10-25

### Detección dinámica de workspace
- Eliminadas las rutas fijas en servidor y cliente.
- Añadida consulta a `conversation_summaries.db` mediante `node:sqlite`, soporte para `ANTIGRAVITY_WORKSPACE_ROOT` / `WORKSPACE_ROOT` y modal `#workspaceModal` con lista de proyectos recientes y cambio manual de carpeta.

## [v1.3.1] - 2026-10-25

### Estabilidad de edición en PDF
- Preservadas las anotaciones activas tras guardar e incrustados metadatos `WORKSPACE_STUDIO_META` en el campo `Subject` del PDF para permitir re-edición posterior.
- Corregido el desfase entre el canvas y la capa de anotaciones eliminando `max-width: 100%` en `#pdfCanvas` y ajustando la línea base de texto en `pdf-lib`.
- Cancelación ordenada de tareas concurrentes de `PDF.js` (`RenderTask.cancel()`) al cambiar zoom o guardar.

## [v1.3.0] - 2026-10-25

### Suite de edición de PDF
- Incorporado `pdf-lib.min.js` en local y endpoint `POST /api/save-pdf` para escritura binaria en disco.
- Añadidas herramientas de selección y redimensión, cajas de texto con edición por doble clic, corrector blanco, rectángulos, resaltador, inserción de firmas PNG/JPG y borrado con `Delete` / `Backspace`.

## [v1.2.3] - 2026-10-25

### Ajustes de interfaz
- Barras de desplazamiento discretas con pista transparente.
- Fuente del editor ajustada a `Consolas, 'Courier New', monospace` en `13px` / `19px` de altura de línea y árbol sin chevrones.
- Reubicado el botón de guardar al inicio de la cabecera y eliminado el botón redundante de descarga.

## [v1.2.2] - 2026-10-25

### Fuentes embebidas y arranque de editor
- Incrustación en Base64 de Codicons (`codicon.ttf`) y Seti UI (`seti.woff`) para evitar bloqueos por CSP en el WebView.
- Corregida la visibilidad de `.empty-panel` para no cubrir el editor CodeMirror 6 ni las vistas previas.

## [v1.2.1] - 2026-10-25

### Resolución de estáticos y manejo de errores
- Implementada `resolvePublicDir()` en `server.js` para localizar `public/` tanto en desarrollo como dentro del paquete sidecar.
- Añadido manejo de errores en `fs.createReadStream` para devolver HTTP 404/500 sin detener el proceso Node.

## [v1.2.0] - 2026-10-25

### CodeMirror 6 y tablas Markdown
- Migración del editor a CodeMirror 6 (`codemirror.bundle.js`) con plegado de código, numeración de líneas, emparejamiento de delimitadores, historial y tema oscuro `#121212`.
- Soporte de vista previa Markdown (`marked.min.js`) y formateador de tablas (`tableEditor.js`) con navegación `Tab` / `Shift + Tab` e inserción de filas con `Ctrl + Shift + T`.

## [v1.1.0] - 2026-10-25

### Explorador jerárquico y acciones rápidas
- Árbol multinivel de carpetas y archivos con plegado interactivo.
- Botones de copiar contenido, copiar ruta, búsqueda flotante (`Ctrl + F`) y apertura en el Explorador de archivos de Windows (`/api/reveal`).

## [v1.0.0] - 2026-10-24

### Lanzamiento inicial
- Servidor HTTP local para el panel auxiliar de Antigravity 2.0 con editor HTML/CSS, vista previa en vivo con recarga automática, visor de PDF, iconos Codicons y Seti UI, adaptación de tema claro/oscuro y servidor MCP inicial.
