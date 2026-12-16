# Dr. GForm — User & Coordinator Guide

## 1. First-Time Google Cloud Setup (3 Minutes)
Because Dr. GForm runs 100% in your browser, you connect it to your own free Google Cloud Project in **Testing Mode** (supports up to **100 test users** with **no Google CASA security audit**):

1. Open [Google Cloud Console](https://console.cloud.google.com/), click the project dropdown → **New Project** → create and select it.
2. Go to **APIs & Services → Library** and enable:
   - **Google Drive API**
   - **Google Forms API**
   - **Google Sheets API**
3. Go to **OAuth consent screen / Audience**, select **External** in **Testing** mode, and add every `@gmail.com` address you plan to link under **Test users**.
4. Go to **Credentials → + Create Credentials → OAuth client ID → Web application**.
   - Leave *Authorized redirect URIs* blank.
   - Add your exact app URL (e.g., `http://localhost:5173` or `https://deo-mohan.github.io`) under **Authorized JavaScript origins**.
5. Open Dr. GForm → **Google Client ID** (sidebar) → paste your Client ID and save.

---

## 2. Managing Multiple Accounts & Forms
- **Link Accounts:** Click **+ Link** in the sidebar to connect personal, exam-cell, departmental, or club `@gmail.com` accounts in one session.
- **1-Hour Token Refresh:** Browser-only OAuth tokens expire after 1 hour. Cached forms and counts remain visible; click the **Reconnect** icon next to any expired account to refresh in 2 seconds.
- **Grid & Table Views:** Switch between visual cards and a compact sortable table, or use `/` to jump straight to Search.
- **Per-Form Controls:**
  - **Close / Reopen Form:** Toggles "Accepting responses" via Forms API (`legacy` forms show a direct link to Form Editor Settings).
  - **QR Code:** Generates a `512×512` PNG QR code for classroom projectors or printed posters.
  - **Response Drawer:** Preview and search live submissions in-app without opening Google Sheets.
  - **CSV & Merged CSV:** Export one form or combine multiple selected/visible forms into a single Excel-ready CSV.
- **Bulk Actions:** Check multiple forms to **Close Selected**, **Reopen Selected**, **Apply Tag**, or **Export Selected**.
- **Auto-Refresh & PDF:** Enable `30s` or `60s` live auto-refresh during exams, or click **PDF** to print an executive summary.

---

## 3. Form Templates & Quick Create
- Click **Templates** in the Dashboard toolbar (or **Form Templates** in the sidebar):
  - **Free Form Templates (10 Presets):** Preview Daily Attendance, Exam Registration, Course Feedback, Event Registration, PTM Slot, Assignment Submission, Exit Ticket, Field Trip Consent, T-Shirt Size, and Post-Event Feedback—then create the real Google Form in any linked account in 1 click.
  - **Community & Custom Links:** Open shared `/copy` templates or save your own reusable template URLs.

---

## 4. HOD View-Only Sheet & Apps Script Automation
- **HOD Sheet:** Creates or updates a `Summary` tab in a Google Sheet you own so Principals/HODs can view live counts with Viewer access only.
- **Apps Script Automation:** Generates ready-to-paste `Code.gs` scripts for `script.google.com` to schedule automatic form closing or daily email digests on Google's servers for free.

---

## 5. AI Insights & Offline ~23 MB Fallback
- Open **AI Assistant** in the sidebar:
  - **Cloud AI:** Paste a free **Google Gemini** key (from Google AI Studio), **OpenAI**, or **Custom OpenAI-compatible** endpoint (Groq, OpenRouter, Ollama).
  - **Offline Fallback (~23 MB):** Download `Xenova/all-MiniLM-L6-v2` once. If Cloud AI isn't configured or hits rate limits, Dr. GForm automatically falls back to the offline model.
