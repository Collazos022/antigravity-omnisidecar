# 💻 Workspace Studio v1.0.0

[![Version](https://img.shields.io/badge/version-v1.0.0-blue.svg)](https://semver.org)
[![Platform](https://img.shields.io/badge/platform-Antigravity%202.0-orange.svg)](https://antigravity.google)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Suite de desarrollo y visualización para el **Auxiliary Pane (panel lateral)** de **Antigravity 2.0**. Permite editar código manualmente con guardado a disco, alternar entre código HTML y vista en navegador, y consultar documentos PDF directamente dentro de la aplicación.

---

## 📋 Características Principales

| Característica | Descripción |
| :--- | :--- |
| **✏️ Edición Manual de Código** | Editor integrado para archivos `.html`, `.css`, `.js`, etc., con números de línea e indicador de cambios sin guardar. |
| **💾 Guardado Directo en Disco** | Botón interactivo de guardado y atajo <kbd>Ctrl</kbd> + <kbd>S</kbd> que actualiza el archivo en el sistema de archivos real. |
| **🌐 Vista Previa en Navegador** | Pestaña conmutada para ver el HTML renderizado exactamente como en Google Chrome con recarga automática al guardar. |
| **📄 Visor Integrado de PDFs** | Abre y lee documentos `.pdf` locales sin necesidad de aplicaciones externas ni visores de terceros. |
| **🌓 Tema Dinámico Automático** | Adopta de forma transparente e instantánea el tema activo de Antigravity 2.0 (Oscuro `#191919` / Claro `#FFFFFF`). |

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
2. **Seleccionar un archivo:** Utiliza el selector desplegable en la cabecera para abrir cualquier archivo HTML, CSS, JS o PDF de tu proyecto.
3. **Editar y Guardar:**
   - Modifica el código en el área de texto.
   - Presiona **"Guardar cambios"** o utiliza el atajo <kbd>Ctrl</kbd> + <kbd>S</kbd>. El archivo se guarda en disco y el botón confirmará visualmente la acción.
4. **Alternar a Vista Navegador:**
   - Haz clic en **`[ 🌐 Vista Navegador ]`** o presiona <kbd>Ctrl</kbd> + <kbd>P</kbd> para alternar entre el código y la renderización en vivo.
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
