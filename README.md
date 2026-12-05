# freebuff pour VS Code

Une extension VS Code qui amène le CLI [Freebuff](https://freebuff.com/cli) dans votre éditeur, sur le modèle de l'extension opencode : un terminal intégré en split, des raccourcis pour l'ouvrir et une insertion de références de fichiers dans la session en cours.

## Prérequis

Le CLI doit être installé :

```shell
npm install -g freebuff
```

L'extension ne fait que lancer `freebuff` : toute la conversation, les outils et les modifications de fichiers se passent dans le CLI.

## Fonctionnalités

| Action | macOS | Windows / Linux |
| --- | --- | --- |
| Ouvrir freebuff en split, ou revenir au terminal existant | `Cmd+Esc` | `Ctrl+Esc` |
| Ouvrir une nouvelle session freebuff | `Cmd+Shift+Esc` | `Ctrl+Shift+Esc` |
| Insérer la référence du fichier ou de la sélection | `Cmd+Alt+K` | `Ctrl+Alt+K` |

- **Lancement rapide** : `Cmd/Ctrl+Esc` ouvre le CLI dans un terminal en split à côté de l'éditeur. Si un terminal freebuff est déjà ouvert, il reprend le focus au lieu d'en créer un second.
- **Nouvelle session** : `Cmd/Ctrl+Shift+Esc`, ou le bouton freebuff dans la barre de titre de l'éditeur, force un nouveau terminal.
- **Contexte de l'éditeur** : `Cmd/Ctrl+Alt+K` envoie `@chemin/relatif` dans le terminal freebuff ; si du texte est sélectionné, la plage de lignes est ajoutée (`@src/auth.ts#12-20`).
- **Clic** : le bouton dans la barre de titre de l'éditeur ouvre une nouvelle session.

Le terminal s'ouvre à la racine du dossier de travail, donc le CLI voit le bon projet sans configuration.

## Réglages

| Réglage | Défaut | Rôle |
| --- | --- | --- |
| `freebuff.executable` | `freebuff` | Commande lancée dans le terminal. À changer si le binaire n'est pas dans le `PATH`, ou pour lancer un build local. |

## Installation

Depuis un paquet VSIX :

```shell
code --install-extension freebuff-0.1.0.vsix
```

Ou via l'interface : Extensions → `…` → **Install from VSIX…**

## Développement

```shell
npm install
npm run compile     # typecheck + bundle vers dist/extension.js
npm run package     # build minifié pour la publication
npx @vscode/vsce package
```

`F5` lance une fenêtre VS Code hôte avec l'extension chargée (tâche `npm: compile` en pré-lancement).

L'extension ne contient pas d'API d'agent : elle démarre le CLI, réutilise son terminal et y écrit du texte avec `terminal.sendText`. Un terminal est reconnu comme terminal freebuff par son nom (`freebuff`).
