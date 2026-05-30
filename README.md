# 🌌 MoniVerse — A Cinematic Full-Stack Birthday Multiverse

[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react&logoColor=black&style=for-the-badge)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build%20Tool-Vite-646CFF?logo=vite&logoColor=white&style=for-the-badge)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white&style=for-the-badge)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=nodedotjs&logoColor=white&style=for-the-badge)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white&style=for-the-badge)](https://www.mongodb.com/)
[![Cloudinary](https://img.shields.io/badge/Storage-Cloudinary-3448C5?logo=cloudinary&logoColor=white&style=for-the-badge)](https://cloudinary.com/)

**MoniVerse** is an immersive, sci-fi/multiverse-themed full-stack birthday experience built as a cinematic interactive journey.  
It blends WebGL visuals, adaptive audio layers, gamified progression, and a backend-driven memory system.

---

## 🌟 Key Features (Core Pages)

- 🪐 **Universe Home (`UniverseHome`)** — Main space-themed hub of the multiverse experience  
- 🔐 **Gateway Login (`YearLogin`)** — Entry portal controlling access to the experience  

- 🌌 **Parallel Universe (`ParallelUniverse`)** — Alternative realities exploring “what could have been” in your relationship  
- 📜 **Memory Timeline (`MemoryTimeline`)** — Main chronological universe timeline of shared moments  
- ⭐ **Constellation Gallery (`ConstellationGallery`)** — Memories visualized as connected star constellations  

- 🎮 **Birthday Quest (`BirthdayQuest`)** — Interactive quizzes about the relationship leading to a final surprise reveal  
- 💌 **Letter Vault (`LetterVault`)** — Private letters from friends and personal messages  

- 📸 **Moments Planet (`MomentsPlanet`)** — Drive-style memory storage world where users can upload and explore images  
- 🎆 **Final Surprise (`FinalSurprise`)** — End-state cinematic reveal after completing the quest  

---

## 🌌 Theme

Entire application is designed as a **space-themed multiverse experience**, where each page represents a different emotional or narrative dimension of the same relationship journey.
---

## 📐 System Architecture

```
|-- client
|   |-- public
|   |   |-- extras
|   |   |   |-- MoniVerse_Birthday_Website_Blueprint.pdf
|   |   |-- music
|   |   |   |-- cyberpunk.mp3
|   |   |   |-- landing-theme.mp3
|   |   |   |-- letter.mp3
|   |   |   |-- memories.mp3
|   |   |   |-- moments.mp3
|   |   |   |-- moniverse-theme.mp3
|   |   |   |-- quest.mp3
|   |   |   |-- timeline.mp3
|   |   |-- sounds
|   |   |   |-- explosion.mp3
|   |   |-- videos
|   |   |   |-- moni-message.mp4
|   |   |-- _redirects
|   |   |-- logo.png
|   |-- src
|   |   |-- assets
|   |   |   |-- memories
|   |   |   |   |-- almost.jpg
|   |   |   |   |-- Awkward.jpg
|   |   |   |   |-- first.jpg
|   |   |   |   |-- Holi.jpg
|   |   |   |   |-- Last.jpg
|   |   |   |   |-- PINK.jpg
|   |   |   |   |-- SHIV.jpg
|   |   |   |   |-- valentine.jpg
|   |   |-- components
|   |   |   |-- CinematicLoader.jsx
|   |   |   |-- EventPortal.jsx
|   |   |   |-- HologramCube.jsx
|   |   |   |-- LogoutButton.jsx
|   |   |   |-- MultiverseCanvas.jsx
|   |   |   |-- ProtectedRoute.jsx
|   |   |   |-- SpaceDust.jsx
|   |   |-- data
|   |   |   |-- memoryArchive.js
|   |   |-- lib
|   |   |   |-- api.js
|   |   |-- musicplayer
|   |   |   |-- GlobalMusicPlayer.jsx
|   |   |   |-- GlobalMusicPlayer1.jsx
|   |   |   |-- GlobalMusicPlayer2.jsx
|   |   |   |-- GlobalMusicPlayer3.jsx
|   |   |   |-- GlobalMusicPlayer4.jsx
|   |   |   |-- GlobalMusicPlayer5.jsx
|   |   |   |-- GlobalMusicPlayer6.jsx
|   |   |   |-- GlobalMusicPlayer7.jsx
|   |   |-- pages
|   |   |   |-- BirthdayQuest.jsx
|   |   |   |-- ConstellationGallery.jsx
|   |   |   |-- FinalSurprise.jsx
|   |   |   |-- LandingPage.jsx
|   |   |   |-- LetterVault.jsx
|   |   |   |-- MemoryTimeline.jsx
|   |   |   |-- MomentsPlanet.jsx
|   |   |   |-- ParallelUniverse.jsx
|   |   |   |-- UniverseHome.jsx
|   |   |   |-- YearLogin.jsx
|   |   |-- router
|   |   |   |-- BirthdayQuest
|   |   |   |   |-- router.jsx
|   |   |   |-- ConstellationGallery
|   |   |   |   |-- router.jsx
|   |   |   |-- FinalSurprise
|   |   |   |   |-- router.jsx
|   |   |   |-- LandingPage
|   |   |   |   |-- router.jsx
|   |   |   |-- LetterVault
|   |   |   |   |-- router.jsx
|   |   |   |-- MemoryTimeline
|   |   |   |   |-- router.jsx
|   |   |   |-- MomentsPlanet
|   |   |   |   |-- router.jsx
|   |   |   |-- ParallelUniverse
|   |   |   |   |-- router.jsx
|   |   |   |-- UniverseHome
|   |   |   |   |-- router.jsx
|   |   |   |-- YearLogin
|   |   |   |   |-- router.jsx
|   |   |   |-- router.jsx
|   |   |-- shaders
|   |   |   |-- BlackHoleShader.js
|   |   |-- App.jsx
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- .env
|   |-- .gitignore
|   |-- eslint.config.js
|   |-- index.html
|   |-- package.json
|   |-- package-lock.json
|   |-- postcss.config.js
|   |-- README.md
|   |-- tailwind.config.js
|   |-- vercel.json
|   |-- vite.config.js
|-- server
|   |-- src
|   |   |-- config
|   |   |   |-- cloudinary.js
|   |   |   |-- db.js
|   |   |-- middleware
|   |   |   |-- auth.js
|   |   |-- models
|   |   |   |-- BirthdayYear.js
|   |   |   |-- FileEntry.js
|   |   |   |-- Folder.js
|   |   |-- routes
|   |   |   |-- auth.routes.js
|   |   |   |-- file.routes.js
|   |   |   |-- folder.routes.js
|   |   |-- index.js
|   |   |-- seed.js
|   |-- .env
|   |-- .gitignore
|   |-- package.json
|   |-- package-lock.json
|-- .gitignore
|-- arch.txt

```

---

## 🚀 Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Three.js / GLSL  
- Backend: Node.js, Express.js  
- Database: MongoDB (Mongoose)  
- Storage: Cloudinary  
- Deployment: Vercel / Netlify (frontend), Render / Railway (backend)  

---

## 🔧 Installation & Setup

### Clone Repository
```bash
git clone https://github.com/Aayush20253534/SpecialBirthday.git
cd SpecialBirthday
```

---

### Backend Setup

```bash
cd server
npm install
```

Create `.env` inside `/server`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Run backend:

```bash
node src/seed.js
npm start
```

---

### Frontend Setup

```bash
cd client
npm install
```

Create `.env` inside `/client`:

```env
VITE_API_URL=http://localhost:5000/api
```

Run frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 🚀 Deployment

### Frontend
- Deploy on Vercel / Netlify  
- Ensure SPA fallback routing is enabled  

### Backend
- Deploy on Render / Railway / Heroku  
- Set environment variables in hosting dashboard  

---

## 📁 Project Highlights

- Modular route-based architecture  
- Shader-driven immersive UI system  
- Backend-driven narrative progression  
- Cloud-based asset delivery system  
- Scalable MERN structure  

---

## 🖤 Credits

Built as a personalized multiverse birthday experience.  
Powered by React, Node.js, and questionable sleep schedules.
