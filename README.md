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

## Essayer dans Expo Go

Sur le PC, avec Node.js 22 ou plus récent :

```sh
npm ci
npx expo login    # le même compte que dans Expo Go
npm run go        # puis scanner le QR code avec l'appareil photo de l'iPhone
```

Dans Expo Go, le scanner est remplacé par une photo sans détourage. Face ID y est inactif, et Touch ID reste à confirmer sur iPhone : en attendant, n'y mettre que des documents de test.

### Sans laisser le PC allumé

```sh
npm run publier   # publie sur les serveurs d'Expo et affiche le lien du QR code
```

Seuls les comptes Expo ayant accès au projet peuvent l'ouvrir dans Expo Go. À relancer après chaque modification. Les documents enregistrés avec `npm run go` ne sont pas visibles dans la version publiée : Expo Go range les deux séparément.

## Installer sur l'iPhone, depuis Windows

- **Gratuit** : l'action GitHub « iOS » produit `DuoDocs-ipa`, à installer avec Sideloadly. À refaire tous les 7 jours.
- **Compte Apple Developer payant** :

```sh
npx eas-cli@latest login
npx eas-cli@latest device:create                          # enregistre chaque iPhone
npx eas-cli@latest build --platform ios --profile preview # donne un lien d'installation
```

## Organisation

- `src/app` : écrans (Expo Router)
- `src/components` : éléments communs, verrou Touch ID ou Face ID (`Gate`) et contrôle routier (`Control`)
- `src/lib/logic.ts` : règles métier sans dépendance native, testées dans `tests/`
- `src/lib/db.ts` et `src/lib/files.ts` : base SQLite et fichiers, sur l'iPhone uniquement
