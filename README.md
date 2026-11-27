<div align="center">

# AFAQ | آفاق

**نفتح آفاق التعلّم لكل طفل · A new horizon for every child**

**أتعلم • أنمِ • أحقّق**

[![Live demo](https://img.shields.io/badge/demo-maharat--altaallum.vercel.app-4B2CBF?style=for-the-badge&logo=vercel&logoColor=white)](https://maharat-altaallum.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_6-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Languages](https://img.shields.io/badge/AR_%C2%B7_FR_%C2%B7_EN-RTL_ready-A78BFA?style=flat-square)

<br />

<img src="docs/screenshots/home-desktop.webp" alt="Page d'accueil AFAQ" width="100%" />

</div>

---

Plateforme algérienne d'accompagnement des enfants en difficulté d'apprentissage (lecture, écriture, orthographe) : dépôt de dossiers par les parents, examen pédagogique initial, orientation vers des spécialistes, plans de soutien et suivi des progrès.

> [!NOTE]
> La plateforme ne pose aucun diagnostic médical ou psychologique. L'examen initial est une orientation pédagogique ; l'évaluation est réalisée par des spécialistes qualifiés.

## Aperçu

### Site public

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/home-dark.webp" alt="Accueil en mode sombre" /></td>
    <td width="32%" rowspan="2"><img src="docs/screenshots/home-mobile.webp" alt="Accueil sur mobile" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/home-journey.webp" alt="Parcours en quatre étapes" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Mode sombre</b> · <b>Parcours en 4 étapes</b></sub></td>
    <td align="center"><sub><b>Mobile-first</b> · arabe RTL</sub></td>
  </tr>
</table>

### Identification des difficultés — « ابدأ رحلتك »

Le bouton **ابدأ رحلتك** mène directement au formulaire : sélection des difficultés (الكتابة · الإملاء · القراءة), **ملخص حول المشكلات**, puis **إرسال**.

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/assessment-desktop.webp" alt="Formulaire d'identification des difficultés" /></td>
    <td width="32%"><img src="docs/screenshots/assessment-mobile.webp" alt="Formulaire sur mobile" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/assessment-confirm.webp" alt="Confirmation avant envoi" /></td>
    <td><img src="docs/screenshots/assessment-success.webp" alt="Message de confirmation" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Sélection et résumé automatique</b> · <b>confirmation avant envoi</b></sub></td>
    <td align="center"><sub><b>Mobile</b> · <b>message de confirmation</b></sub></td>
  </tr>
</table>

### Espaces parent et spécialiste

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/parent-dashboard.webp" alt="Tableau de bord parent" /></td>
    <td width="50%"><img src="docs/screenshots/parent-case.webp" alt="Dossier de l'enfant" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Tableau de bord parent</b> — parcours de chaque enfant</sub></td>
    <td align="center"><sub><b>Dossier</b> — suivi, messages, documents</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/specialist-profile.webp" alt="Profil professionnel du spécialiste" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub><b>Profil spécialiste</b> — spécialité, diplômes, CV et modes de consultation</sub></td>
  </tr>
</table>

<sub>Captures réalisées sur un compte de démonstration, avec des données fictives.</sub>

## Identité visuelle

- Palette officielle : Primary Purple `#4B2CBF`, Lavender `#A78BFA`, Sky Blue `#60B5F5`, Golden Yellow `#F6B94D`, White `#FFFFFF`, Soft Background `#F5F0FF`, Professional Dark `#29204D` — tokens dans `src/app/globals.css` (clair et sombre, variantes de texte conformes WCAG AA).
- Typographie : Plus Jakarta Sans (latin), Alexandria (titres arabes) et Tajawal (texte arabe), auto-hébergées dans `public/fonts`.
- Logo (livre ouvert, enfant, étoile dorée, arc d'horizon) : `src/components/logo.tsx` — `LogoMark` (symbole), `Logo` (horizontal), `LogoStacked` (empilé avec slogan), variantes claire/sombre ; favicon `src/app/icon.svg`.
- Kit d'illustration : `src/components/brand/decor.tsx` (étoile dorée, étincelles, nuages, arc d'horizon, crayon) ; visuels dans `public/brand/`.

## Fonctionnalités

- **Quatre espaces par rôle** : parent, référent pédagogique, spécialiste, administration, avec contrôle d'accès côté serveur.
- **Trilingue** : arabe (RTL), français, anglais, avec choix mémorisé par utilisateur.
- **Mode clair / sombre** qui suit le réglage de l'appareil.
- **Authentification** : sessions signées en cookie httpOnly, mots de passe bcrypt, limitation des tentatives, réinitialisation par lien à usage unique.
- **Journal d'audit** des opérations sensibles.

## Stack

Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Prisma 6 · Tailwind CSS 4 · Zod

## Démarrage

Prérequis : Node.js 20+ et une base PostgreSQL. En local, le plus simple est le serveur intégré de Prisma :

```bash
npx prisma dev -d --name maharat   # affiche une URL postgres://… à copier dans .env
```

Avec ce serveur local, ajouter `&connection_limit=1&pgbouncer=true` à l'URL (il ne gère pas les requêtes préparées).

```bash
npm install
cp .env.example .env          # renseigner DATABASE_URL, DATABASE_URL_UNPOOLED et SESSION_SECRET (32+ caractères)
npm run db:deploy             # applique les migrations
npm run db:seed               # comptes de démonstration (développement uniquement)
npm run dev                   # http://localhost:3000
```

Comptes de démonstration (mot de passe `Maharat2026!`) : `admin@`, `reviewer@`, `specialist@`, `parent@maharat.local`. Le seed refuse de s'exécuter en production.

## Déploiement (Vercel + Neon)

- La base Neon est connectée au projet Vercel ; elle fournit `DATABASE_URL` et `DATABASE_URL_UNPOOLED`.
- À chaque déploiement, `npm run build:vercel` applique les migrations, puis `prisma/bootstrap.ts` crée les catégories de dossiers et le premier super-administrateur (à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD_HASH`, un hash bcrypt), puis compile l'application.
- Variables requises en production : `SESSION_SECRET`, `APP_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`.

## Base de données

PostgreSQL via Prisma. Les migrations sont dans `prisma/migrations` ; après une modification du schéma, `npm run db:migrate`.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm run typecheck` | Vérification TypeScript |
| `npm run db:reset` | Réinitialise la base et relance le seed |
