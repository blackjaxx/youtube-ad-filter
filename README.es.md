# Filtro de anuncios de YouTube · Ejemplo de estudio

**Idiomas / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **Aviso**: Este proyecto es un ejemplo de estudio de técnicas de frontend, **solo para aprendizaje e investigación personal. Elimínalo tú mismo después de estudiarlo.** No lo uses de forma permanente ni con fines comerciales. Los ingresos de los creadores dependen de la publicidad de la plataforma; si valoras su contenido, apóyalos por canales oficiales como Premium.

Un userscript de Tampermonkey que usa la web de YouTube como ejemplo para demostrar tres técnicas típicas de procesamiento de páginas (capa de datos, capa de estilos y capa de comportamiento), además de un tratamiento mínimo del feed de inicio.

## Documentación

- [README en chino](README.md) / [English README](README.en.md)
- [Registro de cambios](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [Guía de contribución y reglas de etiquetas](CONTRIBUTING.md)
- [Seguridad](SECURITY.md)

## Puntos técnicos

| Capa | Técnica | Función |
| --- | --- | --- |
| Datos | Hook de `fetch` + `Object.defineProperty` | Elimina campos de configuración de anuncios de la respuesta del reproductor |
| Estilos | Inyección de selectores CSS | Oculta contenedores puramente publicitarios |
| Comportamiento | MutationObserver + eventos DOM | Detecta anuncios pre-roll y los acorta |
| Feed | Solo la primera celda + `display:none` | Oculta únicamente la primera tarjeta patrocinada del inicio |

## Diseño

### Principio: intervención mínima

La capa de comportamiento del reproductor funciona por completo, pero el feed de inicio solo revisa la primera tarjeta; el resto del contenido no se lee, se modifica ni se elimina. Este principio surge de las iteraciones de v1.x.

### Capa 1 · Datos

En `document-start` se intercepta el setter de `ytInitialPlayerResponse` para borrar `adPlacements` / `adSlots`. Al cambiar de vídeo dentro de la SPA, se envuelve `window.fetch` para limpiar también el JSON de `/youtubei/v1/player`.

### Capa 2 · Estilos

Solo se ocultan los contenedores que son anuncios en sí (`#masthead-ad`, `ytd-companion-slot-renderer`, etc.). **No hay selectores que apunten a tarjetas de vídeo normales.**

### Capa 3 · Comportamiento

Detecta la reproducción de anuncios por las clases `ad-showing` / `ad-interrupting` y mueve `video.currentTime` al final del anuncio (o 16× si no se obtiene la duración). Pulsa el botón de saltar y restaura la velocidad y el estado de silencio previos.

### Capa 4 · Feed de inicio

Solo revisa la primera tarjeta y la oculta con `display:none` si tiene insignia de patrocinio o es un renderizador de anuncio. Después no vuelve a tocar nada en esa página. El evento `yt-navigate-finish` reinicia el estado.

### Lecciones aprendidas (v1.x → v2.0)

1. `remove()` rompe la lista virtual; usar `display:none` lo solucionó.
2. Filtrar solo los datos deja celdas vacías.
3. Un filtrado agresivo de todo el feed tiene un alto riesgo de falsos positivos.
4. En SPA, la lógica de "solo una vez" debe reiniciarse al cambiar de ruta.

### Interruptadores

El objeto `CONFIG` al inicio del script activa o desactiva cada capa.

```js
const CONFIG = {
  skipVideoAds: true,
  muteWhileSkipping: true,
  closeOverlayAds: true,
  stripAdData: true,
  injectHideCss: true,
  hideFirstFeedAd: true,
};
```

## Uso

Requiere [Tampermonkey](https://www.tampermonkey.net/).

- **Método 1 (arrastrar)**: arrastra `youtube-ad-filter.user.js` a la ventana del navegador.
- **Método 2 (pegar)**: icono de Tampermonkey → Añadir un script nuevo → borra la plantilla → pega todo → Ctrl+S.
- **Método 3 (enlace)**: abre el enlace raw y Tampermonkey mostrará la instalación.

Recarga YouTube después de instalar. Los logs llevan el prefijo `[YT广告过滤]`.

## Compatibilidad y límites

- `@match https://www.youtube.com/*`: solo se ejecuta en YouTube; `@grant none`: sin permisos extra.
- Los selectores cambian con las actualizaciones de YouTube; revisa la consola si deja de funcionar.
- Es un ejemplo de estudio, sin garantía de uso prolongado.

## Versión y etiquetas

Versión actual: `v2.0.1` (coincide con `@version`). v2.0.1 corrige el bloqueo excesivo. Etiquetas `vMAJOR.MINOR.PATCH` (SemVer) y prelanzamientos `vX.Y.Z-rc.N`. Ver [CONTRIBUTING.md](CONTRIBUTING.md).

### Cambios en v2.0.1

1. Coincidencia exacta de insignias en lugar de substring: evita ocultar vídeos normales con `Promo Clip`.
2. El avance rápido solo se ejecuta si hay UI de anuncio, evitando saltar el vídeo principal al final.
3. Se redujo el alcance de CSS para no ocultar avisos y pancartas informativas.

## Licencia

[MIT License](LICENSE) © 2026 blackjaxx.
