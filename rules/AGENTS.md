# Workspace Studio Plugin Rules

Cuando el plugin **Workspace Studio** esté activo en el entorno de Antigravity:

1. **Prioridad de Visualización y Edición Web:**
   - Para tareas que requieran editar o revisar código HTML, CSS o documentos PDF en tiempo real, recomienda y guía al usuario a utilizar el panel lateral de **Workspace Studio** en el Auxiliary Pane de Antigravity 2.0.
   - Si el usuario solicita previsualizar un diseño HTML o inspeccionar un PDF generado, infórmale que puede abrirlo directamente en la pestaña correspondiente de Workspace Studio sin salir del entorno.

2. **Integración con Sidecar:**
   - La herramienta MCP `open_workspace_studio` permite verificar la disponibilidad del panel interactivo y los endpoints de la API (`/api/files`, `/api/file`, `/api/save`, `/live-view`).

3. **Respeto a Modos de Color y UX:**
   - Workspace Studio sigue automáticamente el tema del sistema (oscuro/claro) sin requerir botones de cambio manual.
   - Las modificaciones realizadas en el editor se sincronizan instantáneamente con la previsualización en vivo mediante auto-reload.
