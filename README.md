# Thermobox-Plugins

Dépôt officiel des plugins du client ThermoBox (applications de bureau : Windows, macOS, Linux).
Le client lit `index.json` à
`https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/index.json`
(Plugins › Parcourir, dans la navigation de l'application).

## Les plugins

| Plugin | Ce qu'il fait | Catégories | Systèmes | Permissions |
| --- | --- | --- | --- | --- |
| **Thermobox classique (JSF)** | La toute première interface de Thermobox, celle du client JSF : barre de menu en haut, cartes blanches, boutons bleus, grandes températures | Thème | Tous | `ui.theme` |
| **Liquid Glass (premier site)** | Le tout premier site de Thermobox (septembre 2026, avant la 26.10) : dégradé bleu aux halos, barre de menu en verre flottante, cartes en verre, texte blanc, consignes en orange | Thème | Tous | `ui.theme` |
| **Mode Pro ou Maison** | Choisir sur cet appareil le mode Pro ou Maison, quel que soit celui du serveur (suivre le serveur, toujours Maison, toujours Pro) | Personnalisation | Tous | `ui.mode`, `ui.panels` |
| **Comparer des salles** | Jusqu'à 8 salles sur une même courbe (24 h, 7 jours, 30 jours, 1 an), leurs minimum, moyenne et maximum côte à côte ; « Comparer cette salle » sur la page d'une salle | Fonctionnalité | Tous, **client natif aussi** | `server.read`, `ui.pages`, `ui.panels` |
| **Onglets** | Plusieurs pages à la fois dans des onglets : Ctrl+clic ou clic du milieu, Ctrl+T, Ctrl+W, Ctrl+Tab, Ctrl+1…9, onglets à glisser, retrouvés au démarrage | Fonctionnalité | Tous | `ui.tabs`, `ui.panels` |
| **Barre de menu** | La navigation dans une barre de menu en haut, sans logo, style épuré : cartes blanches, accent bleu, températures sobres | Thème | Tous | `ui.theme` |
| **Couleurs sur mesure** | Toutes les couleurs à votre goût, en clair et en sombre (accentuation, fond, cartes, barres, textes, états des pièces), avec des palettes prêtes | Thème, Personnalisation | Tous | `ui.theme`, `ui.panels` |
| **Vue simplifiée** | L'interface en plus simple : grand affichage, sans courbes, annonces ni décorations, pièces sans détails, navigation réduite ; chaque option se règle à part | Personnalisation, Accessibilité | Tous | `ui.theme`, `ui.panels` |
| **Compact** | Marges, espacements et cartes resserrés | Thème | Tous | `ui.theme` |
| **Windows 10** | Coins carrés, surfaces unies sans Mica, accent bleu Windows, liseré sur la page affichée | Thème | Windows uniquement | `ui.theme` |
| **Graphite (macOS)** | L'accentuation Graphite de macOS : boutons, sélections et commandes en gris | Thème | macOS uniquement | `ui.theme` |
| **Yaru (Ubuntu)** | Accent orange, gris chauds de Yaru, police Ubuntu | Thème | Linux uniquement | `ui.theme` |
| Thème Océan | Exemple de thème : des tons bleus | Thème | Tous | `ui.theme` |
| Résumé des salles | Exemple : les salles trop chaudes dans l'Aperçu, une page des températures, une note par salle | Fonctionnalité | Tous, **client natif aussi** | `server.read`, `ui.pages`, `ui.panels` |

Chaque plugin a une bannière (`banner.jpg`, 1200 × 375 : une capture du plugin en marche), affichée en
haut de sa carte. Les plugins de ce dépôt sont marqués **vérifiés** dans le client : auteur
« ThermoBox », distribués par ce dépôt officiel (archive vérifiée contre son SHA-256).

Un plugin réservé à un système (`"platforms"` dans `plugin.json`) est affiché « Windows
uniquement », « macOS uniquement »… ; sur les autres systèmes il ne s'installe pas et ne démarre pas.

Le client filtre la liste par catégorie (`"categories"` dans `plugin.json` : `theme`, `feature`,
`customization`, `accessibility`), par mots et par système. Les plugins demandent au moins le client
26.12.3-beta.1 (premier avec les plugins), ceux réservés à un système 26.12.3-beta.2, « Mode Pro
ou Maison » et « Onglets » 26.12.3-beta.3 (permissions `ui.mode` et `ui.tabs`), ceux sans code la 27.1.1.

Un plugin **sans code** (`view.json` au lieu de `main.js`) tourne dans le client Angular et dans le client
natif, qui n'exécute aucun JavaScript ; `index.json` le dit (`"clients": ["angular", "native"]`).

Les réglages de « Couleurs sur mesure », « Vue simplifiée », « Mode Pro ou Maison » et « Onglets » sont dans Plugins › Installés, sous
leur carte.

## Plugins serveur

Des plugins qui tournent **dans le serveur ThermoBox** (27.1 et suivants), installés par son administrateur
(Serveur › Plugins dans le client) : voir le wiki du serveur, « Plugins serveur » et « Écrire un plugin serveur ».

| Plugin | Ce qu'il fait | Permissions | Sites |
| --- | --- | --- | --- |
| **Météo** (`ax.ibr.weather-1.1.0.tbsplugin`) | Relève la météo du site chez Open-Meteo (sans clé) toutes les 30 minutes et la garde heure par heure dans sa table ; dans les clients qui acceptent les plugins du serveur : la météo dans l'Aperçu, dehors / dedans / l'écart sur chaque salle, une page de courbes (24 h à 1 an). Sa partie client est universelle : client Angular **et** client natif | `climate.read`, `rooms.read`, `storage`, `network`, `tasks`, `routes`, `client` | `api.open-meteo.com` |

Sources dans `server/<nom>/` (`plugin.json`, `server.js`, `client/`). L'archive :
`cd server/weather && zip -r -X ../../ax.ibr.weather-1.1.0.tbsplugin plugin.json server.js client`.

## Contenu

- `plugins/<nom>/` : les sources de chaque plugin (`plugin.json`, `view.json` ou `main.js`, `theme.css`, `icon.png`, `banner.jpg`),
  format décrit dans
  [docs/plugins.md](https://github.com/IbraxTheKing/Thermobox-Ng-Client/blob/dev/docs/plugins.md) du client.
- `*.tbplugin`, `*.png`, `*-banner.jpg` et `index.json` : générés, à ne pas modifier à la main.

Ajouter ou mettre à jour un plugin (depuis le dépôt du client) :

```sh
npm run plugin:repo -- ../Thermobox-Plugins/plugins ../Thermobox-Plugins \
  https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/ "Dépôt officiel ThermoBox"
```

puis committer les archives, les icônes et `index.json`. Une modification d'un plugin passe par
une nouvelle `version` dans son `plugin.json` : le client propose la mise à jour, et vérifie le
SHA-256 de chaque archive téléchargée contre `index.json`.
