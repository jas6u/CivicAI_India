<<<<<<< HEAD
# 🇮🇳 CivicAI India

> **Your voice. Your locality. Your rights.**

CivicAI India is a civic issue reporting and resolution platform that bridges the gap between Indian citizens and municipal authorities. Built as a hackathon prototype, it enables citizens to report local infrastructure problems (potholes, broken streetlights, garbage overflow, etc.) using AI-powered image analysis, which automatically routes the complaint to the correct civic authority.

---

## 🚀 Features

### 👤 Citizen View
- **OTP Authentication** — Secure mobile-based login linked to Aadhaar (via MSG91), with a graceful demo-mode fallback (`OTP: 123456`).
- **AI-Powered Issue Reporting** — Upload a photo/video/audio of a civic problem; Gemini Vision API analyzes the image and automatically identifies the issue type, severity, scope, and the responsible authority (BBMP, BESCOM, BWSSB, PWD, etc.).
- **Neighborhood Feed** — Browse and upvote issues reported in your locality, filtered by status (Pending / Verified / Solved).
- **Interactive Map** — Leaflet-powered map showing geo-tagged issues in your area.
- **AI Insights Panel** — Summary cards showing weekly issue trends powered by AI.
- **Visibility Control** — Choose whether a report is shared with the community or kept personal/private.

### 🏛️ Authority Dashboard
- **Issue Management** — View all reported issues with live status counters (Pending / Verified / Solved).
- **Resolution Workflow** — Upload a resolution photo and mark issues as solved directly from the dashboard.
- **Filter & Sort** — Filter issues by status to prioritize action.

### 🌐 Multilingual Support
Full UI translation support for all **22 Scheduled Indian Languages** including:
- Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, and more.
- Language selector accessible from the login screen and navbar.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite |
| **Styling** | Tailwind CSS v3 |
| **Animations** | Framer Motion |
| **Maps** | Leaflet + React Leaflet |
| **Icons** | Lucide React |
| **Backend** | Node.js + Express |
| **AI / Vision** | Google Gemini 1.5 Flash (`@google/generative-ai`) |
| **OTP Service** | MSG91 (with demo-mode fallback) |
| **HTTP Client** | Axios |

---

## 📁 Project Structure

```
simplain/
├── server.js               # Express backend (OTP + Gemini Vision API)
├── src/
│   ├── App.jsx             # Root app — routing, state, layout
│   ├── components/
│   │   ├── LoginScreen.jsx       # OTP authentication + language selector
│   │   ├── Navbar.jsx            # Top navigation bar
│   │   ├── IssueCard.jsx         # Individual issue card (citizen feed)
│   │   ├── ReportModal.jsx       # 4-step report flow (upload → AI scan → review → done)
│   │   ├── MapPanel.jsx          # Interactive Leaflet map of issues
│   │   └── AuthorityDashboard.jsx # Authority issue management view
│   ├── data/
│   │   ├── mockData.js           # Sample issues + locality definitions
│   │   └── translations.js       # All 22 Indian language UI strings
│   └── utils/
│       └── gemini.js             # Gemini Vision API utility
├── .env                    # Environment variables (API keys)
└── vite.config.js          # Vite + dev proxy config
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+
- npm

### 1. Clone and Install

```bash
git clone https://github.com/your-username/simplain.git
cd simplain
npm install --legacy-peer-deps  # Required due to React 19 strict peer dependencies
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Google Gemini Vision API
VITE_GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# MSG91 OTP Service (optional — app works in demo mode without this)
MSG91_AUTH_KEY=your_msg91_authkey_here
MSG91_TEMPLATE_ID=your_template_id_here
```

> **Note:** If keys are not configured, the app runs in **demo mode** automatically:
> - OTP: use `123456`
> - AI Analysis: returns randomized mock civic issue results

### 3. Run the App

```bash
# Start both backend (port 3001) and frontend (port 5173) concurrently
npm start
```

Or run separately:

```bash
npm run server   # Express backend on :3001
npm run dev      # Vite frontend on :5173
```

---

## 🔌 API Endpoint

The Express server (`server.js`) exposes:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/otp/send` | Send OTP to a mobile number (MSG91 or demo) |
| `POST` | `/api/otp/verify` | Verify OTP entered by user |
| `POST` | `/api/analyze` | Analyze image with Gemini Vision API |
| `GET` | `/api/health` | Health check — shows live vs demo mode |

---

## 🤖 AI Analysis Flow

```
User uploads image
      ↓
Frontend extracts base64 data and calls Gemini API directly
      ↓
Gemini 1.5 Flash Vision model analyzes image with strict JSON schema
      ↓
Returns structured JSON:
  {
    issue: "Pothole Detected",
    authority: "BBMP",
    scope: "General Neighborhood",
    severity: "High",
    confidence: 94,
    description: "Large pothole on road surface..."
  }
      ↓
Issue auto-routed to responsible authority
```

---

## 🔐 Authentication Flow

```
User enters 10-digit mobile number
      ↓
POST /api/otp/send → MSG91 sends OTP (or demo: 123456)
      ↓
User enters OTP
      ↓
POST /api/otp/verify → validates, grants access
      ↓
Demo fallback: if server is offline, any 6-digit OTP works
```

---

## 🏙️ Supported Authorities

The AI automatically routes issues to the correct Indian civic authority:

| Authority | Responsibility |
|---|---|
| **BBMP** | Roads, potholes, garbage, general civic |
| **BESCOM** | Streetlights, electrical issues |
| **BWSSB** | Water supply, sewage, pipe leaks |
| **PWD** | Public Works (state roads, bridges) |
| **Traffic Police** | Traffic signals, road markings |
| **BSNL** | Telecom infrastructure |

---

## 🌍 Multilingual Coverage

The UI is fully translated into all 22 Scheduled Languages of the Indian Constitution:

`English` · `हिंदी` · `ಕನ್ನಡ` · `தமிழ்` · `తెలుగు` · `മലയാളം` · `मराठी` · `বাংলা` · `ગુજરાતી` · `ਪੰਜਾਬੀ` · `অসমীয়া` · `ଓଡ଼ିଆ` · `اردو` · `संस्कृतम्` · `Santali` · and more.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm start` | Run frontend + backend concurrently |
| `npm run dev` | Frontend only (Vite dev server) |
| `npm run server` | Backend only (Express API) |
| `npm run build` | Production build |
| `npm run lint` | ESLint check |
| `npm run preview` | Preview production build |

---

## 🏆 Built For

**CivicAI India Hackathon** — A prototype demonstrating how AI can modernize citizen-government interaction in Indian municipalities by making civic complaint reporting faster, smarter, and more inclusive.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)
