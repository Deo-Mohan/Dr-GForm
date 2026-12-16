# Security Policy — Dr. GForm

## Zero-Backend Architecture
Dr. GForm runs **100% in the user's browser**:
- **No central server or database:** OAuth access tokens never leave the user's browser session.
- **No `client_secret`:** Uses Google Identity Services (GIS) browser token flow (`initTokenClient`), which only issues short-lived (1-hour) `access_token`s.
- **Session-only tokens:** Access tokens are kept in `sessionStorage` (cleared when the tab/browser closes). Only non-sensitive UI preferences (tags, cached form titles/counts, and the public OAuth Client ID) are stored in `localStorage`.
- **Content Security Policy (CSP):** `index.html` restricts network connections strictly to `'self'`, `https://accounts.google.com`, `https://www.googleapis.com`, `https://forms.googleapis.com`, and `https://sheets.googleapis.com`.

## GitHub & Deployment Hygiene
1. **Never commit `.env` or `.env.local`** — `.gitignore` excludes them by default.
2. **OAuth Client IDs are public**, but you should restrict **Authorized JavaScript Origins** in Google Cloud Console strictly to your exact deployment domain (e.g., `http://localhost:5173` or `https://your-username.github.io`).
3. **Reporting Vulnerabilities:** Please open a private security advisory on the repository rather than posting exploits publicly.
