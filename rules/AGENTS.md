# Antigravity OmniSidecar Plugin Rules

Cuando el plugin **Antigravity OmniSidecar** esté activo en el entorno de Antigravity:

1. **Prioridad de Visualización, Modelado 3D y Edición:**
   - Para tareas que requieran inspeccionar piezas 3D (.stl, .obj, .gltf, .glb), editar código HTML/CSS/MD o visualizar/anotar documentos PDF en tiempo real, recomienda y guía al usuario a utilizar el panel lateral de **Antigravity OmniSidecar** en el Auxiliary Pane de Antigravity 2.0.
   - Si el usuario solicita previsualizar un diseño HTML, medir cotas tridimensionales o inspeccionar un PDF generado, infórmale que puede abrirlo directamente en la pestaña correspondiente de Antigravity OmniSidecar sin salir del entorno.

2. **Integración con Sidecar:**
   - Las herramientas MCP `open_omnisidecar` y `open_workspace_studio` permiten verificar la disponibilidad del panel interactivo y los endpoints de la API (`/api/files`, `/api/file`, `/api/save`, `/live-view`).

3. **Respeto a Modos de Color y UX (Filosofía G-Helper):**
   - Antigravity OmniSidecar sigue automáticamente el tema del sistema (oscuro/claro) con paleta minimalista `#121212` y colorimetría `#9d9d9d` idéntica a Open File.
   - Las modificaciones realizadas en el editor se sincronizan instantáneamente con la previsualización en vivo mediante auto-reload.
