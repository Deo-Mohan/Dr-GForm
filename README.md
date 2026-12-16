<div align="center">
  <img src="./public/favicon.svg" alt="Dr. GForm Logo" width="72" height="72" />
  <h1>Dr. GForm</h1>
  <p><strong>A 100% Browser-Only, Multi-Account Google Forms Control Room</strong></p>
  <p>
    Built for schools, colleges, coaching institutes, student councils, and event teams to manage all their Google Forms across multiple <code>@gmail.com</code> accounts in one calm workspace—with zero backend servers.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5+-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Architecture-Zero_Backend-10B981?style=flat-square" alt="Zero Backend" />
    <img src="https://img.shields.io/badge/AI-Cloud_%2B_23MB_Offline-F59E0B?style=flat-square" alt="Cloud AI + 23MB Offline Model" />
  </p>
</div>

---

## Screenshots

### Light Mode (Expanded Workspace)
![Dr. GForm Light Mode](./docs/screenshots/light-dashboard.jpg)

### Dark Mode (Collapsed Rail + Ambient Backdrop)
![Dr. GForm Dark Mode](./docs/screenshots/dark-dashboard.jpg)

---

## Why Dr. GForm?
Teachers and coordinators often manage forms across personal, departmental, exam-cell, and event-specific `@gmail.com` accounts—leading to constant tab switching, Drive folder hunting, and opening dozens of Sheets just to check response counts.

**Dr. GForm** sits cleanly on top of Google Forms:
- **Zero Learning Curve for Respondents:** Students and parents still fill out familiar Google Forms.
- **Zero Account Switching:** Link multiple Google accounts once in one browser session.
- **Zero Hosting Cost & Zero CASA Audit:** Runs 100% in the browser with your own Google Cloud Client ID (Testing mode supports up to 100 test users with no verification audit).

---

## Key Features
- **Multi-Account OAuth Linking (GIS):** Connect multiple `@gmail.com` / Workspace accounts in one browser session (`sessionStorage`-only tokens, 1-click reconnect on expiry).
- **Unified Dashboard & Visual Analytics:** Grid and Table views with live response counts, Accepting / Closed / Legacy status badges, per-form instant refresh, `/` search, sorting, smart tags, and live **Form Status Health**, **Account Split**, and **Top 5 Forms** charts.
- **Multi-Select Bulk Actions & In-App Response Drawer:** Select multiple forms to **Close**, **Reopen**, **Apply Tags**, or **Export Selected CSV** in one click—plus search live submissions inside Dr. GForm without opening Google Sheets.
- **10+ Free Templates & Visual Preview:** Preview Attendance, Exam, Feedback, PTM, Consent, and Event templates—then generate real Google Forms in 1 click via Forms API, or use shared `/copy` templates.
- **QR Codes, Auto-Refresh & Executive PDF Reports:** Generate 512px PNG QR codes for classrooms/events, monitor live exams with `30s`/`60s` auto-refresh, and print clean Principal/HOD PDF reports.
- **HOD / Principal View-Only Summary Sheet:** Push live counts, statuses, and tags to a single shareable Google Sheet without sharing Gmail credentials.
- **Apps Script Automation Generator:** Generate ready-to-paste `Code.gs` scripts for scheduled auto-closing and daily email digests on Google's servers for free.
- **Dual AI Insights & Auto-Tagging (with Privacy Shield):**
  - **Cloud AI:** Bring your own **Google Gemini** (free tier), **OpenAI**, or **Custom OpenAI-Compatible** (Groq, OpenRouter, Ollama) key.
  - **Offline ~23 MB Fallback:** Optional downloadable quantized ONNX model (`Xenova/all-MiniLM-L6-v2`) that runs 100% offline and takes over automatically if Cloud AI isn't configured or hits rate limits.
  - **Automatic PII Stripping:** Strips names, emails, phone numbers, roll numbers, and Aadhaar/address columns before any Cloud AI analysis.
- **Light, Dark & Dim Night Themes + Installable PWA:** 3-mode theme switcher (including eye-friendly Dim Night mode), sweeping shimmer skeletons, React Error Boundary, and PWA install support.
- **Rate-Limit Safe & Offline Ready:** Built-in request pacer (`110ms` spacing), exponential backoff with jitter on HTTP `429`/`5xx`, and local caching.

---

## Architecture

```mermaid
flowchart LR
    U["Coordinator Browser (React + Vite)"] -->|"OAuth2 GIS (sessionStorage)"| G["Google Drive / Forms / Sheets APIs"]
    U -->|"Local Cache & Tags"| LS["localStorage"]
    U -->|"PII-Stripped Text"| AI["Cloud AI (Gemini / OpenAI / Groq)"]
    U -->|"Offline Fallback (~23 MB)"| ML["Transformers.js ONNX (WebAssembly)"]
    U -.->|"Optional Code.gs"| GAS["Google Apps Script (Scheduled Close & Digests)"]
```

---

## Quick Start

```bash
git clone https://github.com/Deo-Mohan/Dr-GForm.git
cd Dr-GForm
npm install
cp .env.example .env.local   # Optional: pre-fill VITE_GOOGLE_CLIENT_ID
npm run dev
```

### 3-Minute Google Cloud Setup (No Verification Audit Needed)
1. Open [Google Cloud Console](https://console.cloud.google.com/), create a **New Project**, and select it.
2. In **APIs & Services → Library**, enable:
   - **Google Drive API**
   - **Google Forms API**
   - **Google Sheets API**
3. In **OAuth consent screen / Audience**, choose **External** in **Testing** mode, and add every Gmail address you want to link under **Test users** (up to 100 emails).
4. In **Credentials → Create Credentials → OAuth client ID → Web application**, add `http://localhost:5173` (and your deployment URL) under **Authorized JavaScript origins** (leave *Authorized redirect URIs* blank).
5. Paste the Client ID into the in-app **Setup Wizard** and link your accounts!

---

## Deployment (GitHub Pages & Vercel)
Because Dr. GForm is a 100% static React + Vite app, it works out of the box on both **GitHub Pages** and **Vercel**:

1. **GitHub Pages (Pre-Configured):**
   - Go to your repository **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
   - Every push to `main` automatically runs [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) and publishes to `https://deo-mohan.github.io/Dr-GForm/`.
   - Add `https://deo-mohan.github.io` to **Authorized JavaScript origins** in Google Cloud Console.
2. **Vercel (Zero Config):**
   - Import `Deo-Mohan/Dr-GForm` on [vercel.com](https://vercel.com), keep the Vite defaults (`npm run build` / `dist`), and deploy.
   - Add your `https://your-app.vercel.app` URL to **Authorized JavaScript origins** in Google Cloud Console.

---

## Documentation
- [Architecture & System Design](./docs/ARCHITECTURE.md)
- [User & Coordinator Guide](./docs/USER_GUIDE.md)
- [Security, Privacy & Developer Reference](./docs/SECURITY_AND_DEV.md)
- [Security Policy](./SECURITY.md)

---

## Security & Provenance
- See [SECURITY.md](./SECURITY.md) for our strict CSP, `sessionStorage` token policy, and GitHub hygiene rules.
- Includes build-time provenance metadata (`window.__DR_GFORM_PROVENANCE__`) and zero-width steganographic watermarking ([src/lib/provenance.ts](./src/lib/provenance.ts)).
- **Never commit `.env` or `.env.local`** to GitHub.

---

## Custom Institutional Setup & Support
If your school, college, coaching institute, or organization wants a **dedicated, fully customized setup** (custom branding, domain hosting, role-based HOD/Faculty portals, 24/7 server-side scheduled closing, WhatsApp/email digests, or custom admission/attendance analytics), contact **Krishna Mohan Kumar** directly:

- **Author:** Krishna Mohan Kumar
- **Email:** [krishnamohan813101@gmail.com](mailto:krishnamohan813101@gmail.com)
- **GitHub:** [github.com/Deo-Mohan](https://github.com/Deo-Mohan)
- **LinkedIn:** [linkedin.com/in/krishna-mohan-kumar](https://www.linkedin.com/in/krishna-mohan-kumar/)
