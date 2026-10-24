# Registro de Cambios (Changelog)

Todas las novedades notables de este proyecto están documentadas en este archivo según el estándar [SemVer](https://semver.org/lang/es/).

## [v1.0.0] - 2026-10-24

### ✨ Novedades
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
- **Integración con Antigravity 2.0**:
  - Manifiestos de Sidecar (`sidecar.json`) y Plugin (`plugin.json`) para ejecución nativa en el Auxiliary Pane.
