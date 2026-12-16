# Dr. GForm — Security, Privacy & Developer Reference

## 1. Security & Storage Model

| Storage / Channel | What Is Stored | Lifetime / Protection |
| :--- | :--- | :--- |
| `sessionStorage` | Google OAuth `access_token`s and Cloud AI API keys | Automatically cleared when the browser tab closes |
| `localStorage` | Custom tags, cached form titles/counts, Google Client ID, HOD Sheet ID, theme | Cleared anytime via **Google Client ID → Clear Local Data** |
| External Servers | **None** | Zero backend; direct HTTPS calls to Google APIs & user-selected AI |

### Content Security Policy (CSP)
Defined in [index.html](../index.html), restricting `connect-src` strictly to:
- `'self'` & `blob:`
- Google Auth & APIs (`accounts.google.com`, `www.googleapis.com`, `forms.googleapis.com`, `sheets.googleapis.com`)
- AI Providers (`generativelanguage.googleapis.com`, `api.openai.com`, `api.groq.com`, `openrouter.ai`, `localhost:11434`)
- Local ML model CDN (`huggingface.co`, `*.hf.co`, `cdn.jsdelivr.net`)

### Automatic PII Privacy Shield (`src/lib/piiSanitizer.ts`)
Before sending form responses to Cloud AI or Local ML:
1. Columns matching sensitive keywords (`name`, `email`, `phone`, `mobile`, `whatsapp`, `roll`, `reg`, `enrollment`, `address`, `aadhaar`, `pan`, `dob`) are excluded.
2. Remaining open-ended text has inline email addresses and phone numbers masked as `[EMAIL]` and `[PHONE]`.

---

## 2. Google API Scopes Used
- `https://www.googleapis.com/auth/drive.readonly` — Discover Google Forms across linked accounts.
- `https://www.googleapis.com/auth/forms.body` — Read form structure, toggle `setPublishSettings`, and create forms from templates.
- `https://www.googleapis.com/auth/forms.responses.readonly` — Fetch response counts and preview/export submissions.
- `https://www.googleapis.com/auth/spreadsheets` — Create and update the HOD View-Only Summary Sheet.
- `https://www.googleapis.com/auth/userinfo.email` & `userinfo.profile` — Display connected account identity.

---

## 3. Local Development & Build Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server (http://localhost:5173)
npm run lint         # Run oxlint across all TypeScript/TSX files
npm run build        # Type-check (tsc -b) and build static bundle into dist/
npm run preview      # Preview production build locally
```

### Environment Variables (`.env.local`)
- `VITE_GOOGLE_CLIENT_ID` *(optional)*: Pre-fills the OAuth Client ID for self-hosted deployments.
- `VITE_PROVENANCE_OWNER` *(optional)*: Owner label embedded into build provenance metadata.
