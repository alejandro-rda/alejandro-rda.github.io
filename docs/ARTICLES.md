# Publicar artículos en el portfolio

Cada archivo Markdown de `src/articles/` genera una página. No se descargan artículos de Medium automáticamente: solo se publican textos e imágenes revisados que añadamos al repositorio.

Ejemplo (`src/articles/mi-articulo-es.md`):

```md
---
title: "Título del artículo"
description: "Resumen breve para lectores y buscadores."
slug: "mi-articulo"
lang: "es"
date: "2026-01-15"
category: "Fútbol y datos"
mediumUrl: "https://medium.com/@usuario/articulo-original"
# canonicalUrl: "https://medium.com/@usuario/articulo-original"
---

Texto del artículo en Markdown.
```

- `slug` solo admite minúsculas, números y guiones. Usa un archivo por idioma; emplea el mismo `slug` en ambos para enlazar las traducciones. La fecha debe ir entre comillas, en formato AAAA-MM-DD.
- Para imágenes revisadas, guarda los archivos en `public/images/articles/` y usa rutas como `/images/articles/imagen.webp`, con texto alternativo. Comprueba los derechos de imágenes de terceros antes de republicarlas.
- `mediumUrl` es opcional y enlaza al original. Por defecto cada página se declara canónica a sí misma. Usa `canonicalUrl` solo si se decide expresamente que otra URL sea la versión canónica; no presupongas que Medium permite modificar la URL canónica de una publicación existente.
- La página en el otro idioma enlaza a su biblioteca cuando no existe traducción; no crea traducciones automáticas ni enlaces rotos.
- Ejecuta `npm run build` y `npm test` antes de publicar. Una vez integrada la rama, GitHub Pages despliega las páginas estáticas.
