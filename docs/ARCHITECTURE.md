# Dr. GForm — Architecture & System Design

## 1. Overview
**Dr. GForm** is a **100% browser-only**, zero-backend Single Page Application (SPA) built with React 19, TypeScript, Vite, and Tailwind CSS v4. It aggregates Google Forms across multiple personal (`@gmail.com`) and Google Workspace accounts into one control room without storing OAuth credentials or form data on any third-party server.

```mermaid
flowchart TB
    subgraph Browser["Coordinator Browser (Zero-Backend SPA)"]
        UI["React 19 + Motion + Tailwind v4"]
        GIS["Google Identity Services (initTokenClient)"]
        Pacer["httpClient.ts (110ms Pacer + Retry/Backoff)"]
        PII["piiSanitizer.ts (PII Stripping)"]
        LocalML["localMl.ts (Transformers.js ONNX ~23 MB)"]
        SS["sessionStorage (Tokens & AI Keys)"]
        LS["localStorage (Tags, Cached Forms, Client ID)"]
    end

    subgraph Google["Google APIs"]
        Drive["Drive API v3 (Discover Forms)"]
        Forms["Forms API v1 (Metadata, Responses, PublishSettings, BatchUpdate)"]
        Sheets["Sheets API v4 (HOD View-Only Summary)"]
        GAS["Google Apps Script (Optional Timed Close & Digests)"]
    end

    subgraph CloudAI["Optional BYO Cloud AI"]
        Gemini["Gemini / OpenAI / Groq / Ollama"]
    end

    UI --> GIS
    GIS --> SS
    UI <--> LS
    UI --> Pacer
    Pacer --> Drive
    Pacer --> Forms
    Pacer --> Sheets
    UI --> PII
    PII --> Gemini
    PII --> LocalML
    UI -.->|"Generates Code.gs"| GAS
```

## 2. Directory Structure
- `src/App.tsx`: Main application shell, state management, hash routing (`#home`, `#dashboard`, `#features`, `#guide`, `#developers`, `#privacy`), bulk actions, and auto-refresh loop.
- `src/lib/`
  - `googleAuth.ts`: Google Identity Services (`initTokenClient`) multi-account OAuth2 flow and token revocation.
  - `httpClient.ts`: Client-side `RequestPacer` (`110ms` spacing) and `fetchWithRetry` (`15s` timeout, exponential backoff + jitter on `429`/`5xx`, `401` detection).
  - `googleApi.ts`: Drive `files.list`, Forms `forms.get`, paginated `responses`, `setPublishSettings`, and `createFormFromTemplate`.
  - `googleSheets.ts`: Creates and updates the HOD View-Only `Summary` spreadsheet.
  - `cloudAi.ts` & `localMl.ts`: Dual AI engine (Cloud AI + `Xenova/all-MiniLM-L6-v2` ONNX offline fallback).
  - `piiSanitizer.ts`: Strips sensitive columns and masks inline email/phone patterns before AI calls.
  - `csvExport.ts` & `printReport.ts`: UTF-8 BOM Excel CSV generator and printable PDF executive summary.
  - `provenance.ts`: Build-time provenance metadata (`window.__DR_GFORM_PROVENANCE__`) and zero-width steganographic watermarking.
  - `storage.ts` & `theme.ts`: `localStorage`/`sessionStorage` persistence and 3-mode (`light`, `dark`, `dim`) theme controller.
- `src/components/`: `Sidebar`, `FormCard`, `FormTable`, `AnalyticsPanel`, `ResponseDrawer`, `QrCodeModal`, `TemplateGalleryModal`, `AiSetupModal`, `AiInsightsModal`, `AppsScriptModal`, `HodShareModal`, `SetupModal`, `TagManagerModal`, `OnboardingGuide`, `PageLoader`, `Skeletons`, `ErrorBoundary`, `Footer`, `Backdrop`, `AnimatedNumber`, `LiveDot`.
- `src/pages/`: `LandingPage`, `FeaturesPage`, `GuidePage`, `DevelopersPage`, `PrivacyPage`.
