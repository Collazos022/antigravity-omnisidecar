# Registro de Cambios (Changelog)

Todas las novedades notables de este proyecto están documentadas en este archivo según el estándar [SemVer](https://semver.org/lang/es/).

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
