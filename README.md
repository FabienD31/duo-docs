# Duo Docs

Application de stockage de documents par famille, pour trouver rapidement ses documents et les partager en famille, sur un serveur local ou sur son téléphone.

App iPhone qui garde les papiers du couple sur le téléphone : scan en PDF, familles imbriquées, recherche, rappels avant expiration et mode « Contrôle routier ».

## État

Première version, entièrement locale. Pas encore faits : copie sur le serveur maison, partage entre les deux iPhone, lecture automatique de la date sur le document.

## Commandes

```sh
npm install
npm test            # règles métier (dates, familles, recherche, rappels)
npm run typecheck
```

## Installer sur l'iPhone, depuis Windows

Il faut un compte Apple Developer payant et un compte Expo gratuit.

```sh
npx eas-cli@latest login
npx eas-cli@latest device:create                          # enregistre chaque iPhone
npx eas-cli@latest build --platform ios --profile preview # donne un lien d'installation
```

L'app utilise le scanner d'iOS : elle ne fonctionne pas dans Expo Go.

## Organisation

- `src/app` : écrans (Expo Router)
- `src/components` : éléments communs, verrou Face ID (`Gate`) et contrôle routier (`Control`)
- `src/lib/logic.ts` : règles métier sans dépendance native, testées dans `tests/`
- `src/lib/db.ts` et `src/lib/files.ts` : base SQLite et fichiers, sur l'iPhone uniquement
