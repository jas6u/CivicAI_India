# CivicAI India Project Architecture & Flowchart

Here is the flowchart mapping out how your project connects the React frontend, the Express backend, the local MySQL database, and the external APIs (MSG91 and Google Gemini).

```mermaid
flowchart TD
    %% User Actions
    User([User / Citizen])
    
    %% Frontend Components
    subgraph Frontend [React Frontend Vite - Port 5173]
        UI[Web UI / Map Interface]
        Auth[OTP Authentication]
        Report[Issue Reporting Form]
        Feed[Issue Feed & Map View]
    end

    %% Backend Server
    subgraph Backend [Express.js Backend - Port 3001]
        API_OTP["/api/otp/*"]
        API_AI["/api/analyze"]
        API_DB["/api/issues/*"]
    end

    %% External Services
    subgraph External [External APIs]
        MSG91[MSG91 OTP Service]
        Gemini[Google Gemini Vision AI]
    end

    %% Database
    subgraph Database [Local Database]
        MySQL[(MySQL: civicai_db)]
    end

    %% Connections
    User -->|Interacts with| UI
    UI -->|1. Login/Verify| Auth
    UI -->|2. Report Issue| Report
    UI -->|3. View/Vote Issues| Feed

    %% Auth Flow
    Auth -->|Request/Verify OTP| API_OTP
    API_OTP <-->|SMS API| MSG91

    %% AI Flow
    Report -->|Upload Image Base64| API_AI
    API_AI <-->|Vision Analysis| Gemini
    API_AI -.->|Auto-fills Issue Details| Report
    
    %% Database Flow
    Report -->|Submit Issue Data| API_DB
    Feed -->|Fetch / Upvote / Solve| API_DB

    API_DB <-->|Read/Write| MySQL
```

### Flow Breakdown:
1. **User Authentication**: The user enters their phone number on the frontend. The backend calls the **MSG91** API to send and verify an OTP.
2. **AI Image Analysis**: When a user uploads a photo of a civic issue (like a pothole), the image is sent to the backend, which forwards it to **Google Gemini AI**. Gemini analyzes the image, identifies the issue, assigns the responsible authority (e.g. BBMP), and returns the auto-filled data to the frontend form.
3. **Database Storage**: Once the user submits the form or views the feed, the backend interacts directly with your local **MySQL** database (`civicai_db`) to save or retrieve the issues.
