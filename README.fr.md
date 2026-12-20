# Filtre de publicités YouTube · Exemple d'étude

**Langues / Languages:** [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-TW.md)

> **Avertissement** : Ce projet est un exemple d'étude de techniques frontend, **réservé à l'apprentissage et à la recherche personnels. Supprimez-le vous-même après l'étude.** Ne l'utilisez pas de façon permanente ni à des fins commerciales. Les revenus des créateurs dépendent de la publicité de la plateforme ; si vous appréciez leur contenu, soutenez-les via les canaux officiels comme Premium.

Un script utilisateur Tampermonkey qui utilise le site YouTube comme exemple pour présenter trois techniques typiques de traitement de page (couche données, couche style, couche comportement), ainsi qu'un traitement minimal du fil d'accueil.

## Documentation

- [README chinois](README.md) / [English README](README.en.md)
- [Journal des modifications](CHANGELOG.md) / [Changelog (English)](CHANGELOG.en.md)
- [Guide de contribution et règles de tags](CONTRIBUTING.md)
- [Sécurité](SECURITY.md)

## Points techniques

| Couche | Technique | Rôle |
| --- | --- | --- |
| Données | Hook `fetch` + `Object.defineProperty` | Supprime les champs de configuration publicitaire de la réponse du lecteur |
| Style | Injection de sélecteurs CSS | Masque les conteneurs purement publicitaires |
| Comportement | MutationObserver + événements DOM | Détecte les publicités pré-roll et les accélère |
| Fil | Première cellule seulement + `display:none` | Masque uniquement la première carte sponsorisée de l'accueil |

## Conception

### Principe : intervention minimale

La couche comportement du lecteur fonctionne entièrement, mais le fil d'accueil n'inspecte que la première carte ; le reste du contenu n'est ni lu, ni modifié, ni supprimé. Ce principe vient des itérations v1.x.

### Couche 1 · Données

Au `document-start`, le setter de `ytInitialPlayerResponse` est intercepté pour supprimer `adPlacements` / `adSlots`. Lors d'un changement de vidéo dans la SPA, `window.fetch` est enveloppé pour nettoyer également le JSON de `/youtubei/v1/player`.

### Couche 2 · Style

Seuls les conteneurs qui sont des publicités (`#masthead-ad`, `ytd-companion-slot-renderer`, etc.) sont masqués. **Aucun sélecteur ne cible les vidéos normales du fil.**

### Couche 3 · Comportement

Détecte la lecture publicitaire via les classes `ad-showing` / `ad-interrupting` et place `video.currentTime` à la fin de la publicité (ou 16× si la durée est indisponible). Clique sur le bouton passer et restaure la vitesse et le mode muet d'origine.

### Couche 4 · Fil d'accueil

N'inspecte que la première carte et la masque avec `display:none` si elle porte un badge Sponsorisé ou est un rendu publicitaire. Ensuite, rien n'est touché sur cette page. L'événement SPA `yt-navigate-finish` réinitialise l'état.

### Leçons apprises (v1.x → v2.0)

1. `remove()` casse la liste virtuelle ; `display:none` a résolu le problème.
2. Filtrer seulement les données laisse des cellules vides.
3. Un filtrage agressif du fil entier provoque beaucoup de faux positifs.
4. Dans une SPA, la logique « une seule fois » doit être réinitialisée à chaque changement de route.

### Interrupteurs

L'objet `CONFIG` en tête de script active/désactive chaque couche.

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

## Utilisation

Nécessite [Tampermonkey](https://www.tampermonkey.net/).

- **Méthode 1 (glisser)**：glissez `youtube-ad-filter.user.js` dans la fenêtre du navigateur.
- **Méthode 2 (coller)** : icône Tampermonkey → Ajouter un script → supprimez le modèle → collez tout → Ctrl+S.
- **Méthode 3 (lien)** : ouvrez le lien raw, Tampermonkey affichera l'installation.

Rechargez YouTube après installation. Les logs sont préfixés par `[YT广告过滤]`.

## Compatibilité et limites

- `@match https://www.youtube.com/*` : uniquement sur YouTube ; `@grant none` : aucune permission supplémentaire.
- Les sélecteurs évoluent avec YouTube ; consultez la console en cas de dysfonctionnement.
- C'est un exemple d'étude, sans garantie de durabilité.

## Version et tags

Version actuelle : `v2.0.1` (identique à `@version`). v2.0.1 corrige le blocage excessif. Tags `vMAJOR.MINOR.PATCH` (SemVer) et préversions `vX.Y.Z-rc.N`. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

### Corrections v2.0.1

1. Correspondance exacte des badges au lieu d'une sous-chaîne : évite de masquer les vidéos normales avec `Promo Clip`.
2. L'accélération ne s'exécute que si une UI publicitaire est présente, évitant de sauter la vidéo principale à la fin.
3. Portée CSS réduite pour ne pas masquer les avis et bannières informatives.

## Licence

[MIT License](LICENSE) © 2026 blackjaxx.
