# Thermobox-Plugins

Dépôt officiel des plugins du client ThermoBox (applications de bureau : Windows, macOS, Linux).
Le client lit `index.json` à
`https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/index.json`.

- `plugins/<nom>/` : les sources de chaque plugin (`plugin.json`, `main.js`…), format décrit dans
  [docs/plugins.md](https://github.com/IbraxTheKing/Thermobox-Ng-Client/blob/dev/docs/plugins.md) du client.
- `*.tbplugin` et `index.json` : générés, à ne pas modifier à la main.

Ajouter ou mettre à jour un plugin (depuis le dépôt du client) :

```sh
npm run plugin:repo -- ../Thermobox-Plugins/plugins ../Thermobox-Plugins \
  https://raw.githubusercontent.com/IbraxTheKing/Thermobox-Plugins/main/ "Dépôt officiel ThermoBox"
```

puis committer les archives et `index.json`. Le client vérifie le SHA-256 de chaque archive
téléchargée contre `index.json`.
