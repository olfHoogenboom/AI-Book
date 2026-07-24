# VerhaalBeeld AI

Een ready-to-run MVP voor kinderen waarmee je:
1. een foto van een boekpagina maakt;
2. de zichtbare verhaaltekst laat uitlezen met AI;
3. automatisch een passende kindvriendelijke illustratie laat genereren;
4. pagina's als een digitaal boek bewaart;
5. elke pagina laat voorlezen via de stem van de browser.

## Starten

Vereisten:
- Node.js 20+
- Een OpenAI API-key

```bash
npm install
cp .env.example .env.local
```

Vul daarna je API-key in `.env.local`:

```env
OPENAI_API_KEY=...
```

Start de app:

```bash
npm run dev
```

Open daarna `http://localhost:3000`.

## Productiekeuzes in deze MVP

- **OCR/tekstherkenning:** OpenAI vision via de Responses API.
- **Illustraties:** `gpt-image-2`.
- **Voorlezen:** ingebouwde Web Speech API van het apparaat/browser. Daardoor zijn er geen extra audio-API-kosten.
- **Opslag:** browser `localStorage`, dus geen account of database nodig.
- **Camera:** mobiel gebruikt `capture="environment"` wanneer de browser dat ondersteunt.

## Belangrijk voor een publieke kinderapp

Voor een echte publieke release moet je onder meer:
- ouderlijke toestemming, privacy en bewaartermijnen goed uitwerken;
- foto's bij voorkeur niet langer bewaren dan nodig;
- een passende privacyverklaring en voorwaarden toevoegen;
- auteursrechten/licenties van gescande boeken respecteren;
- extra contentfilters en moderatie toevoegen;
- opslag naar een database/object store verplaatsen als gebruikers op meerdere apparaten willen werken.

## Deployen

De app is geschikt om als standaard Next.js-app te deployen op bijvoorbeeld Vercel of een Node.js-host. Voeg daar `OPENAI_API_KEY` toe als server-side environment variable.

## Installeren als PWA op iPhone

1. Deploy de app via HTTPS (bijvoorbeeld Vercel).
2. Open de deployment-URL in Safari op je iPhone.
3. Tik op **Delen**.
4. Kies **Zet op beginscherm**.
5. Open daarna **VerhaalBeeld** via het nieuwe app-icoon.

De PWA bevat een Web App Manifest, iPhone/Apple-touch iconen, standalone weergave, safe-area ondersteuning en een service worker voor de app-shell/offline fallback. Voor nieuwe AI-verwerking blijft internet nodig.
