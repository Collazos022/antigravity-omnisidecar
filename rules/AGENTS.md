# Antigravity OmniSidecar Plugin Rules

Cuando el plugin **Antigravity OmniSidecar** esté activo en el entorno de Antigravity:

1. **Prioridad de Visualización, Modelado 3D y Edición:**
   - Para tareas que requieran inspeccionar piezas 3D (`.stl`, `.obj`, `.gltf`, `.glb`), editar o previsualizar código HTML/CSS/MD, revisar imágenes o visualizar/anotar documentos PDF en tiempo real, prioriza **OmniSidecar** en el Auxiliary Pane de Antigravity 2.0.
   - Cuando generes o el usuario pida abrir/inspeccionar un documento compatible, llama a la herramienta MCP `open_omnisidecar` pasando `filePath` con la ruta absoluta del archivo para cargarlo automáticamente en el panel, e incluye el acceso directo `[OmniSidecar](sidecar://antigravity-omnisidecar/omnisidecar/index.html)` por si el panel lateral está cerrado.

2. **Integración con Sidecar:**
   - La herramienta MCP `open_omnisidecar(filePath)` (y su alias `open_workspace_studio`) envía la ruta del archivo al panel activo mediante `/api/open-file-event`, además de los endpoints `/api/files`, `/api/file`, `/api/save` y `/live-view`.

3. **Respeto a Modos de Color y UX (Filosofía G-Helper):**
   - Antigravity OmniSidecar sigue automáticamente el tema del sistema (oscuro/claro) con paleta minimalista `#121212` y colorimetría `#9d9d9d` idéntica a Open File.
   - Las modificaciones realizadas en el editor se sincronizan instantáneamente con la previsualización en vivo mediante auto-reload.
