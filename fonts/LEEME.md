# Tipografías de marca

El sitio usa dos familias: **Horizon** para titulares, nombres de sección e intro, y **Copperplate Gothic** para fichas y texto descriptivo.

## Estado

| Archivo | Familia | Uso | Estado |
|---|---|---|---|
| `Horizon-Bold.woff2` y `Horizon-Bold.otf` | Horizon Bold (Fontense, 2019) | Titulares, intro, secciones | ✅ Instalada, tomada de `Horizon-Font.zip` |
| `CopperplateGothic-Light.woff2` | Copperplate Gothic Light | Texto de fichas y descripciones | Falta |
| `CopperplateGothic-Bold.woff2` | Copperplate Gothic Bold | Etiquetas, botones, datos técnicos | Falta |

Para Copperplate basta con copiar aquí los archivos con estos nombres exactos: no hay que cambiar código.

## Licencias

- **Horizon**: el archivo dice «© Fontense. 2019. All Rights Reserved» (fontense.com). Antes de publicar, confirma que la licencia que tiene ECR incluye uso web (webfont).
- **Copperplate Gothic**: confirma también su licencia web. Es frecuente que la licencia de escritorio no lo incluya.

## Qué se ve mientras falta Copperplate

- **En un equipo que tiene Copperplate instalada**, por ejemplo Windows con Office, el sitio la usa directamente (`local()` en `css/ecr.css`).
- **En los demás equipos y en celulares** se usa **Marcellus SC** de Google Fonts como alternativa temporal.

Cuando estén los archivos de Copperplate, se puede borrar de `index.html` la línea de Google Fonts.
