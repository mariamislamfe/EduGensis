# EduGensis

Live classroom accessibility for deaf, hard-of-hearing, blind and low-vision students.

The teacher presents as usual. What they **say** is turned into live captions, and what is **written on the slides** is turned into speech, so every student can follow the same lesson in real time on their own device.

## Features

**Teacher**

- Open a deck as **PDF** (rendered slides + text) or **PowerPoint `.pptx`** (slide text), or run with no deck for captions only.
- One-click microphone captioning, sent live to every student.
- Room code, join link and QR code. When opened on `localhost`, the link automatically uses the machine's LAN address.
- Optional captions on the projected screen, read-aloud of the current slide, and fullscreen.
- Keyboard: `→` / `PageDown` next, `←` / `PageUp` previous, `Home` / `End`.
- Download the lesson transcript when the session ends.

**Captions mode** (deaf / hard of hearing)

- Live captions with in-progress speech shown as it is recognized.
- Current slide shown alongside the captions.
- Adjustable text size, light / dark / high-contrast themes, scroll back without losing the live position.
- Download the transcript as a text file.

**Listen mode** (blind / low vision)

- Every new slide is announced with a chime and read aloud ("Slide 3 of 10", then its content).
- Arabic and English slide text are detected and read with a matching voice.
- Browse previously shown slides and return to the live one.
- Works with the built-in voice or with the student's own screen reader (live region).
- Layout-independent shortcuts: `Space`/`R` repeat, `Esc`/`S` stop, `↑`/`↓` previous/next, `L` live slide.

## Getting started

Requirements: Node.js 18.18+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000/present` on the teacher's computer. Students on the same Wi-Fi scan the QR code or open `/join` and enter the room code.

For a classroom, use a production build:

```bash
npm run build
npm start
```

Both commands listen on all network interfaces so student devices can connect.

### Browser support

| Role    | Requirement                                                                       |
| ------- | --------------------------------------------------------------------------------- |
| Teacher | Google Chrome or Microsoft Edge (speech recognition). Microphone permission.      |
| Student | Any modern browser. Listen mode uses the device's installed voices.               |

Speech recognition needs a secure context: `localhost` works out of the box. If the teacher opens the app from another address, serve it over HTTPS.

## How it works

```
Teacher browser                     Server                       Student browsers
───────────────                     ──────                       ────────────────
Slides (PDF.js / JSZip)  ──┐
Microphone → Transcriber ──┼─ POST /api/rooms/:code/events ─►  Room state  ─► SSE /api/rooms/:code/stream
                           │          (room key)               (in memory)        │
                           └──────────────────────────────────────────────────────┴─► Captions / Listen views
```

- The teacher creates a room and receives a private room key; only requests with that key can publish.
- Events (`slide`, `caption`, `live`, `end`) are applied with one shared reducer on the server and on every client, so all views agree on the room state.
- Students receive a snapshot on connect, then live events over Server-Sent Events, and reconnect automatically.

## Project structure

```
app/
  api/rooms/            Room creation, publishing and the live event stream
  present/              Teacher view
  join/                 Join form
  room/[code]/          Student views (captions, listen)
components/
  present/              Setup, presenter, join panel
  room/                 Student views and display settings
hooks/                  Room stream, transcriber, speaker, stored settings
lib/
  rooms/                Event schemas, reducer, client publisher
  server/               In-memory room store, network discovery
  slides/               PDF and PPTX readers
  speech/               Speech engine interfaces and browser engines
scripts/                Copies the PDF.js runtime into /public on install
```

## Custom speech engines

The UI only depends on the interfaces in [`lib/speech/types.ts`](lib/speech/types.ts):

- `Transcriber` — receives a language, emits `{ text, final }` chunks.
- `Speaker` — speaks a list of `{ text, language }` segments.

Both are created in [`lib/speech/engines.ts`](lib/speech/engines.ts). To use a different recognizer or voice (a hosted service, an on-device model, a sign-language renderer), add a class that implements the interface and return it from that file. Nothing else needs to change.

Slides without readable text (scanned or image-only) are announced as having no text. To describe them, extend the readers in [`lib/slides`](lib/slides) to fill `Slide.text` from another source.

## Limitations

- Rooms are kept in memory: they are lost on restart and require a single server instance. Swap [`lib/server/rooms.ts`](lib/server/rooms.ts) for a shared store (e.g. Redis pub/sub) to scale out.
- `.pptx` slides are shown as text; export to PDF to keep the original visuals.
- Recognition accuracy depends on the microphone and the browser's speech service.

## Scripts

| Command             | Description                  |
| ------------------- | ---------------------------- |
| `npm run dev`       | Development server           |
| `npm run build`     | Production build             |
| `npm start`         | Serve the production build   |
| `npm run lint`      | ESLint                       |
| `npm run typecheck` | TypeScript                   |
