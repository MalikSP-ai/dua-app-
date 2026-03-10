# Dua Prayer App

En Expo React Native app til at søge og bladre i 166 islamiske bønner (duas).

## Opsætning

### 1. Installer afhængigheder

```bash
cd dua-app
npm install
```

### 2. Kopier dine billeder

Kopier alle 166 billeder (PNG/JPG) til mappen:
```
assets/images/
```

### 3. Generer metadata (kræver Anthropic API-nøgle)

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run generate-metadata
```

Scriptet:
- Scanner alle billeder i `assets/images/`
- Sender hvert billede til Claude Vision (claude-haiku-4-5-20251001)
- Gemmer metadata i `assets/metadata.json`
- Understøtter genoptagelse — allerede behandlede billeder springes over

### 4. Start appen

```bash
npx expo start
```

Scan QR-koden med Expo Go appen på din telefon.

---

## Funktioner

- **Alle duas** — scrollbar grid med kategori-filter
- **Søg** — tekstsøgning i titel, tags, kategori, arabisk navn
- **Favoritter** — gem/fjern favoritter (persistereres lokalt)
- **Detalje** — fuld skærm billede med swipe til næste/forrige dua

## Projektstruktur

```
dua-app/
├── app/                    ← Expo Router sider
│   ├── _layout.tsx         ← Tab navigation
│   ├── index.tsx           ← Alle duas
│   ├── search.tsx          ← Søgning
│   ├── favorites.tsx       ← Favoritter
│   └── detail/[id].tsx     ← Enkelt dua
├── assets/
│   ├── images/             ← Dua billeder (kopier hertil)
│   └── metadata.json       ← Genereret af script
├── scripts/
│   └── generate-metadata.js
└── src/
    ├── components/
    │   └── DuaCard.tsx
    ├── data/
    │   └── useDuas.ts
    └── screens/
        ├── HomeScreen.tsx
        ├── SearchScreen.tsx
        ├── DetailScreen.tsx
        └── FavoritesScreen.tsx
```
