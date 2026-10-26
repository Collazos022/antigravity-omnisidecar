# 🤝 Guía de Contribución a Antigravity OmniSidecar

¡Gracias por tu interés en contribuir a **Antigravity OmniSidecar**! Este proyecto sigue los principios de diseño minimalista, cero bloatware (filosofía *G-Helper*) y versionado semántico estricto.

---

## 📋 Directrices de Desarrollo

1. **Versionado Semántico Estricto (SemVer):**
   * Utilizar siempre el formato de 3 dígitos `vX.Y.Z` (ej. `v1.5.0`), nunca dos dígitos (`v1.5`).
   * Sincronizar simultáneamente `package.json`, `plugin.json`, `sidecar.json`, `index.html`, `README.md` y `CHANGELOG.md`.

2. **Preservación Funcional y Respeto a la Plataforma:**
   * No alterar el comportamiento nativo de los controles a menos que sea explícitamente requerido.
   * Mantener el soporte 100% offline (sin librerías dependientes de CDNs externos).

3. **Paleta y Diseño Visual (G-Helper Style):**
   * Fondo principal oscuro mate (`#121212` / `#191919`).
   * Paneles y tarjetas (`#222222` / `#262626`).
   * Texto de archivos inactivos sincronizado a `#9d9d9d` (idéntico a *Open File* de Antigravity).
   * Elementos activos destacados en blanco `#ffffff`.

4. **Verificación Automatizada Obligatoria:**
   * Antes de abrir un PR o registrar un tag, ejecutar la suite de pruebas:
     ```bash
     node test/verify_endpoints.js
     ```

---

## 🛠️ Flujo de Trabajo con Git

1. Haz un Fork del repositorio.
2. Crea una rama descriptiva para tu cambio: `git checkout -b feature/nombre-de-mejora`.
3. Realiza tus commits con mensajes claros siguiendo la convención [Conventional Commits](https://www.conventionalcommits.org/):
   * `feat: ...` para nuevas funcionalidades.
   * `fix: ...` para corrección de bugs.
   * `docs: ...` para documentación.
4. Envía tu Pull Request contra la rama principal `master` o `main`.
