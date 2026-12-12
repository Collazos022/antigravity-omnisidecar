# Guía de contribución

Este documento resume las convenciones técnicas de **OmniSidecar** (`antigravity-omnisidecar`) para mantener el código estable, predecible y sin dependencias externas.

---

## Directrices de desarrollo

1. **Versionado semántico (SemVer)**
   - Usa siempre tres dígitos en formato `vX.Y.Z` (por ejemplo, `v1.5.0`), nunca dos dígitos.
   - Al cambiar la versión, actualiza en el mismo commit `package.json`, `plugin.json`, `sidecars/omnisidecar/sidecar.json`, `public/index.html`, `README.md` y `CHANGELOG.md`.

2. **Operación local sin conexión**
   - Mantén el panel funcional sin conexión a internet; evita agregar scripts, fuentes o estilos cargados desde CDNs externos.
   - Conserva el comportamiento esperado de los controles existentes salvo que el cambio lo pida expresamente.

3. **Paleta y estilo visual**
   - Fondo principal oscuro mate en `#121212` y `#191919`.
   - Paneles y tarjetas en `#222222` y `#262626`.
   - Texto de archivos inactivos en `#9d9d9d` para mantener coherencia con el panel nativo Open File de Antigravity 2.0.
   - Elementos activos en `#ffffff`.

4. **Pruebas obligatorias**
   - Antes de abrir un Pull Request o publicar una etiqueta, ejecuta la suite de verificación y comprueba que los 10 casos pasen.

```bash
node test/verify_endpoints.js
```

---

## Flujo de trabajo con Git

1. Haz un fork del repositorio.
2. Crea una rama descriptiva para tu cambio (`git checkout -b feat/nombre-del-cambio` o `fix/nombre-del-fallo`).
3. Escribe commits claros siguiendo [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `docs`, `refactor`, `test`).
4. Abre un Pull Request hacia la rama principal (`master` o `main`) explicando qué problema resuelve y cómo se probó.
