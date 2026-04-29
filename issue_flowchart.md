# Issue Lifecycle Flowchart

This flowchart specifically maps out the lifecycle of a **Civic Issue** within the platform—starting from when a user takes a photo, to the AI analysis, community voting, and final resolution.

```mermaid
flowchart TD
    %% User Actions
    Start([User Reports Issue])
    TakePic[Uploads Photo of Issue]
    ReviewForm[Reviews & Edits Pre-filled Form]
    Submit[Submits Issue to Platform]

    %% Backend/AI Actions
    Analyze{Google Gemini Vision AI}
    ExtractInfo[Extracts: Title, Authority, Severity, Description]
    SaveDB[(Save to MySQL Database)]
    
    %% Community Actions
    Feed[Displayed on Feed & Map]
    VoteUp[Community Upvotes]
    VoteDown[Community Downvotes]
    
    %% Resolution
    Solve[Issue Marked as Solved]
    UploadAfter[Upload 'After' Photo]
    Resolved([Issue Resolved])

    %% The Flow
    Start --> TakePic
    TakePic -->|Base64 Image| Analyze
    
    Analyze -->|Success (Confidence > 70%)| ExtractInfo
    Analyze -->|Mock/Demo Fallback| ExtractInfo
    
    ExtractInfo -->|Auto-fills| ReviewForm
    ReviewForm --> Submit
    
    Submit -->|POST /api/issues| SaveDB
    SaveDB --> Feed
    
    Feed -->|PUT /api/issues/:id/upvote| VoteUp
    Feed -->|PUT /api/issues/:id/downvote| VoteDown
    
    VoteUp --> Feed
    VoteDown --> Feed
    
    Feed -->|Authority Action / Fix| Solve
    Solve -->|PUT /api/issues/:id/solve| UploadAfter
    UploadAfter --> SaveDB
    SaveDB --> Resolved
    
    %% Styling
    classDef ai fill:#e1bee7,stroke:#8e24aa,stroke-width:2px;
    classDef db fill:#bbdefb,stroke:#1e88e5,stroke-width:2px;
    classDef endNode fill:#c8e6c9,stroke:#43a047,stroke-width:2px;
    
    class Analyze ai;
    class SaveDB db;
    class Resolved endNode;
```

### Flow Breakdown:
1. **Reporting (AI Assist)**: The user uploads a picture. The frontend hits `/api/analyze`. Gemini AI returns the issue type, which municipal authority is responsible (e.g. BWSSB, BESCOM), and severity.
2. **Database Entry**: After reviewing, the form hits `/api/issues` where it's stored in MySQL with initial states (`status='Open'`, `upvotes=1`).
3. **Community Voting**: Other users interact with the feed and map, hitting `/api/issues/:id/upvote` or `downvote` to prioritize it.
4. **Resolution**: Once the civic authority fixes the issue, an "After" image is uploaded via `/api/issues/:id/solve`, and the status in the database changes to "Solved".
