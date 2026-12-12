# OUMY — Notre histoire

Une expérience web personnelle et immersive, pensée comme un récit vertical. On ne passe plus d'une diapositive à l'autre : on fait défiler la page et la caméra Three.js avance dans le même univers en profondeur.

## Prérequis
- Node.js 20 ou plus récent
- npm

## Lancer en local
```bash
npm install
npm run dev
```
Ouvrir l'adresse locale affichée par Vite (généralement `http://localhost:5173`).

## Vérifier et construire
```bash
npm run typecheck
npm run build
npm run preview
```

## Structure
- `src/App.tsx` : récit vertical, chapitres, compteur, lettre et commandes audio.
- `src/three/World.tsx` : univers 3D continu et caméra pilotée par le défilement.
- `src/hooks/useRelationship.ts` : calcul du temps depuis le 21 août 2026.
- `src/audio/useAmbientAudio.ts` : ambiance synthétisée localement et import de musique.

## Navigation
- Faire défiler naturellement la page pour avancer dans le récit.
- Les petits repères à droite permettent d'accéder directement à un chapitre.
- Le bouton audio permet de lancer l'ambiance ou de charger un fichier audio local.
- Le bouton en haut à droite active le plein écran.

## Choix techniques
React 19, TypeScript, Vite, Three.js, React Three Fiber et Drei. Les polices sont locales/système : aucune police distante n'est téléchargée. Aucun compte, service d'IA ou API externe n'est requis.

Le rendu 3D nécessite un navigateur compatible WebGL. Une préférence système de réduction des animations est respectée.

## Déploiement

Nom Render prévu : `site-secret-cadeaux-oumy`.

1. Créer un dépôt GitHub nommé `site-secret-cadeaux-oumy`.
2. Ajouter ce dépôt comme remote puis pousser la branche `master`.
3. Dans Render, importer le dépôt GitHub avec **Static Site**.
4. Conserver le fichier `render.yaml` : la commande de build est `npm ci && npm run build` et le dossier publié est `dist`.
