# 🎓 BacForce — Quiz Bac Sénégal

> Plateforme de révision interactive pour les élèves de Terminale **L, L' et L2** au Sénégal. Questions générées par IA, classement en temps réel, progression par matière.

---

## ✨ Fonctionnalités

- ⚡ **Questions générées par IA** via Groq (LLaMA 3.3 70B) — nouvelles questions à chaque partie
- 📚 **7 matières** : Maths, Français, Philosophie, Anglais, Espagnol, Économie, SVT
- 🎯 **Adapté au programme sénégalais** L, L' et L2
- 🏆 **Classement global** avec filtres par matière
- 👤 **Pseudo + mot de passe** pour sécuriser et retrouver son score
- ⏱ **Timer de 45 secondes** par question
- 💡 **Explication** affichée après chaque réponse
- 📱 **Responsive** — mobile, tablette, desktop

---

## 🛠 Stack technique

| Technologie | Usage |
|-------------|-------|
| [Next.js 15](https://nextjs.org) | Framework fullstack (App Router) |
| [TypeScript](https://www.typescriptlang.org) | Typage statique |
| [Prisma 6](https://www.prisma.io) | ORM |
| [MongoDB Atlas](https://www.mongodb.com/atlas) | Base de données |
| [Groq SDK](https://groq.com) | Génération de questions par IA |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hashage des mots de passe |
| [Tailwind CSS](https://tailwindcss.com) | Styles utilitaires |
| [Vercel](https://vercel.com) | Déploiement |

---

## 🚀 Installation locale

### Prérequis

- Node.js 18+
- Un compte [MongoDB Atlas](https://www.mongodb.com/atlas)
- Une clé API [Groq](https://console.groq.com)

### 1. Cloner le projet

```bash
git clone https://github.com/ton-user/bacforce.git
cd bacforce
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Crée un fichier `.env` à la racine :

```env
DATABASE_URL="mongodb+srv://user:password@cluster.mongodb.net/bacforce?retryWrites=true&w=majority"
GROQ_API_KEY="gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

### 4. Générer le client Prisma

```bash
npx prisma generate
```

### 5. Lancer le serveur de développement

```bash
npm run dev
```

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

---

## 🌍 Déploiement sur Vercel

### 1. Variables d'environnement

Dans **Vercel → Settings → Environment Variables**, ajoute :

```
DATABASE_URL      = mongodb+srv://...
GROQ_API_KEY      = gsk_...
```

### 2. MongoDB Atlas — autoriser les IPs Vercel

Dans **Atlas → Network Access**, ajoute `0.0.0.0/0` pour autoriser toutes les IPs (nécessaire car Vercel utilise des IPs dynamiques).

### 3. Déployer

```bash
vercel --prod
```

Le `postinstall` dans `package.json` exécute automatiquement `prisma generate` à chaque build Vercel.

---

## 📁 Structure du projet

```
bacforce/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── questions/     # Génération des questions via Groq
│   │   │   └── scores/        # CRUD scores (GET + POST)
│   │   ├── quiz/              # Page de jeu
│   │   ├── leaderboard/       # Page classement
│   │   └── page.tsx           # Page d'accueil
│   └── lib/
│       ├── groq.ts            # Prompts IA + génération questions
│       ├── matieres.ts        # Liste des matières
│       └── prisma.ts          # Client Prisma singleton
├── prisma/
│   └── schema.prisma          # Schéma MongoDB
├── .env                       # Variables d'environnement (non versionné)
└── package.json
```

---

## 🗄 Schéma Prisma

```prisma
model Score {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  pseudo    String
  theme     String
  points    Int
  total     Int
  password  String
  createdAt DateTime @default(now())
}
```

---

## 📜 Scripts disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lancement en développement |
| `npm run build` | Build de production (génère Prisma + Next) |
| `npm run start` | Démarrage en production |
| `npm run lint` | Vérification ESLint |

---

## 🧠 Comment fonctionne la génération de questions

1. L'élève choisit une matière
2. Le frontend appelle `/api/questions?matiere=francais`
3. L'API envoie un prompt à **Groq** (LLaMA 3.3 70B)
4. Le modèle retourne 10 questions en JSON
5. Les options sont mélangées aléatoirement avant d'être envoyées au client
6. À chaque nouvelle partie, les questions sont différentes

---

## 👨‍💻 Auteur

Développé avec ❤️ pour **Mandiaye** — élève de Terminale L au Sénégal.

---

## 📄 Licence

Projet privé — tous droits réservés.