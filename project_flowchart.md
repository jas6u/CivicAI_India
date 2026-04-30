# CivicAI India Project Architecture & Flowchart

This flowchart matches the current app flow across the React frontend, Express backend, MySQL database, and the external services used for OTP and AI analysis.

```mermaid
flowchart TD
    User([Citizen / Authority User])

    subgraph Frontend[React Frontend (Vite)]
        Login[LoginScreen]
        Onboarding[OnboardingScreen]
        ProfileSetup[UserProfileSetup]
        Citizen[Citizen App Shell]
        Report[ReportModal]
        Feed[Issue Feed]
        Map[MapPanel]
        Profile[ProfileModal]
        Authority[AuthorityDashboard]
    end

    subgraph Backend[Express API]
        OTPSend["POST /api/otp/send"]
        OTPVerify["POST /api/otp/verify"]
        Analyze["POST /api/analyze"]
        Issues["GET /api/issues\nPOST /api/issues"]
        IssueActions["PUT /api/issues/:id/upvote\nPUT /api/issues/:id/downvote\nPUT /api/issues/:id/solve"]
        Profiles["GET /api/profiles/:username\nPOST /api/profiles"]
    end

    subgraph External[External Services]
        MSG91[MSG91 OTP Service]
        Gemini[Google Gemini Vision]
    end

    subgraph Database[MySQL]
        DB[(civicai_db)]
    end

    User --> Login
    Login -->|request OTP| OTPSend
    OTPSend --> MSG91
    MSG91 -.->|demo fallback: 123456| Login
    Login -->|verify OTP| OTPVerify
    OTPVerify --> MSG91

    Login --> Onboarding --> ProfileSetup --> Citizen
    ProfileSetup -->|save profile metadata| Profiles
    Profiles <-->|read/write| DB

    Citizen --> Report
    Citizen --> Feed
    Citizen --> Map
    Citizen --> Profile
    User --> Authority

    Report -->|analyze image/base64| Analyze
    Analyze --> Gemini
    Analyze -.->|mock fallback when no API key| Report

    Report -->|submit issue| Issues
    Feed -->|load issues| Issues
    Feed -->|vote / resolve| IssueActions
    Authority -->|filter and mark solved| IssueActions

    Issues <-->|read/write issue rows| DB
    IssueActions <-->|update issue rows| DB
```

### Flow Breakdown:
1. **Login and OTP**: Citizens and authorities start at the login screen. Citizens use `/api/otp/send` and `/api/otp/verify`; the server falls back to demo OTP `123456` when MSG91 keys are missing.
2. **Profile Setup**: After login, citizens pass through onboarding and profile setup. Profile data is kept in local storage and can also be persisted through `/api/profiles`.
3. **Issue Reporting**: The report modal calls `/api/analyze`, which uses Gemini Vision or the mock fallback to prefill issue details before submitting to `/api/issues`.
4. **Issue Management**: The feed and authority dashboard read from `/api/issues`, apply upvotes/downvotes, and mark issues solved through `/api/issues/:id/solve`.
5. **Persistence**: MySQL stores issues and profiles; the backend exposes the same data to the frontend through the API routes above.
