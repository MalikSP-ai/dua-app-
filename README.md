# Dua App 🤲

En personlig Android-app til islamiske duas (bønner og supplications), bygget med React Native og Expo.

---

## Hvad er dette projekt?

Jeg ville lave en simpel, offline app til at browse og gemme islamiske duas — bønner som muslimer læser i hverdagen. I stedet for at scrolle rundt i screenshots på telefonen eller slå dem op online, ville jeg have dem samlet ét sted, organiseret og søgbar.

Projektet startede med en samling af 156 billeder med duas (screenshots og billeder fra nettet), og voksede til en fuldt fungerende app med søgning, favoritter, zoom og mulighed for at tilføje egne duas.

---

## Features

### 📖 Katalog
- **156 bundlede duas** organiseret i kategorier (morgen, aften, mad, rejse, sove, vågne, beskyttelse, tilgivelse, generel)
- **2-kolonne grid** med thumbnails der viser kategori og tags
- Alle billeder er **bundlet i appen** — fungerer 100% offline

### 🔍 Søgning
- Søg på titel, arabisk navn, kategori eller tags
- Live filtrering mens du skriver

### ★ Favoritter
- Gem dine mest brugte duas som favoritter
- Gemmes lokalt på telefonen (AsyncStorage) og overlever genstart

### 🔎 Detaljvisning med zoom
- Swipe vandret mellem duas
- **Pinch-to-zoom** for at forstørre arabisk tekst (op til 4x)
- **Pan** for at flytte rundt når zoomet ind
- **Double-tap** for at nulstille zoom
- Zoom nulstilles automatisk ved swipe til næste dua

### ➕ Tilføj egne duas
- Vælg et billede fra dit galleri
- Tilføj titel, arabisk navn, kategori, tags og beskrivelse
- Gemmes lokalt i AsyncStorage — ikke på nogen server
- Vises i grid og kan swipaes ligesom bundlede duas
- Kan slettes via 🗑️ knap i detaljvisning

---

## Teknologi

| Teknologi | Brug |
|-----------|------|
| **React Native** | App framework |
| **Expo SDK 54** | Byggeværktøj og native moduler |
| **Expo Router 6** | Filbaseret navigation (tabs + stack) |
| **expo-image** | Optimeret billedvisning med caching |
| **expo-image-picker** | Vælg billeder fra galleriet |
| **react-native-gesture-handler** | Pinch, pan og tap gestures |
| **react-native-reanimated 4** | Animerede transforms til zoom |
| **AsyncStorage** | Lokal lagring af favoritter og egne duas |
| **TypeScript** | Typesikkerhed |

---

## Projektstruktur

```
dua-app/
├── app/                        # Expo Router sider (filbaseret routing)
│   ├── _layout.tsx             # Root layout med tabs og GestureHandlerRootView
│   ├── index.tsx               # Forside (alle duas)
│   ├── search.tsx              # Søgeside
│   ├── favorites.tsx           # Favoritter
│   ├── add.tsx                 # Tilføj ny dua
│   └── detail/[id].tsx         # Detaljvisning (dynamisk route)
├── src/
│   ├── screens/                # Skærmkomponenter
│   │   ├── HomeScreen.tsx
│   │   ├── SearchScreen.tsx
│   │   ├── FavoritesScreen.tsx
│   │   ├── DetailScreen.tsx
│   │   └── AddScreen.tsx
│   ├── components/
│   │   ├── DuaCard.tsx         # Grid-kort komponent
│   │   └── ZoomableImage.tsx   # Pinch-to-zoom billedkomponent
│   └── data/
│       ├── useDuas.ts          # Datahooks (bundlede + egne duas, favoritter)
│       └── imageMap.ts         # Statisk billedmap til Metro bundler
├── assets/
│   ├── images/                 # 156 duas-billeder
│   └── metadata.json          # Genereret metadata for alle duas
└── scripts/
    └── generate-metadata.js    # Engangscript til at generere metadata via Gemini Vision
```

---

## Metadata-generering (engangsetup)

Metadata til de 156 duas (titel, kategori, tags, beskrivelse) er genereret automatisk via **Google Gemini Vision API**. Scriptet scanner billederne og returnerer struktureret JSON.

```bash
GOOGLE_API_KEY=din_nøgle node scripts/generate-metadata.js
```

Dette kører **kun under udvikling** og er ikke en del af appen. Brugere af appen betaler ingenting og scriptet kører ikke automatisk.

---

## Datamodel

### Bundlet dua (fra metadata.json)
```json
{
  "id": 1,
  "filename": "billede.jpg",
  "path": "images/billede.jpg",
  "title": "Dua ved måltid",
  "arabic_name": "بِسْمِ اللَّهِ",
  "category": "mad",
  "tags": ["måltid", "spisning", "bismillah"],
  "description": "Læses før man spiser"
}
```

### Brugertilføjet dua (gemt i AsyncStorage)
```json
{
  "id": 1001,
  "filename": "",
  "path": "file:///storage/emulated/0/...",
  "title": "Min dua",
  "arabic_name": null,
  "category": "generel",
  "tags": [],
  "description": "",
  "isCustom": true
}
```

---

## Installation og kørsel

```bash
# Klon projektet
git clone https://github.com/maliksp_ai/dua-app.git
cd dua-app

# Installer dependencies
npm install --legacy-peer-deps

# Start udviklingsserver
npx expo start --clear
```

Scan QR-koden med **Expo Go** på Android.

---

## Byg APK

```bash
# Installer EAS CLI
npm install -g eas-cli

# Log ind
eas login

# Byg APK til Android
eas build -p android --profile preview
```

APK-filen downloades og kan installeres direkte på en Android-telefon uden Play Store.

---

## Hvad jeg lærte undervejs

- **Expo Router 6** er meget anderledes end ældre versioner — nested routes i tabs skal ikke manuelt deklareres med `href: null` længere, det forårsager et crash
- **react-native-worklets** versionen skal matche præcis hvad der er kompileret ind i Expo Go — `legacy-peer-deps` løser ikke det, man skal manuelt matche versionen (0.5.1 for Expo SDK 54)
- **Reanimated 4** kræver stadig `react-native-reanimated/plugin` i `babel.config.js` selvom `babel-preset-expo` bruges — uden det crasher worklets ved runtime
- **GestureDetector + FlatList konflikter**: Pan-gesturet skal deaktiveres (`.enabled(false)`) når man ikke er zoomet ind, ellers overtager det FlatListens swipe-events og man kan ikke bladre mellem duas
- **FlatList genbruger komponenter**: `initialScrollIndex` kører kun ved første mount. Når Expo Router genbruger skærmen ved navigation til en anden dua, skal man bruge `useEffect` + `scrollToIndex` for at scrolle til det rigtige billede
- **Expo Go vs. native build**: Expo Go har forudkompilerede native moduler med specifikke versioner — man kan ikke bare installere en nyere version og forvente at det virker
- **EAS Build kræver `.npmrc`** med `legacy-peer-deps=true` hvis man har brugt det flag lokalt under installationen, ellers fejler build-serveren på peer dependency konflikter
- **AsyncStorage listener-mønster**: for at dele reaktiv state på tværs af komponenter uden Redux, kan man lave et simpelt pub/sub system med modul-niveau arrays og setState-funktioner som listeners
- **Gemini Vision API til metadata**: I stedet for at skrive metadata i hånden for 156 billeder, sendte jeg billederne til Gemini Vision som returnerede struktureret JSON med titel, kategori og tags — spar masser af tid

---

## Fremtidige ideer

- [ ] Søgning direkte i billeder (OCR)
- [ ] Notifikationer til morning/evening adhkar
- [ ] Del en dua via besked eller billede
- [ ] Støtte for lydafspilning af recitation
- [ ] Synkronisering af favoritter på tværs af enheder

---

## Licens

Personligt projekt. Duas-billederne er indsamlet fra offentligt tilgængeligt materiale til personlig brug.
