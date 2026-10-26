<p align="center">
  <img src="assets/banner.svg" alt="Antigravity OmniSidecar Banner" width="100%">
</p>

<p align="center">
  <a href="https://semver.org/lang/es/"><img src="https://img.shields.io/badge/version-v1.5.0-blue.svg?style=flat-square" alt="SemVer v1.5.0"></a>
  <a href="https://antigravity.google"><img src="https://img.shields.io/badge/platform-Antigravity%202.0-orange.svg?style=flat-square" alt="Antigravity 2.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg?style=flat-square" alt="License: MIT"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg?style=flat-square" alt="Node.js 18+"></a>
  <a href="https://github.com/cared"><img src="https://img.shields.io/badge/author-cared-blueviolet.svg?style=flat-square" alt="Author: cared"></a>
</p>

<p align="center">
  <strong>Antigravity OmniSidecar</strong> es una suite universal de desarrollo, modelado e inspección para el <strong>Auxiliary Pane (panel lateral)</strong> de <strong>Antigravity 2.0</strong>. Diseñada bajo una filosofía minimalista, ligera y sin bloatware (estilo <em>G-Helper</em>), reúne en un único microservicio lateral acelerado por GPU: inspección paramétrica tridimensional de piezas CAD/3D, visor de imágenes de alta resolución con paneo suave, lectura y edición interactiva de documentos PDF, editor de código moderno con CodeMirror 6 y vista previa en vivo con recarga automática.
</p>

---

## 📋 Características Principales

| Módulo / Capacidad | Descripción Técnica |
| :--- | :--- |
| **🧊 Visor 3D WebGL (Three.js)** | Inspección tridimensional nativa acelerada por GPU para piezas y prototipos `.stl`, `.obj`, `.gltf` y `.glb`. Incluye órbita 360°, paneo, zoom, centrado automático, caja de cotas métricas exactas en milímetros ($X \times Y \times Z$ mm), contador de triángulos poligonales, modo alámbrico (*wireframe*), cuadrícula base de impresión, selector dinámico de color y reproductor de animaciones 3D. Las herramientas no soportadas por el archivo en curso se muestran en gris deshabilitadas con tooltip explicativo. |
| **🖼️ Visor de Imágenes con Paneo y Zoom** | Visualizador dedicado para `.png`, `.jpg`, `.jpeg`, `.svg`, `.webp`, `.gif`, `.ico`, `.bmp` y `.avif`. Cuenta con fondo cuadriculado transparente, arrastre con el mouse (<kbd>drag to pan</kbd>), zoom centrado hacia la posición del cursor con rueda del ratón y doble clic para alternar Ajustar / 100%. |
| **📑 Suite de Edición de PDFs** | Lectura y maquetación interactiva de documentos `.pdf` mediante PDF.js y `pdf-lib`: inserción de cajas de texto tipográficas ("T"), corrector blanco (*whiteout*), formas geométricas, resaltador, firmas en imagen PNG y guardado directo en disco con <kbd>Ctrl</kbd> + <kbd>S</kbd>. |
| **🔄 Recargar Archivo desde Disco** | Botón dedicado junto al de Guardar para recargar la versión actual del archivo directamente desde el almacenamiento local, descartando modificaciones o refrescando cambios externos en código, 3D, imágenes o PDF. |
| **🎯 Atajo Universal de Centrado (<kbd>Ctrl</kbd> + <kbd>0</kbd>)** | Atajo unificado en toda la suite: centra y encuadra la cámara en el visor 3D a vista isométrica óptima, ajusta imágenes a la ventana reseteando el paneo o encuadra el ancho de página en documentos PDF. |
| **🚀 Editor de Código CodeMirror 6** | Entorno modular con plegado de código (*Code Folding*), números de línea, bracket matching, autocierre de etiquetas y tema dark mate `#121212`. |
| **📝 Markdown GFM y Tablas Interactivas** | Soporte para documentos `.md` con formateador y alineador automático de tablas estilo `inkdrop-table-editor`, navegación celda a celda con <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> e inserción de filas con <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd>. |
| **🌐 Vista Previa en Vivo (Live Preview)** | Alternancia instantánea entre código fuente HTML/CSS y su renderizado en navegador con recarga automática al guardar (*Hot Reload*). |
| **↔️ Redimensionamiento por Mouse (Splitter)** | Divisor interactivo que permite ensanchar o estrechar la columna del explorador arrastrando con el mouse, recordando el ancho elegido. |
| **📁 Explorador Jerárquico Directo** | Visualización limpia de documentos y subcarpetas en primer nivel sin nodo raíz duplicado en la lista y con colorimetría sincronizada a `#9d9d9d` (idéntica al panel *Open File* nativo de Antigravity). |
| **📁 Selector Dinámico de Workspace** | Detección automática del repositorio activo en Antigravity (`ANTIGRAVITY_PROJECT_ID`), historial de proyectos recientes y modal para conmutar de carpeta con un clic. |

---

## ⌨️ Atajos de Teclado y Acciones Rápidas

| Atajo / Acción | Función |
| :---: | :--- |
| <kbd>Ctrl</kbd> + <kbd>0</kbd> | **Ajustar y Centrar:** Encuadra el modelo 3D, la imagen o el ancho del documento PDF al tamaño óptimo de la ventana. |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | **Guardar en Disco:** Guarda cambios atómicos en código o compila el nuevo PDF binario en el sistema de archivos. |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> | **Búsqueda Rápida:** Abre el buscador flotante en el editor de código con conteo de coincidencias y navegación. |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | **Navegación en Tablas:** Salta a la siguiente celda o celda anterior formateando y alineando automáticamente las columnas. |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> | **Nueva Fila en Tabla:** Inserta una fila estructurada en la tabla Markdown actual. |
| <kbd>Arrastrar Mouse</kbd> | **Paneo de Imagen / Órbita 3D:** Desplaza imágenes ampliadas o rota la cámara 360° en modelos tridimensionales. |

---

## 🚀 Requisitos e Instalación

### Requisitos Previos
* **Google Antigravity 2.0** (o superior) en Windows, macOS o Linux.
* **Node.js** v18+ (utilizado por el entorno de Antigravity para ejecutar microservicios sidecars locales).

### Instalación en Antigravity 2.0
El plugin se aloja en el directorio global de plugins de Antigravity:

```powershell
# En Windows (PowerShell)
~/.gemini/config/plugins/omnisidecar/
```

Antigravity detecta automáticamente los manifiestos `plugin.json` y `sidecar.json`, activando el servicio en el panel auxiliar lateral (*Auxiliary Pane*) de forma 100% offline y sin telemetría.

---

## 🛠️ Arquitectura Técnica y Buenas Prácticas

```
antigravity-omnisidecar/
├── .github/                 # Flujos de CI (GitHub Actions), plantillas de Issues/PR y patrocinios
│   ├── workflows/ci.yml     # Suite automatizada de pruebas en Node 18, 20 y 22
│   ├── ISSUE_TEMPLATE/      # Plantillas profesionales de bug report y feature request
│   └── FUNDING.yml          # Enlace de patrocinio y soporte comunitario
├── assets/                  # Identidad vectorial oficial (logo.svg y banner.svg)
├── public/                  # Núcleo frontend cliente (HTML5, CSS3, CodeMirror 6, Three.js, PDF.js, pdf-lib)
├── rules/                   # Reglas de orquestación y agentes de Antigravity 2.0
├── skills/                  # Definición de habilidades para agentes de IA
├── test/                    # Suite de pruebas automatizadas de integración
├── CONTRIBUTING.md          # Guía de estilo, SemVer y ciclo de vida para colaboradores
├── CHANGELOG.md             # Historial de cambios bajo estándar SemVer estricto (v1.5.0)
├── LICENSE                  # Licencia de código abierto MIT (2026 cared)
├── package.json             # Manifiesto npm y configuración de dependencias
├── plugin.json              # Manifiesto oficial del plugin para Antigravity 2.0
├── server.js                # Servidor backend ultraligero y API REST local
└── sidecar.json             # Manifiesto de microservicio auxiliar
```

* **Zero Dependencias Externas (100% Offline):** Todos los motores y bundles (`three.bundle.js`, `codemirror.bundle.js`, `pdf-lib.min.js`, `pdf.min.js`, iconos Codicons y Seti UI) se sirven localmente sin depender de internet ni llamadas a CDNs.
* **Integración Nativa MCP:** Incluye servidor Model Context Protocol (`mcp_entry.js` y `mcp_config.json`) para que los agentes de Antigravity puedan verificar y abrir el panel programáticamente.

---

## 🧪 Pruebas Automatizadas

Para validar todos los endpoints de la API, el servido binario/raw de piezas 3D y la persistencia en disco:

```bash
node test/verify_endpoints.js
```

---

## 📄 Licencia

Este proyecto está bajo la Licencia **MIT** © 2026 **cared**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
