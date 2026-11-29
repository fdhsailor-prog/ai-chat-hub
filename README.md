# AI CHAT HUB — Version 1.0

Application web progressive (PWA), pensée pour Android et les petits écrans.

## Ce que contient cette première version

- Interface française, simple et adaptée au mobile.
- Thème clair/sombre.
- Manifeste PWA et icônes 192×192 / 512×512.
- Service worker pour mettre en cache l'interface.
- Aucun compte fournisseur, aucune clé API et aucun message envoyé dans cette version.

**La connexion aux modèles IA n'est volontairement pas encore activée.** Elle sera ajoutée après vérification des conditions d'âge, des tarifs, des quotas et des règles de confidentialité des fournisseurs retenus.

## Publier avec GitHub depuis un navigateur (sans terminal)

1. Télécharge et décompresse `AI-CHAT-HUB-V1.zip` sur ton téléphone ou ton ordinateur.
2. Connecte-toi à GitHub et crée un nouveau dépôt nommé `ai-chat-hub`.
3. Dans le dépôt, choisis **Add file → Upload files**.
4. Envoie le contenu du dossier décompressé : `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, le dossier `assets` et ce fichier README.
5. Valide avec **Commit changes**.
6. Ouvre **Settings → Pages**.
7. Dans **Build and deployment**, choisis **Deploy from a branch**, puis `main` et `/ (root)`, puis **Save**.
8. Attends la publication de GitHub Pages. L'adresse du site apparaîtra dans la section Pages.
9. Ouvre cette adresse dans Chrome sur Android. Dans le menu ⋮, choisis **Installer l'application** ou **Ajouter à l'écran d'accueil**.

## Sécurité

- Ne publie jamais une clé API dans un dépôt GitHub public.
- Ne colle pas de clé secrète dans `app.js`, `index.html` ou `styles.css`.
- La version actuelle n'envoie aucune donnée à un fournisseur IA.
- Les quotas et conditions des API peuvent changer. Une connexion IA sera ajoutée seulement après vérification.

## Structure

```text
ai-chat-hub/
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── sw.js
├── README.md
└── assets/
    ├── icon-192.png
    └── icon-512.png
```
