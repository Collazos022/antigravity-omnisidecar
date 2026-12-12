---
name: omnisidecar
description: Proporciona acceso a OmniSidecar (visor 3D WebGL, editor de PDF, visor de imágenes con paneo y zoom, CodeMirror 6 y vista previa HTML) en el panel auxiliar de Antigravity 2.0.
---

# OmniSidecar

**OmniSidecar** es un panel auxiliar local para Antigravity 2.0 que agrupa inspección de archivos 3D, documentos PDF, imágenes y código en una sola vista.

## Capacidades principales

- **Modelos 3D WebGL** (`.stl`, `.obj`, `.gltf`, `.glb`) con órbita 360°, dimensiones de caja envolvente en milímetros ($X \times Y \times Z$), conteo de triángulos, modo alámbrico y reproducción de animaciones.
- **Editor de código CodeMirror 6** para HTML, CSS, JavaScript, Markdown, Python y JSON con guardado directo en disco (`Ctrl + S`).
- **Vista previa HTML en vivo** con recarga automática al guardar.
- **Visor y editor de PDF** con cajas de texto, corrector blanco, formas, resaltador, firmas PNG y compilación directa en disco.
- **Visor de imágenes** con paneo por arrastre, zoom hacia el cursor y atajo universal `Ctrl + 0` para ajustar cualquier vista.
- **Apertura en la ruta del proyecto actual** al iniciar el panel.

## Apertura desde el chat

1. Si necesitas cargar un archivo específico en el panel, llama a la herramienta MCP `open_omnisidecar` pasando `filePath` con la ruta absoluta del archivo.
2. Incluye el siguiente enlace para abrir o enfocar el panel auxiliar cuando esté cerrado:

```markdown
[OmniSidecar](sidecar://antigravity-omnisidecar/omnisidecar/index.html)
```
