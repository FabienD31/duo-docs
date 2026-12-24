# Duo Docs

Application de stockage de documents par famille, pour trouver rapidement ses documents et les partager en famille, sur un serveur local ou sur son téléphone.

App iPhone qui garde les papiers de la famille sur le téléphone : scan en PDF, familles imbriquées, recherche, rappels avant expiration et mode « Contrôle routier ».

## Présentation

> « Où est la carte grise ? » « L'assurance, c'est jusqu'à quand ? » « Tu as vu ma carte d'identité ? »
>
> On a tous vécu ça. Les papiers sont dans un tiroir, une pochette, la boîte à gants, et jamais là où on les cherche.
>
> **Duo Docs, c'est tous les papiers de la famille dans un iPhone.**
>
> Vous prenez le document en photo, recto ou recto verso, et il devient un PDF. Vous le rangez à sa place, la voiture, la maison, la santé, et vous dites à qui il est : vous, votre moitié, les enfants, ou tout le monde. Le jour où vous en avez besoin, vous le retrouvez en quelques secondes.
>
> Et vous n'avez plus à penser aux dates. Le contrôle technique ou la carte d'identité arrive à expiration ? Duo Docs vous prévient 30 jours avant, puis 7 jours avant.
>
> Ma fonction préférée, c'est le mode Contrôle routier. Un bouton, et les papiers de la voiture s'affichent en grand. Le reste de vos documents, lui, reste verrouillé.
>
> Et vos papiers restent chez vous : ils sont enregistrés sur votre téléphone, sans compte à créer et sans publicité.
>
> **Duo Docs : les papiers de la famille, toujours sous la main.**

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

GitHub publie aussi tout seul, à chaque envoi, si le secret `EXPO_TOKEN` existe dans le dépôt (action « Expo »).

Seuls les comptes Expo ayant accès au projet peuvent l'ouvrir dans Expo Go. À relancer après chaque modification. Les documents enregistrés avec `npm run go` ne sont pas visibles dans la version publiée : Expo Go range les deux séparément.

## Installer sur Android

L'action GitHub « Android » produit `DuoDocs-android`, essayé sur un téléphone virtuel. L'APK distribué est ensuite signé avec une clé privée, absente du dépôt : une mise à jour ne s'installe par-dessus l'ancienne version, sans perdre les documents, que si elle est signée avec la même clé.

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
