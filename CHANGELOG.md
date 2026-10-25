# Registro de Cambios (Changelog)

Todas las novedades notables de este proyecto están documentadas en este archivo según el estándar [SemVer](https://semver.org/lang/es/).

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
