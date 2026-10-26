# 💻 Workspace Studio v1.4.1

[![Version](https://img.shields.io/badge/version-v1.4.1-blue.svg)](https://semver.org)
[![Platform](https://img.shields.io/badge/platform-Antigravity%202.0-orange.svg)](https://antigravity.google)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Suite de desarrollo y visualización para el **Auxiliary Pane (panel lateral)** de **Antigravity 2.0**. Permite editar código con **CodeMirror 6** (code folding, soporte Markdown y formateador inteligente de tablas), alternar entre código y vista previa (HTML y Markdown), **visor integrado 3D WebGL (STL, OBJ, GLTF, GLB)** con órbita 360°, inspección de cotas métricas ($X \times Y \times Z$ mm), conteo de triángulos, rejilla base, modo alámbrico (*wireframe*), caja de límites (*bounding box*), selector de color y reproductor de animaciones, **visor integrado de imágenes con paneo/arrastre (*Pan & Zoom*)** (PNG, JPG, SVG, WebP, GIF, ICO), suite de **edición interactiva de documentos PDF con pdf-lib** (texto, whiteout/corrector, formas, resaltador y firmas PNG), consultar documentos PDF directamente dentro de la aplicación, selector y detección dinámica de Workspace sin rutas quemadas, redimensionamiento del panel lateral con el mouse (splitter), listado directo de archivos sin nodo raíz duplicado, botón de recargar archivo desde disco, atajo universal <kbd>Ctrl</kbd> + <kbd>0</kbd> para ajustar/centrar cualquier vista y acciones rápidas de archivo.

---

## 📋 Características Principales

| Característica | Descripción |
| :--- | :--- |
| **🧊 Visor Integrado 3D WebGL (Three.js)** | Inspección tridimensional acelerada por GPU para piezas y modelos `.stl`, `.obj`, `.gltf` y `.glb`. Incluye órbita 360°, paneo, zoom, centrado automático, caja de dimensiones métricas ($X \times Y \times Z$ mm), contador de triángulos poligonales, modo wireframe, cama de impresión base, selector de color dinámico y soporte de animaciones 3D. Las herramientas no soportadas por el tipo de archivo actual aparecen en gris deshabilitadas con tooltip explicativo. |
| **🔄 Recargar Archivo desde Disco** | Botón interactivo junto al de Guardar para recargar la versión actual del archivo directamente desde el almacenamiento local, descartando cambios no deseados o refrescando modificaciones externas. |
| **🎯 Atajo Universal de Ajuste (<kbd>Ctrl</kbd> + <kbd>0</kbd>)** | Centra y encuadra la cámara en el visor 3D, ajusta imágenes a la ventana reseteando el paneo o encuadra el ancho en documentos PDF para ver la totalidad del contenido. |
| **🚀 CodeMirror 6 Moderno** | Editor modular con plegado de código (*Code Folding*), números de línea, bracket matching, autocierre de etiquetas/llaves y tema dark `#121212`. |
| **🖼️ Visor de Imágenes con Paneo y Zoom** | Visualizador dedicado para `.png`, `.jpg`, `.jpeg`, `.svg`, `.webp`, `.gif`, `.ico`, `.bmp`, `.avif` con fondo cuadriculado transparente, paneo por arrastre con el mouse (<kbd>drag to pan</kbd>), zoom hacia la posición del cursor con rueda del ratón y doble clic para alternar Ajustar / 100%. |
| **↔️ Redimensionamiento con el Mouse** | Divisor horizontal interactivo (*splitter / resizer*) que permite ensanchar o estrechar la columna del explorador arrastrando con el mouse, recordando el ancho elegido. |
| **📁 Explorador Jerárquico Directo** | Visualización limpia de documentos y subcarpetas del repositorio en primer nivel sin nodo raíz duplicado en la lista y sin apertura automática forzada al iniciar. |
| **📁 Selector Dinámico de Workspace** | Detección automática del repositorio activo del proyecto en Antigravity (`ANTIGRAVITY_PROJECT_ID`), historial de proyectos recientes y modal para cambiar de carpeta o repositorio con un clic. |
| **📝 Soporte Completo Markdown (.md)** | Edición con resaltado de sintaxis y vista previa renderizada en vivo con estilos GFM Dark GitHub. |
| **📊 Editor de Tablas Markdown** | Formateador y alineador automático de tablas estilo `inkdrop-table-editor`, navegación celda a celda con <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> e inserción de filas (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>). |
| **📑 Suite de Edición de PDFs** | Edición interactiva de documentos `.pdf` con `pdf-lib`: inserción/edición de cajas de texto, corrector blanco (*whiteout*), formas, resaltador, firmas PNG y guardado en disco con <kbd>Ctrl</kbd>+<kbd>S</kbd>. |
| **⚡ Acciones Rápidas Horizontales** | Iconos individuales para Copiar contenido, Copiar ruta, Búsqueda (<kbd>Ctrl</kbd>+<kbd>F</kbd>) y Abrir en Explorador de Windows. |
| **💾 Guardado Directo en Disco** | Botón interactivo de guardado y atajo <kbd>Ctrl</kbd> + <kbd>S</kbd> que actualiza el archivo en el sistema de archivos real. |
| **🌐 Vista Previa en Navegador** | Alterna entre código HTML y su renderizado interactivo con recarga automática al guardar (*Hot Reload*). |
| **📄 Visor Integrado de PDFs** | Abre y lee documentos `.pdf` locales mediante PDF.js con navegación de páginas y controles de zoom. |
| **🎨 Diseño Idéntico a openFile** | Paleta negra mate `#121212`, fuentes oficiales Codicons (`@vscode/codicons`) y Seti UI (`vs-seti-icon-theme`). |

---

## 🚀 Requisitos Previos e Instalación

### Requisitos
- **Google Antigravity 2.0** (o superior) instalado en Windows / Linux / macOS.
- **Node.js** v18+ (utilizado por el entorno de Antigravity para ejecutar sidecars).

### Instalación
Para registrar Workspace Studio en Antigravity 2.0, el plugin se aloja en el directorio global de plugins de Antigravity:

```powershell
# Ubicación en Windows
~/.gemini/config/plugins/workspace-studio/
```

Antigravity 2.0 detecta automáticamente el manifiesto `sidecar.json` y levanta el microservicio en segundo plano cuando se interactúa con el panel lateral.

---

## ⌨️ Guía de Uso y Atajos

1. **Abrir el Panel:** Haz clic en el enlace `[📂 Abrir Workspace Studio](sidecar://workspace-studio/)` desde el chat de Antigravity 2.0 o selecciona la pestaña correspondiente en el panel auxiliar.
2. **Seleccionar un archivo:** Utiliza el explorador lateral o el selector desplegable en la cabecera para abrir cualquier archivo HTML, CSS, JS, MD o PDF del proyecto.
3. **Plegado de Código (*Code Folding*):**
   - Haz clic en los chevrones (`⌵` / `›`) en el gutter del editor para contraer o expandir bloques de código, funciones o secciones Markdown.
4. **Editar y Formatear Tablas Markdown:**
   - En un archivo `.md`, pulsa el botón de tabla (`codicon-table`) o el atajo <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> para formatear la tabla bajo el cursor o insertar una nueva tabla de ejemplo.
   - Navega cómodamente entre celdas con <kbd>Tab</kbd> y <kbd>Shift</kbd> + <kbd>Tab</kbd>. Al presionar <kbd>Tab</kbd> en la última celda se agregará automáticamente una nueva fila alineada.
5. **Alternar Vistas Previas:**
   - **HTML**: Pulsa el botón **"Vista Navegador"** (<kbd>Ctrl</kbd> + <kbd>P</kbd>) para ver el resultado renderizado en vivo.
   - **Markdown**: Pulsa el botón **"Vista Previa Markdown"** para leer el documento formateado con estilos GFM Dark.
6. **Guardar Cambios:**
   - Presiona **"Guardar"** o el atajo <kbd>Ctrl</kbd> + <kbd>S</kbd>. El archivo se guarda en disco de forma inmediata.
5. **Visualizar PDFs:**
   - Selecciona cualquier archivo `.pdf` del selector y el visor se activará automáticamente con controles de página y zoom.

---

## 🏗️ Arquitectura Técnica

```text
workspace-studio/
├── sidecar.json       # Manifiesto Sidecar para el Auxiliary Pane
├── plugin.json        # Manifiesto de Plugin de Antigravity
├── server.js          # Microservicio backend en Node.js (API REST + Live View)
├── public/            # Interfaz web del panel auxiliar
│   ├── index.html     # Estructura HTML
│   ├── styles.css     # Estilos G-Helper / Dark Modern (#191919 / #262626)
│   └── app.js         # Lógica cliente y sincronización de eventos
└── skills/            # Skill de integración con el agente de IA
```

---

## 📄 Licencia

Este proyecto está distribuido bajo la Licencia [MIT](LICENSE).
