# Registro de Cambios (Changelog)

Todas las novedades notables de este proyecto están documentadas en este archivo según el estándar [SemVer](https://semver.org/lang/es/).

## [v1.5.0] - 2026-10-26

### 🚀 Nueva Identidad Oficial de Marca: Antigravity OmniSidecar
- **Bautizo y Renombramiento de la Suite**:
  - Transformación integral del nombre del proyecto a **Antigravity OmniSidecar**, reflejando su integración directa con Antigravity 2.0 y su naturaleza multifacética ("Omni-": 3D, PDF, imágenes, código) y su rol como microservicio y compañero lateral ("-Sidecar") en el Auxiliary Pane.
  - Sincronización de manifiestos (`package.json`, `plugin.json`, `sidecar.json`), cabecera de la interfaz, tooltips e indicadores de estado.
  - Creación de 4 propuestas de logotipos vectoriales minimalistas y geométricos de alta fidelidad, con adopción del isotipo oficial de Antigravity en la identidad definitiva.

## [v1.4.2] - 2026-10-25

### 🎨 Colorimetría de la Lista de Archivos Idéntica a Open File (#9d9d9d)
- **Sincronización Cromática con Antigravity 2.0**:
  - Verificado y ajustado el color de fuente de los archivos y carpetas inactivos del explorador al valor exacto `#9d9d9d` (sustituyendo el tono anterior más claro `#cccccc`), logrando paridad visual total con el panel nativo de Open File.
  - El archivo activo / seleccionado se mantiene destacado en color más claro (`#ffffff`) con fondo resaltado para máxima legibilidad.

### 🎨 Icono Tipográfico "T" para la Herramienta de Texto en PDF
- **Sustitución de Icono Genérico**:
  - Reemplazado el icono de lápiz (`codicon-edit`) por un glifo tipográfico estilizado **"T"** (`<span class="pdf-text-tool-glyph">T</span>`), alineándose con los estándares visuales de herramientas de edición de documentos PDF (como Adobe Acrobat).

### 🐛 Corrección de Selección y Arrastre en Anotaciones PDF
- **Preservación del Árbol DOM Durante `mousedown`**:
  - Corregido el bug donde `renderPdfAnnotations()` destruía el elemento (`itemEl`) del DOM antes de iniciar `handleDragStart`, provocando que las anotaciones no se movieran en pantalla al arrastrarlas con el mouse.
  - Implementada selección reactiva directa en el DOM (`.selected` y tiradores de esquina `.handle`) sin vaciar la capa, activando automáticamente la herramienta de selección (`select`) y garantizando arrastre y redimensionamiento fluidos.

## [v1.4.1] - 2026-10-25

### ✨ Botón de Recargar Archivo y Atajo Universal de Ajuste (<kbd>Ctrl</kbd> + <kbd>0</kbd>)
- **Botón Recargar Documento (`#btnReloadDocument`)**:
  - Incorporado botón interactivo en la cabecera principal junto al de Guardar (`<i class="codicon codicon-refresh"></i>`) para volver a cargar la versión actual del archivo directamente desde el disco, descartando cambios pendientes o refrescando ediciones externas en código, PDF, imágenes o modelos 3D.
- **Atajo Universal de Ajuste y Centrado (<kbd>Ctrl</kbd> + <kbd>0</kbd>)**:
  - Implementado atajo de teclado en todos los visores:
    - **Visor 3D**: Centra el modelo y encuadra la cámara a vista isométrica óptima para visualizar la pieza tridimensional completa.
    - **Visor de Imágenes**: Ajusta la imagen a la ventana (*Fit*) reseteando desplazamientos de paneo.
    - **Visor PDF**: Ajusta el ancho de página a la anchura del contenedor (*Fit Width*).

### 🐛 Corrección de Normales/Culling en OBJ y Transición Fluida entre Modelos 3D
- **Sombreado Bidireccional (`side: THREE.DoubleSide`) y Recálculo de Normales**:
  - Configurado `side: THREE.DoubleSide` en los materiales de STL, OBJ, GLTF y GLB para erradicar caras invisibles o invertidas cuando el archivo tiene un orden horario de vértices, y computadas normales de vértices automáticas.
  - Corregido el archivo de prueba `piramide_muestra.obj` con normales orientadas hacia el exterior.
- **Corrección de Error Fatal al Alternar entre Archivos 3D**:
  - Eliminada llamada errónea `threeBBoxHelper.dispose()` (inexistente en `LineSegments` de Three.js r128) que lanzaba un `TypeError` no controlado, interrumpiendo la carga al cambiar de documento.
  - Adopción de `fetch` nativo con `Cache-Control: no-cache` y parseo directo (`loader.parse()`), garantizando transiciones instantáneas y actualización impecable de la barra de cotas al cambiar entre cualquier modelo 3D.

## [v1.4.0] - 2026-10-25

### ✨ Visor Integrado de Modelos 3D WebGL (Three.js) - Fase 1: STL, OBJ, GLTF y GLB
- **Soporte Nativo de Formatos 3D**:
  - Incorporada nueva vista dedicada `#viewModel3d` para la inspección paramétrica y visualización acelerada por GPU de archivos `.stl`, `.obj`, `.gltf` y `.glb`.
  - Servido directo y binario/raw a través de la API (`/api/file?path=...&raw=1`) con tipos MIME normalizados (`model/stl`, `model/obj`, `model/gltf+json`, `model/gltf-binary`).
- **Barra de Herramientas Dinámica con Adaptación de Capacidades**:
  - Todas las herramientas se exhiben en la barra superior del visor 3D, desactivándose en gris (`disabled` / `.disabled` con tooltip explicativo del motivo) aquellas que no son compatibles con el archivo en curso, y habilitándose las soportadas.
  - **Rotación Automática Continua (Auto-Rotate)**: Giro orbital suave en 360° para inspección estética.
  - **Reset y Centrado de Cámara**: Reposicionamiento instantáneo de la cámara a vista isométrica óptima centrando la pieza.
  - **Rejilla Base / Cama de Impresión**: Cuadrícula de coordenadas XZ en milímetros adaptativa al volumen de la pieza.
  - **Modo Alámbrico (Wireframe)**: Alternancia entre sólido con iluminación de estudio y visualización de la malla poligonal.
  - **Caja de Cotas y Bounding Box**: Límites espaciales tridimensionales con cálculo exacto en milímetros ($X \times Y \times Z$ mm).
  - **Selector de Color Dinámico**: Personalización en vivo del tono de material para piezas mecánicas STL y OBJ; atenuado en modelos GLTF con texturas PBR integradas para preservar su apariencia original.
  - **Reproductor de Animaciones 3D**: Soporte para clips de animación en modelos GLTF/GLB con control de Play/Pausa; deshabilitado en gris de forma preventiva para formatos estáticos como STL y OBJ.
- **Métricas Geométricas y de Impresión 3D en Tiempo Real**:
  - Badges informativos en cabecera: Dimensiones físicas exactas en milímetros, conteo total de triángulos/polígonos e indicador del formato del archivo activo.
- **Autonomía 100% Offline (Zero Dependencies Externas)**:
  - Generado e integrado `public/three.bundle.js` autónomo conteniendo Three.js r128, OrbitControls, STLLoader, OBJLoader y GLTFLoader sin requerir conexión a internet ni CDNs.

## [v1.3.6] - 2026-10-25

### 🐛 Corrección de Recorte Rectangular en Zoom de Imágenes
- **Erradicación del Recorte por Flexbox y Overflow**:
  - Eliminado `overflow: hidden` del contenedor inmediato de la imagen (`#imageCheckerBackdrop`).
  - Adopción del modelo de transformación por GPU `translate(panX, panY) scale(imageZoomScale)` sobre el contenedor absoluto, permitiendo que la imagen crezca a cualquier porcentaje (ej. 465%, 1000%) sin ser truncada ni cortada en los bordes.
- **Renderizado Adaptativo de Píxeles**:
  - Activación automática de `image-rendering: pixelated` cuando la escala de zoom supera el 200%, manteniendo nítidos los bordes de sprites, iconos y recursos de baja resolución.

## [v1.3.5] - 2026-10-25

### ✨ Paneo y Arrastre con el Mouse en el Visor de Imágenes (*Pan & Drag*)
- **Desplazamiento Interactivo por Arrastre (<kbd>Drag to Pan</kbd>)**:
  - Incorporada funcionalidad completa de paneo: cuando una imagen se amplía o se coloca en modo 1:1, puedes hacer clic y arrastrar con el botón izquierdo del ratón para explorar cualquier detalle sin restricciones.
  - Indicadores visuales de cursor nativo: `cursor: grab` en reposo y `cursor: grabbing` durante el arrastre activo.
  - Transformación acelerada por GPU (`transform: translate`) sin cortes de flexbox ni barras de desplazamiento toscas.
- **Zoom Inteligente hacia la Posición del Cursor**:
  - Al girar la rueda del ratón sobre el lienzo, el aumento o reducción se focaliza de forma intuitiva directamente sobre el punto donde se encuentra el cursor.
- **Atajo Rápido de Doble Clic**:
  - Doble clic sobre la imagen o el lienzo para alternar instantáneamente entre la vista *Ajustada a la ventana* y la resolución al *100% (1:1)*.

## [v1.3.4] - 2026-10-25

### 🐛 Corrección de Apertura Forzada y ✨ Visor Integrado de Imágenes
- **Corrección Crítica de Apertura Forzada de Archivos**:
  - Eliminada la instrucción que forzaba la carga del primer archivo encontrado en el repositorio (`executeLoadFile(allFiles[0])`).
  - El espacio de trabajo inicia y cambia de repositorio en un estado limpio ("*Ningún documento abierto*"), permitiendo al usuario decidir qué archivo inspeccionar sin bloqueos accidentales al abrir archivos binarios o pesados.
- **Visor Integrado de Imágenes Autónomo**:
  - Incorporada nueva vista `#viewImage` para visualización nativa de formatos: `.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.webp`, `.ico`, `.bmp` y `.avif`.
  - Fondo de lienzo cuadriculado transparente (*checkered backdrop*) estilo VS Code / Photoshop.
  - Indicadores en tiempo real de resolución nativa (`ancho × alto px`) y peso del archivo en la barra de herramientas y pie de estado.
  - Controles de zoom dedicados: *Ajustar a ventana*, tamaño original *1:1*, botones de acercar/alejar y soporte de zoom con rueda del ratón manteniendo pulsado <kbd>Ctrl</kbd>.
  - Soporte bidireccional para `.svg`: vista previa renderizada gráfica por defecto con botón para alternar a edición de código fuente XML en CodeMirror 6.

## [v1.3.3] - 2026-10-25

### ✨ Redimensionamiento de Panel, Explorador Directo y Limpieza de UI
- **Redimensionamiento Fluido de la Columna de Archivos (Splitter con el Mouse)**:
  - Incorporación de un divisor vertical interactivo (`#sidebarResizer`) entre el área central de trabajo y el panel del explorador.
  - Ajuste en tiempo real del ancho con el mouse mediante arrastre horizontal (con límites min 120px / max 650px).
  - Persistencia del ancho personalizado en `localStorage` (`ws_sidebar_width`) para conservar la dimensión entre aperturas del panel.
  - Sincronización con el botón de alternancia de vista (`btnToggleExplorer`).
- **Exploración Directa de Archivos y Subcarpetas (Sin Carpeta Raíz Duplicada)**:
  - Eliminación del nodo raíz redundante en la lista de archivos. Dado que el nombre y ruta del repositorio activo ya se presentan de forma clara y accesible en la cabecera del explorador, el listado ahora expone directamente los archivos y subcarpetas del repositorio en primer nivel.
  - Mantenimiento del comportamiento de inicio: todas las subcarpetas arrancan colapsadas/cerradas por defecto.
- **Simplificación y Limpieza de la Cabecera del Explorador**:
  - Removido el botón redundante de cambio de carpeta junto al icono de actualizar.
  - La acción de alternar o seleccionar un nuevo espacio de trabajo se realiza de forma limpia haciendo clic directamente sobre el título del repositorio (`#btnChangeWorkspace`).

## [v1.3.2] - 2026-10-25

### ✨ Detección Dinámica de Workspace y Selector Interactivo de Proyectos
- **Eliminación Total de Rutas Hardcodeadas**:
  - Erradicada por completo la ruta fija `mysterious-fermi` en el servidor y cliente.
  - Implementada resolución dinámica en cascada para detectar automáticamente el repositorio del proyecto activo donde se ejecuta la extensión en Antigravity 2.0.
- **Detección Automática mediante Base de Datos y Variables de Entorno de Antigravity**:
  - Consulta directa a `conversation_summaries.db` mediante el módulo nativo `node:sqlite` para emparejar `process.env.ANTIGRAVITY_PROJECT_ID` con la ruta física del workspace del usuario.
  - Soporte de variables `ANTIGRAVITY_WORKSPACE_ROOT` y `WORKSPACE_ROOT`.
  - Fallback limpio al último espacio de trabajo activo o al directorio de proyectos del usuario.
- **Selector y Modal Interactivo de Espacios de Trabajo**:
  - Nuevo modal moderno `#workspaceModal` accesible desde la cabecera del explorador (`#btnChangeWorkspace` y `#btnSwitchWorkspace`).
  - Campo de texto para abrir o pegar cualquier ruta de carpeta o repositorio del sistema con validación inmediata.
  - Historial de proyectos recientes detectados en Antigravity con selección directa a 1 clic.
  - Endpoints de backend `GET /api/workspace-info` y `POST /api/set-workspace` con persistencia de la selección en `active_workspace.json`.

## [v1.3.1] - 2026-10-25

### 🐛 Correcciones Críticas de Edición y Persistencia en PDFs
- **Persistencia y Re-edición Continua de Textos Guardados**:
  - Eliminación del vaciado destructivo de anotaciones (`annotationsByPage`) al guardar. Las cajas de texto, rectángulos y formas se mantienen activas e interactivas en pantalla tras guardar.
  - Incrustación de metadatos `WORKSPACE_STUDIO_META` en el campo `Subject` del documento PDF. Al reabrir cualquier PDF previamente editado con Workspace Studio, todos los elementos se recuperan automáticamente como objetos seleccionables y editables con doble clic.
  - Soporte de reescritura limpia mediante borrado selectivo (*whiteout mask*): al modificar un texto guardado o mover una caja de lugar, la posición anterior se blanquea de forma transparente en el flujo vectorial para evitar superposiciones o texto doble.
- **Corrección de Desfase y Desalineación Geométrica (Offset)**:
  - Eliminación de la regla restrictiva `max-width: 100%` en `#pdfCanvas`, garantizando correspondencia pixel a pixel (1:1) entre el búfer del canvas, el envoltorio y la capa de anotación independientemente del ancho del panel auxiliar.
  - Normalización de la tipografía DOM (`line-height: 1; padding: 0; margin: 0; display: block;`) y cálculo matemático exacto de la línea base vectorial de fuentes TrueType/Type1 en `pdf-lib` (`textY = pageH - ann.y - (0.75 * fontSize)`).
- **Manejo Resiliente de Renderizado en `PDF.js`**:
  - Cancelación ordenada de tareas de renderizado concurrentes (`RenderTask.cancel()`) para erradicar fallos `Cannot draw on canvas while another render is in progress` al guardar o cambiar de zoom.

## [v1.3.0] - 2026-10-25

### ✨ Suite Integral de Edición Interactiva de Documentos PDF
- **Motor de Edición PDF Autónomo (`pdf-lib`)**:
  - Incorporación local de `pdf-lib.min.js` (525 KB) sin dependencias nativas externas para manipulación, compilación y renderizado de archivos PDF directamente en el cliente.
  - Endpoint de servidor `POST /api/save-pdf` para persistencia atómica y segura de buffers binarios modificados en disco local.
- **Herramientas de Edición Visual**:
  - **Selector / Cursor (`codicon-cursor`)**: Selección, arrastre (*drag to move*) y redimensión fluida de elementos en tiempo real mediante 4 tiradores angulares (*resize handles*).
  - **Caja de Texto (`codicon-edit`)**: Inserción de textos con edición en línea directa mediante doble clic, selector de tamaños de tipografía (9 a 32 pt) y paleta de color.
  - **Corrector Blanco / Whiteout (`codicon-clear-all`)**: Herramienta de arrastre para cubrir y ocultar texto existente o áreas no deseadas con un rectángulo blanco opaco para corrección inmediata.
  - **Rectángulos y Formas (`codicon-symbol-misc`)**: Dibujo de marcos y rectángulos vectoriales con color personalizable.
  - **Resaltador (`codicon-paintcan`)**: Resaltado translúcido de pasajes de texto o secciones clave en modo multiplicar (*mix-blend-mode*).
  - **Firma e Imágenes PNG/JPG (`codicon-file-media`)**: Inserción e incrustación de firmas digitalizadas o imágenes en páginas PDF conservando su proporción de aspecto.
  - **Eliminación de Elementos (`codicon-trash`)**: Botón contextual y soporte de atajos de teclado <kbd>Delete</kbd> y <kbd>Backspace</kbd> para suprimir la anotación seleccionada.
- **Flujo de Guardado y Sincronización**:
  - Habilitación del botón **Guardar** (`codicon-save`) y del atajo global <kbd>Ctrl</kbd> + <kbd>S</kbd> para documentos `.pdf`.
  - Transformación matemática exacta entre coordenadas DOM de pantalla (origen superior-izquierdo) y coordenadas vectoriales PDF estándar (origen inferior-izquierdo).
  - Recarga automática del visor `PDF.js` con el nuevo archivo consolidado tras el guardado.

## [v1.2.3] - 2026-10-25

### ✨ Mejoras de Interfaz y Usabilidad (UX)
- **Barras de Desplazamiento Transparentes Estilo Antigravity 2.0**:
  - Implementación de reglas personalizadas para `::-webkit-scrollbar` en toda la interfaz (`*`, `.cm-scroller`, `.markdown-scroll-area`, `.explorer-file-list`), con fondo de pista 100% transparente y thumb sutil semitransparente sin botones de flechas.
- **Tipografía y Proporciones Idénticas a `openFile`**:
  - Sincronización de la fuente del editor de código a `Consolas, 'Courier New', monospace` con tamaño `13px` y altura de línea `19px`.
  - Eliminación de los chevrones (`›`) en el explorador de archivos, dejando la alineación directa del icono de carpeta/archivo con sangría compacta idéntica a la vista nativa de Antigravity.
- **Reubicación del Botón Guardar (`codicon-save`)**:
  - Movido junto al botón de cerrar documento (`codicon-close`) al inicio de la barra superior, inmediatamente después del logotipo de Workspace Studio y antes del separador del nombre del archivo.
- **Simplificación de la Barra de Herramientas**:
  - Eliminación de la acción y botón de descargar archivo (`Download File`), manteniendo la barra de herramientas ágil y concentrada en edición, búsqueda y visualización.

## [v1.2.2] - 2026-10-25

### 🐛 Correcciones y Mejoras de UX
- **Integración Autónoma de Tipografías (Base64)**:
  - Incrustación completa como URIs `data:font/...;base64` de **Codicons** (`codicon.ttf`) en `codicon.css` y de **Seti UI** (`seti.woff`) en `styles.css`.
  - Eliminación total de fallos de renderizado de iconos (glifos `□`) causados por restricciones de Content Security Policy (CSP) o políticas de fuentes entre orígenes en el webview de Chromium.
- **Resolución de Bloqueo de Visualización de Documentos**:
  - Corrección de la cascada CSS en `.empty-panel`: se aplicó regla restrictiva para que el mensaje "Ningún documento abierto" solo se muestre con la clase `.active`, eliminando la superposición indebida sobre el editor CodeMirror 6 y las vistas previas.
  - Inicialización garantizada de CodeMirror 6 al arranque de la aplicación.
- **Navegación de Carpetas Inicial Cerrada (Explorador UX)**:
  - Al iniciar Workspace Studio, únicamente la raíz del workspace permanece abierta; todas las carpetas y subcarpetas inician cerradas por defecto, permitiendo un despliegue progresivo a demanda del usuario.

## [v1.2.1] - 2026-10-25

### 🐛 Correcciones
- **Resolución dinámica y resiliente de directorio estático (`PUBLIC_DIR`)**:
  - Implementación de `resolvePublicDir()` en `server.js` para buscar de forma polimórfica los recursos web (`index.html`, bundles y hojas de estilo) tanto si el proceso se ejecuta desde la raíz del proyecto como desde el entorno aislado de sidecars (`sidecars/workspace-studio/`).
  - Duplicación y garantía de presencia de los recursos estáticos en `sidecars/workspace-studio/public/` y en la raíz del sidecar.
- **Manejo seguro de flujos de lectura (*Stream Error Handling*)**:
  - Captura controlada de eventos de error en `fs.createReadStream` para prevenir caídas catastróficas del proceso Node (`exit status 1`) por peticiones de archivos inexistentes o transitorios.
  - Retorno HTTP 404/500 graceful con encabezados limpios.

## [v1.2.0] - 2026-10-25

### ✨ Novedades
- **Migración Integral a CodeMirror 6 (CM6)**:
  - Reemplazo total del editor base por **CodeMirror 6** moderno, modular y extensible en bundle autónomo (`codemirror.bundle.js`).
  - **Plegado de código (*Code Folding*)**: Soporte de plegado interactivo en el gutter (`foldGutter`) para bloques de código, funciones, clases, etiquetas HTML y encabezados Markdown.
  - **Extensiones de productividad integradas**: Números de línea, resaltado de línea activa, coincidencia y autocierre de llaves/corchetes (`bracketMatching`, `closeBrackets`), historial con deshacer/rehacer infinito (`history`), y soporte de sintaxis para HTML, Markdown, JavaScript, CSS, Python y JSON.
  - **Tema oscuro Antigravity `#121212`**: Integración pixel-perfect de la paleta oscura oficial con selección visual suave y cursores nítidos.
- **Soporte Completo de Markdown (.md) con Edición y Vista Previa**:
  - Resaltado de sintaxis enriquecido para archivos Markdown en el editor.
  - Modo dual conmutado: botón de alternancia interactivo en la cabecera para pasar entre código fuente y **Vista Previa Markdown** renderizada en vivo (`marked.min.js`).
  - Estilos tipográficos GitHub Markdown oscuros (encabezados, listas de tareas, bloques de código, citas y enlaces).
- **Editor y Formateador Inteligente de Tablas Markdown (`inkdrop-table-editor`)**:
  - Nuevo módulo integrado (`tableEditor.js`) que alinea automáticamente columnas y tuberías `|`.
  - Detección y respeto de alineaciones de columna (`:---`, `:---:`, `---:`).
  - **Navegación celda a celda**: Tecla <kbd>Tab</kbd> para avanzar a la siguiente celda y <kbd>Shift</kbd> + <kbd>Tab</kbd> para retroceder.
  - **Inserción automática de filas**: Al presionar <kbd>Tab</kbd> en la última celda de una fila o tabla, se inserta y formatea automáticamente una nueva fila vacía.
  - Botón dedicado en la barra de herramientas (`codicon-table`) y atajo universal <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> para formatear la tabla bajo el cursor o insertar una tabla plantilla 3x3 si no hay ninguna tabla seleccionada.

## [v1.1.0] - 2026-10-25

### ✨ Novedades
- **Explorador de Carpetas y Subcarpetas Jerárquico (Toggle Sidebar)**:
  - Navegación multinivel recursiva idéntica a la vista lateral de `openFile` de Antigravity 2.0.
  - Soporte de apertura y plegado (*fold / unfold*) interactivo de carpetas (`codicon-folder` / `codicon-folder-opened`).
  - Detección completa de carpetas del proyecto (incluyendo `.agents`, `teamwork`, `sentinel`, etc.) y archivos complementarios (`.p12`, `.png`, etc.).
  - Persistencia del estado de carpetas expandidas durante la sesión.
- **Acciones Horizontales Individuales en Barra de Tareas (Estilo openFile)**:
  - **Copiar Contenido (`Copy Content`)**: Botón dedicado y feedback visual para copiar el texto completo al portapapeles.
  - **Copiar Ruta (`Copy Path`)**: Botón para copiar la ruta absoluta del archivo en el sistema.
  - **Descargar Archivo (`Download File`)**: Descarga directa del documento activo desde el navegador.
  - **Buscar en Documento (`Search`)**: Barra de búsqueda interactiva con atajo universal <kbd>Ctrl</kbd> + <kbd>F</kbd>, navegación de coincidencias anterior/siguiente (<kbd>Enter</kbd> / <kbd>Shift</kbd>+<kbd>Enter</kbd>) y contador de ocurrencias.
  - **Mostrar en el Explorador (`Show in File Explorer`)**: Integración nativa con `explorer.exe /select` para abrir y resaltar el archivo directamente en el Explorador de archivos de Windows.
- **Cabecera Limpia y Compacta**:
  - Eliminación de la cadena de rutas redundantes en la barra superior; ahora muestra únicamente el icono Seti y el nombre del archivo activo, preservando la ruta completa en el tooltip informativo al pasar el cursor.

## [v1.0.0] - 2026-10-24

### ✨ Novedades
- **Tipografía e Iconografía Oficial de Antigravity / VS Code**:
  - Incorporación de las fuentes oficiales **Codicons** (`@vscode/codicons`) para todos los botones de acción (`codicon-save`, `codicon-refresh`, `codicon-close`, `codicon-menu`, `codicon-browser`, etc.).
  - Integración del tema oficial **Seti UI** (`vs-seti-icon-theme` y fuente `seti.woff`) para la representación pixel-perfect de archivos (`.html`, `.css`, `.js`, `.py`, `.pdf`, `.json`, etc.).
  - Fondo oscuro de ventana, editor y paneles sincronizado al negro mate `#121212` idéntico a `openFile` de Antigravity 2.0.
  - Tipografías oficiales de interfaz (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) y código (`'Cascadia Code', 'Fira Code', Consolas, monospace`), preservando la colorimetría de sintaxis existente.
- **Editor manual de código HTML/CSS**:
  - Área de edición con números de línea y soporte de tabulaciones inteligentes con <kbd>Tab</kbd>.
  - Botón interactivo de guardado y atajo de teclado universal <kbd>Ctrl</kbd> + <kbd>S</kbd>.
  - Persistencia segura y atómica en el sistema de archivos local.
  - Indicador de estado de sincronización (*Cambios sin guardar* / *Sincronizado*).
- **Vista Previa en Navegador (Live Preview)**:
  - Pestaña para alternar inmediatamente entre el código fuente y el renderizado interactivo en Chromium.
  - Inyección de auto-recarga (*Hot Reload*) al guardar modificaciones de código.
- **Visor visual integrado de archivos PDF**:
  - Detección automática de documentos `.pdf` en el proyecto.
  - Apertura y navegación fluida de páginas, zoom e impresión.
- **Tema dinámico adaptable**:
  - Sincronización automática con el modo de tema de Antigravity 2.0 y el sistema operativo (Dark `#191919` / Light `#FFFFFF`) sin configuración manual.
- **Integración nativa con Antigravity 2.0 y Protocolo Sidecar**:
  - Soporte completo del ciclo de vida del proceso y puerto web dinámico (`ANTIGRAVITY_SIDECAR_WEB_PORT`).
  - Generación automática y limpieza atómica de `server_info.json` para confirmación de disponibilidad inmediata (READY).
  - Manifiesto `plugin.json` optimizado según las especificaciones del comando `/plugin` con sugerencias de prompts e icono vectorial `assets/logo.svg`.
  - Servidor MCP integrado (`mcp_entry.js` y `mcp_config.json`) con la herramienta `open_workspace_studio`.
  - Reglas de agentes (`rules/AGENTS.md`) y skill especializada (`skills/workspace-studio/SKILL.md`).
