<p align="center">
  <img src="assets/banner.svg" alt="Banner de OmniSidecar" width="820">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-v1.6.0-blue?style=flat-square" alt="SemVer v1.6.0" height="20">&nbsp;
  <img src="https://img.shields.io/badge/platform-Antigravity%202.0-orange?style=flat-square" alt="Antigravity 2.0" height="20">&nbsp;
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License: MIT" height="20">&nbsp;
  <img src="https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen?style=flat-square" alt="Node.js 18+" height="20">&nbsp;
  <img src="https://img.shields.io/badge/author-Collazos022-blueviolet?style=flat-square" alt="Author: Collazos022" height="20">
</p>

**OmniSidecar** (`antigravity-omnisidecar`) es un panel auxiliar local para **Antigravity 2.0** que agrupa inspección de modelos 3D, visualización y edición de documentos PDF, visor de imágenes, editor de código CodeMirror 6 y vista previa HTML con recarga automática. Todos los motores corren de forma local sin depender de servicios externos ni CDNs.

---

## Módulos y capacidades

| Módulo | Qué incluye |
| :--- | :--- |
| **Visor 3D WebGL (Three.js)** | Carga archivos `.stl`, `.obj`, `.gltf` y `.glb` con órbita 360°, paneo, zoom, centrado automático, dimensiones de caja envolvente en milímetros ($X \times Y \times Z$), conteo de triángulos, vista alámbrica, cuadrícula base, plano de corte por ejes (`X`, `Y`, `Z`), medición punto a punto en milímetros, captura directa a PNG, selector de color y reproducción de animaciones en modelos GLTF/GLB. |
| **Visor de imágenes** | Abre `.png`, `.jpg`, `.jpeg`, `.svg`, `.webp`, `.gif`, `.ico`, `.bmp` y `.avif` sobre fondo cuadriculado de transparencia. Soporta arrastre para desplazar, zoom hacia la posición del cursor, doble clic para alternar entre ajuste a ventana y escala 100% y vista de código fuente en archivos `.svg`. |
| **Editor y visor de PDF** | Renderiza documentos `.pdf` con `PDF.js` y compila cambios en disco mediante `pdf-lib`. Permite insertar cajas de texto, aplicar corrector blanco, dibujar rectángulos, resaltar pasajes, incrustar firmas en imagen PNG/JPG y guardar directamente con `Ctrl + S`. |
| **Editor CodeMirror 6 y tablas Markdown** | Edita código y documentos con plegado de bloques, numeración de líneas, emparejamiento de delimitadores y paleta oscura `#121212`. En archivos `.md` alinea tablas automáticamente, navega entre celdas con `Tab` / `Shift + Tab` e inserta filas con `Ctrl + Shift + T`. |
| **Vista previa HTML en vivo** | Alterna entre el código fuente y el renderizado en navegador con recarga automática al guardar cada cambio. |
| **Explorador y gestión de proyectos** | Al abrir el panel, carga por defecto la primera carpeta configurada del proyecto activo en Antigravity 2.0. Incluye filtro instantáneo de archivos (`Ctrl + P`), divisor redimensionable por arrastre, selector temporal de otras carpetas recientes y sincronización cromática `#9d9d9d` con el panel nativo Open File. |
| **Apertura desde el chat (MCP)** | Expone la herramienta `open_omnisidecar(filePath)` mediante Model Context Protocol (MCP) para enviar un archivo desde la conversación directamente al panel activo. |

---

## Atajos de teclado

| Atajo | Acción |
| :--- | :--- |
| `Ctrl + P` | Enfoca el filtro rápido del explorador de archivos y expande las carpetas con coincidencias. |
| `Ctrl + 0` | Ajusta y centra la vista activa (cámara isométrica en 3D, ajuste a ventana en imágenes o ancho de página en PDF). |
| `Ctrl + S` | Guarda el archivo de código actual o compila y escribe el PDF modificado en disco. |
| `Ctrl + F` | Abre el buscador flotante dentro del editor de código con contador de coincidencias. |
| `Tab` / `Shift + Tab` | Avanza o retrocede entre celdas en tablas Markdown y realinea las columnas. |
| `Ctrl + Shift + T` | Inserta una fila nueva dentro de la tabla Markdown actual. |
| Arrastrar con el ratón | Desplaza imágenes ampliadas o rota la cámara en el visor 3D. |

---

## Requisitos e instalación

### Requisitos previos

- Google Antigravity 2.0 en Windows, macOS o Linux.
- Node.js 18 o superior.

### Instalación local

Puedes instalar o actualizar en Windows con un solo comando ejecutando `install.ps1`:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

También puedes copiar el repositorio manualmente en `C:\Users\<usuario>\.gemini\config\plugins\antigravity-omnisidecar\` o ejecutar `npm run sync` desde el repositorio local para sincronizar los archivos hacia `sidecars/omnisidecar/` y el plugin instalado. Luego reinicia Antigravity 2.0 o recarga el plugin desde **Customizations**.

---

## Uso desde el chat con MCP

Cuando necesites abrir un documento en el panel desde una conversación, el agente puede invocar la herramienta `open_omnisidecar` con la ruta absoluta del archivo y entregar el acceso directo al panel:

```markdown
[OmniSidecar](sidecar://antigravity-omnisidecar/omnisidecar/index.html)
```

El servidor local registra la solicitud en `/api/open-file-event` y el panel la consume al estar visible o al abrirse, sin límite de tiempo de espera y sin reabrir el mismo documento dos veces.

---

## Estructura del repositorio

```text
antigravity-omnisidecar/
├── assets/                   # Logotipo oficial (logo.svg) y banner (banner.svg)
├── public/                   # Interfaz cliente (HTML, CSS, CodeMirror 6, Three.js, PDF.js, pdf-lib)
├── rules/                    # Reglas de uso del plugin para agentes (AGENTS.md)
├── sidecars/
│   └── omnisidecar/          # Manifiesto sidecar.json y copia sincronizada del servicio
├── skills/
│   └── omnisidecar/          # Definición de la skill del plugin (SKILL.md)
├── test/                     # Pruebas de integración de endpoints (verify_endpoints.js)
├── mcp_config.json           # Registro del servidor MCP
├── mcp_entry.js              # Servidor MCP stdio (open_omnisidecar)
├── plugin.json               # Manifiesto principal del plugin
├── server.js                 # Servidor HTTP local y API REST
├── CHANGELOG.md              # Historial de versiones (SemVer vX.Y.Z)
├── CONTRIBUTING.md           # Guía para colaboradores
├── SECURITY.md               # Política de reporte de vulnerabilidades
└── LICENSE                   # Licencia MIT
```

---

## Pruebas

Para comprobar la detección de workspace, lectura y escritura atómica, guardado binario de PDF, vista en vivo y servido de archivos 3D, ejecuta:

```bash
node test/verify_endpoints.js
```

El script levanta una instancia temporal en puerto local y valida los 10 casos de integración sin modificar archivos del proyecto.

---

## Licencia

Distribuido bajo licencia **MIT** © 2026 **Collazos022**. Consulta [LICENSE](LICENSE) para el texto completo.
