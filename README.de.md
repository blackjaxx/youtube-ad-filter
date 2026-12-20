# YouTube-Werbeblocker · Lernbeispiel

**Sprachen / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **Hinweis**: Dieses Projekt ist ein Beispiel zum Studium von Frontend-Techniken, **nur für persönliches Lernen und Forschen. Bitte nach dem Studium selbst entfernen.** Keine dauerhafte oder kommerzielle Nutzung. Die Einnahmen der Ersteller hängen von der Plattformwerbung ab; wenn du ihre Inhalte schätzt, unterstütze sie über offizielle Wege wie Premium.

Ein Tampermonkey-Userscript, das die YouTube-Webseite als Beispiel nutzt, um drei typische Frontend-Verarbeitungstechniken (Datenebene, Style-Ebene, Verhaltensebene) sowie eine minimale Verarbeitung des Start-Feeds zu zeigen.

## Dokumentation

- [Chinesische README](README.md) / [English README](README.en.md)
- [Änderungsverlauf](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [Beitragsleitfaden und Tag-Regeln](CONTRIBUTING.md)
- [Sicherheit](SECURITY.md)

## Technische Punkte

| Ebene | Technik | Aufgabe |
| --- | --- | --- |
| Daten | `fetch`-Hook + `Object.defineProperty` | Entfernt Werbekonfigurationsfelder aus der Player-Antwort |
| Style | CSS-Selektor-Injektion | Versteckt reine Werbe-Container |
| Verhalten | MutationObserver + DOM-Events | Erkennt Pre-Roll-Werbung und überspringt sie |
| Feed | Nur erste Zelle + `display:none` | Versteckt nur die erste gesponserte Karte auf der Startseite |

## Design

### Prinzip: minimale Eingriffe

Die Verhaltensebene des Players arbeitet vollständig, der Start-Feed prüft jedoch nur die erste Karte; alle anderen Inhalte werden nicht gelesen, geändert oder gelöscht. Dieses Prinzip stammt aus den v1.x-Iterationen.

### Ebene 1 · Daten

Bei `document-start` wird der Setter von `ytInitialPlayerResponse` gehookt, um `adPlacements` / `adSlots` zu entfernen. Beim Video-Wechsel innerhalb der SPA wird `window.fetch` umschlossen, um auch das JSON von `/youtubei/v1/player` zu bereinigen.

### Ebene 2 · Style

Nur Container, die selbst Werbung sind (`#masthead-ad`, `ytd-companion-slot-renderer`, usw.), werden versteckt. **Es gibt keine Selektoren für normale Video-Karten.**

### Ebene 3 · Verhalten

Erkennt Werbewiedergabe an den Klassen `ad-showing` / `ad-interrupting` und setzt `video.currentTime` ans Ende der Werbung (bei fehlender Dauer 16×-Wiedergabe). Klickt den Überspringen-Button und stellt Geschwindigkeit und Stummschaltung danach wieder her.

### Ebene 4 · Start-Feed

Prüft nur die erste Karte und versteckt sie mit `display:none`, wenn sie ein Sponsoring-Badge oder einen Werbe-Renderer enthält. Danach wird auf dieser Seite nichts mehr angefasst. Das SPA-Ereignis `yt-navigate-finish` setzt den Zustand zurück.

### Erkenntnisse (v1.x → v2.0)

1. `remove()` zerstört die virtuelle Liste; `display:none` hat das behoben.
2. Reines Filtern der Daten lässt leere Platzhalter zurück.
3. Aggressives Filtern des gesamten Feeds hat eine hohe Fehlerrate.
4. In SPAs muss eine „nur einmal"-Logik bei Routenwechsel zurückgesetzt werden.

### Schalter

Das `CONFIG`-Objekt am Anfang schaltet jede Ebene einzeln ein/aus.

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

## Verwendung

Benötigt [Tampermonkey](https://www.tampermonkey.net/).

- **Methode 1 (Ziehen)**: `youtube-ad-filter.user.js` ins Browserfenster ziehen.
- **Methode 2 (Einfügen)**: Tampermonkey-Symbol → Neues Skript → Vorlage löschen → alles einfügen → Ctrl+S.
- **Methode 3 (Link)**: Raw-Link öffnen, Tampermonkey zeigt die Installationsseite.

Nach der Installation YouTube neu laden. Logs tragen das Präfix `[YT广告过滤]`.

## Kompatibilität und Grenzen

- `@match https://www.youtube.com/*`: nur auf YouTube; `@grant none`: keine zusätzlichen Rechte.
- Selektoren ändern sich mit YouTube-Updates; bei Problemen zuerst die Konsole prüfen.
- Es ist ein Lernbeispiel ohne Garantie für dauerhaften Betrieb.

## Version und Tags

Aktuelle Version: `v2.0.1` (entspricht `@version`). v2.0.1 behebt das übermäßige Blockieren. Tags `vMAJOR.MINOR.PATCH` (SemVer), Pre-Releases `vX.Y.Z-rc.N`. Siehe [CONTRIBUTING.md](CONTRIBUTING.md).

### Änderungen in v2.0.1

1. Exakte Badge-Prüfung statt Teilstring: verhindert das Verstecken normaler Videos mit `Promo Clip`.
2. Vorspulen nur bei vorhandener Werbe-UI, damit das Hauptvideo nicht ans Ende springt.
3. CSS-Bereich verkleinert, damit Hinweise und Informationsbanner nicht versteckt werden.

## Lizenz

[MIT License](LICENSE) © 2026 blackjaxx.
