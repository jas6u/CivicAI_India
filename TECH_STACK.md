# CivicAI India - Tech Stack

## Overview
CivicAI India is a civic issue reporting and management platform that leverages AI to automatically categorize and route citizen complaints to the appropriate government authorities.

---

## Frontend Stack

### Core Framework & Build Tools
- **React** 19 - JavaScript UI library
- **Vite** 8.0.10 - Next-generation frontend build tool
- **JavaScript (ES6+)** - Primary language

### Styling & UI Components
- **Tailwind CSS** - Utility-first CSS framework for responsive design
- **Framer Motion** - Animation library for smooth transitions
- **Lucide React** - Icon library with 300+ customizable icons

### Maps & Geolocation
- **React Leaflet** - React wrapper for Leaflet.js
- **Leaflet** - Open-source JavaScript mapping library
- **Geolocation API** - Browser's native location services
- **Nominatim** - Reverse geocoding via OpenStreetMap

### State Management & HTTP
- **Axios** - Promise-based HTTP client for API requests
- **React Hooks** - useState, useEffect for state management

### Internationalization (i18n)
- **Custom Translation System** - Two-layer approach:
  - `TRANSLATIONS` - App-level copy
  - `UI_TRANSLATIONS` - Dashboard shell labels
  - Support for 10 Indian languages

---

## Backend Stack

### Runtime & Server
- **Node.js** - JavaScript runtime
- **Express.js** - Minimalist web framework

### Database
- **MySQL** 2/promise - Relational database with async support
- **Database Schema**:
  - `issues` table - Civic issue reports
  - `profiles` table - User profiles
  - `logs` table - Activity logging

### APIs & Services
- **Google Generative AI (Gemini)** - Vision-based image analysis
- **MSG91 API** - SMS-based OTP delivery
- **Custom REST API** - Internal endpoints:
  - `/api/issues` - Issue management
  - `/api/otp/*` - OTP authentication
  - `/api/analyze` - AI image analysis
  - `/api/location/reverse` - Reverse geocoding

### Authentication
- **OTP-based Authentication** - SMS verification via MSG91
- **Demo Mode** - Pre-configured OTP: 123456

---

## Supported Languages (10 Total)

### Major Indian Languages
1. **English (en)** - English
2. **हिन्दी (hi)** - Hindi
3. **ಕನ್ನಡ (kn)** - Kannada
4. **മലയാളം (ml)** - Malayalam
5. **मराठी (mr)** - Marathi
6. **ਪੰਜਾਬੀ (pa)** - Punjabi
7. **தமிழ் (ta)** - Tamil
8. **తెలుగు (te)** - Telugu
9. **বাঙ্গালি (bn)** - Bengali
10. **ગુજરાતી (gu)** - Gujarati

---

## Project Structure

```
CivicAI_India/
├── src/
│   ├── components/           # React components
│   │   ├── App.jsx          # Root component
│   │   ├── Navbar.jsx       # Top navigation
│   │   ├── LoginScreen.jsx  # Authentication
│   │   ├── OnboardingScreen.jsx
│   │   ├── IssueCard.jsx    # Feed item
│   │   ├── MapPanel.jsx     # Leaflet map
│   │   ├── AuthorityDashboard.jsx
│   │   ├── ReportModal.jsx  # Issue submission
│   │   ├── ProfileModal.jsx # User profile
│   │   └── UserProfileSetup.jsx
│   ├── data/
│   │   ├── mockData.js      # Sample issues
│   │   └── translations.js  # Multi-language copy
│   ├── utils/
│   │   ├── gemini.js        # AI image analysis
│   │   └── location.js      # Geolocation utilities
│   ├── assets/              # Images, icons
│   ├── App.css              # Global styles
│   ├── index.css            # Root styles
│   └── main.jsx             # Entry point
├── public/                  # Static assets
├── server.js                # Express backend
├── db.js                    # Database config
├── package.json             # Dependencies
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind config
├── postcss.config.js        # PostCSS config
├── eslint.config.js         # ESLint rules
└── index.html               # HTML template
```

---

## Key Features

### Frontend Features
- ✅ Multi-language UI (10 languages)
- ✅ Responsive design (mobile-first)
- ✅ Dark mode support
- ✅ Real-time map visualization
- ✅ Photo/Video/Audio upload
- ✅ Issue feed with filtering
- ✅ Before/After image comparison
- ✅ User profile management
- ✅ Locality-based issue tracking

### Backend Features
- ✅ OTP-based authentication
- ✅ AI-powered issue categorization
- ✅ Automatic authority routing
- ✅ Reverse geocoding
- ✅ Multi-tenant support
- ✅ Issue lifecycle management (Pending → Verified → Solved)

### AI & ML
- **Gemini Vision API** - Image analysis & categorization
- **Confidence scoring** - AI confidence in issue classification
- **Automatic routing** - Determines appropriate authority

---

## Development & Build

### Development Server
```bash
npm run dev        # Start Vite dev server (port 5173)
node server.js     # Start Express backend (port 3005)
```

### Production Build
```bash
npm run build      # Build for production
```

### Linting & Formatting
- **ESLint** - Code quality linting
- **Tailwind CSS** - Built-in format validation

---

## Environment & Deployment

### Local Development
- **Node.js** v25.9.0+
- **npm** (Node Package Manager)
- **MySQL** database

### Production
- **Frontend**: Served via `dist/` directory (Vite build output)
- **Backend**: Node.js Express server
- **Database**: MySQL persistent storage

### Port Configuration
- **Frontend**: localhost:5173 (dev) / 5173-5177 (dev proxy range)
- **Backend**: localhost:3005 (Express API)
- **Database**: Standard MySQL port (3306)

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/otp/send` | Send OTP for login |
| POST | `/api/otp/verify` | Verify OTP |

### Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/issues` | Fetch all issues |
| POST | `/api/issues` | Create new issue |
| PUT | `/api/issues/:id` | Update issue |

### AI Analysis
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze issue image with AI |

### Location Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/location/reverse` | Reverse geocode coordinates |

---

## External Services & APIs

### Google Cloud
- **Google Generative AI (Gemini Vision)** - Image analysis & OCR
- **Google Maps** - Map styling (optional)

### Communication
- **MSG91 API** - SMS/OTP gateway
- **OpenStreetMap** - Map tiles & geocoding

### Infrastructure
- **Leaflet CDN** - Map library
- **Nominatim API** - Reverse geocoding

---

## Performance & Optimization

### Frontend
- Code splitting via Vite
- Lazy loading for images
- Optimized bundle size (663KB minified JS, 56KB CSS)
- Gzip compression (199KB JS, 14KB CSS)

### Backend
- Database connection pooling
- Async/await for non-blocking operations
- Caching for frequently accessed data

---

## Security Considerations

- ✅ OTP-based authentication (no passwords stored)
- ✅ HTTPS recommended for production
- ✅ API rate limiting (recommended)
- ✅ Input validation on both client & server
- ✅ CORS configuration for API security
- ✅ SQL injection prevention via parameterized queries

---

## Testing & Quality

- **ESLint** - Code quality
- **Tailwind CSS** - CSS validation
- **Development Mode** - Hot module replacement (HMR)
- **Build Validation** - Vite production build checking

---

## Future Enhancements

- [ ] GraphQL API layer
- [ ] PWA (Progressive Web App)
- [ ] Offline support with Service Workers
- [ ] Advanced analytics dashboard
- [ ] Real-time notifications (WebSocket)
- [ ] Machine learning model improvements
- [ ] Mobile app (React Native)
- [ ] Admin panel for authorities

---

## Dependencies Summary

**Production:**
- react, react-dom
- vite, tailwindcss, postcss
- framer-motion, lucide-react
- react-leaflet, leaflet, axios
- mysql2, express
- @google/generative-ai

**Development:**
- @vitejs/plugin-react
- eslint, tailwindcss
- autoprefixer

---

## License & Credits

**Project**: CivicAI India  
**Repository**: prajwalsk28/CivicAI_India  
**Branch**: master  

---

*Last Updated: April 2026*
