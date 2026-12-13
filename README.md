# Gullak — Pocket Money & Savings Tracker

**पैसे की समझ · अपनी बचत, अपनी उड़ान**  
*Thoda-thoda jodein, sapne poore karein.*

Gullak is a browser-based student pocket-money and savings tracker in Indian rupees (₹), built for the IAIB 2026 BUILD — Financial Literacy brief.

## Features

- **Overview:** Current balance, total received, total spent and saved balance.
- **Transactions:** Add, edit, delete, search and filter by category and date range.
- **Savings goal:** Target amount, target date, progress bar, and estimated daily/weekly savings plan.
- **Smart insights:** Category spending share, goal pace and inactivity reminder.
- **Visual spending chart:** Interactive period-filtered category donut chart.
- **Demo mode:** Fictional sample data for demonstrations.
- **Optional MP3 mood player:** Select an audio file from the device for local playback. The file is not uploaded.
- **Recurring pocket money:** Optional weekly or monthly repeat rule; due entries are generated when Gullak is opened.
- **Data & Privacy:** Export transactions as CSV, download/restore a JSON backup, and clear local app data with two confirmations.
- **Legal and trust centre:** In-dashboard Terms, Privacy, Cookie & Local Storage Policy, Disclaimer and About / Contact modals.
- **Consent notice:** First-visit notice explains local browser storage.

## Run locally

No build step, account or backend is required. Open `index.html` in a modern browser. For a local server, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Deploy with GitHub Pages

1. Upload all project files to the root of a **public** GitHub repository.
2. Open **Settings → Pages**.
3. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. Test the published URL in a private/incognito window and on a small phone screen.

## Privacy and data handling

- Transaction records, goal settings, recurring rules, preferences and consent acknowledgement are stored in browser `localStorage` on the current device/browser profile.
- Gullak does not request bank account details, card numbers, UPI IDs, passwords or bank login details. It has no account system, backend or cloud sync.
- An MP3 selected by the user is read as a local browser file for playback using a temporary object URL. It is not uploaded or saved into Gullak storage.
- Clearing browser site data can erase saved records. Export a JSON backup before clearing site data or changing devices.
- Google Fonts may be requested from Google's font servers. No transaction details are sent with font requests.
- Use fictional data for public demonstrations and judging.

## Tools and technologies

- AI assistant: OpenAI ChatGPT — planning, implementation assistance and documentation.
- HTML5, CSS3 and vanilla JavaScript (ES6+).
- Browser `localStorage` for local persistence.
- CSS `conic-gradient` for category chart; no chart framework.
- Google Fonts: DM Sans and Noto Serif Devanagari.
- Git and GitHub for version control and hosting.
- No app builder, frontend framework or backend server.

Update this disclosure if you use additional tools or libraries.

## Important limitations

- Data is local to one browser profile; it does not sync across devices.
- Recurring entries are created when the app is opened, not by a background scheduler. The first repeat date is one selected interval after the original transaction.
- Imported JSON replaces the current transaction/goal data after confirmation. Keep backups in a safe location.
- The daily/weekly savings estimate assumes the current positive net balance contributes toward the goal; it is an educational estimate, not financial advice.

## IAIB submission checklist

- [ ] Public GitHub repository contains all source files and this README.
- [ ] Live URL opens without login in a private/incognito window.
- [ ] Test add/edit/delete/undo, validation, filters, refresh persistence and chart.
- [ ] Test goal math, weekly/monthly recurrence, CSV export, JSON export/import and reset confirmations.
- [ ] Test MP3 selection/playback on a device with an audio file.
- [ ] Test keyboard navigation, Escape-to-close and phone layout.
- [ ] Record a 2–3 minute explanation video (maximum 3 minutes) and submit all three links before 19 December 2026, 11:59 PM IST.
- [ ] Keep the live app available until 27 December 2026.
