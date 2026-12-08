# Thermobox-Plugins

Dépôt officiel des plugins du client ThermoBox (applications de bureau : Windows, macOS, Linux).
Le client lit `index.json` à
`https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/index.json`
(Plugins › Parcourir, dans la navigation de l'application).

## Les plugins

| Plugin | Ce qu'il fait | Systèmes | Permissions |
| --- | --- | --- | --- |
| **Thermobox classique (JSF)** | La toute première interface de Thermobox, celle du client JSF : barre de menu en haut, cartes blanches, boutons bleus, grandes températures | Tous | `ui.theme` |
| **Couleurs sur mesure** | Toutes les couleurs à votre goût, en clair et en sombre (accentuation, fond, cartes, barres, textes, états des pièces), avec des palettes prêtes | Tous | `ui.theme`, `ui.panels` |
| **Vue simplifiée** | L'interface en plus simple : grand affichage, sans courbes, annonces ni décorations, pièces sans détails, navigation réduite ; chaque option se règle à part | Tous | `ui.theme`, `ui.panels` |
| **Compact** | Marges, espacements et cartes resserrés | Tous | `ui.theme` |
| **Windows 10** | Coins carrés, surfaces unies sans Mica, accent bleu Windows, liseré sur la page affichée | Windows uniquement | `ui.theme` |
| **Graphite (macOS)** | L'accentuation Graphite de macOS : boutons, sélections et commandes en gris | macOS uniquement | `ui.theme` |
| **Yaru (Ubuntu)** | Accent orange, gris chauds de Yaru, police Ubuntu | Linux uniquement | `ui.theme` |
| Thème Océan | Exemple de thème : des tons bleus | Tous | `ui.theme` |
| Résumé des salles | Exemple : les salles trop chaudes dans l'Aperçu, une page des températures, une note par salle | Tous | `server.read`, `ui.pages`, `ui.panels` |

Un plugin réservé à un système (`"platforms"` dans `plugin.json`) est affiché « Windows
uniquement », « macOS uniquement »… ; sur les autres systèmes il ne s'installe pas et ne démarre pas.

Les réglages de « Couleurs sur mesure » et « Vue simplifiée » sont dans Plugins › Installés, sous
leur carte.

## Contenu

- `plugins/<nom>/` : les sources de chaque plugin (`plugin.json`, `main.js`, `theme.css`, `icon.png`),
  format décrit dans
  [docs/plugins.md](https://github.com/IbraxTheKing/Thermobox-Ng-Client/blob/dev/docs/plugins.md) du client.
- `*.tbplugin`, `*.png` et `index.json` : générés, à ne pas modifier à la main.

Ajouter ou mettre à jour un plugin (depuis le dépôt du client) :

```sh
npm run plugin:repo -- ../Thermobox-Plugins/plugins ../Thermobox-Plugins \
  https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/ "Dépôt officiel ThermoBox"
```

puis committer les archives, les icônes et `index.json`. Une modification d'un plugin passe par
une nouvelle `version` dans son `plugin.json` : le client propose la mise à jour, et vérifie le
SHA-256 de chaque archive téléchargée contre `index.json`.
