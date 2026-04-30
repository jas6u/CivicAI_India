# Issue Lifecycle Flowchart

This flowchart traces the current report flow from upload, AI analysis, review, submission, feed moderation, and resolution.

```mermaid
flowchart TD
    Start([User opens ReportModal])
    Upload[Uploads photo, video, or audio]
    Skip[Skips upload and enters a manual description]
    Analyze{"POST /api/analyze"}
    Gemini[Google Gemini Vision or mock fallback]
    Review[Reviews AI result and edits title / visibility]
    Submit[Submits report]
    SaveDB[(POST /api/issues -> MySQL)]
    Feed[Issue appears in feed and map]
    Upvote[Community upvotes]
    Downvote[Community downvotes]
    Dashboard[AuthorityDashboard]
    Resolve[Uploads resolution photo]
    MarkSolved[PUT /api/issues/:id/solve]
    Resolved([Issue marked Solved])

    Start --> Upload --> Analyze
    Start --> Skip --> Analyze
    Analyze --> Gemini --> Review --> Submit
    Submit --> SaveDB --> Feed
    Feed --> Upvote --> Feed
    Feed --> Downvote --> Feed
    Feed --> Dashboard --> Resolve --> MarkSolved --> Resolved

    %% Styling
    classDef ai fill:#e1bee7,stroke:#8e24aa,stroke-width:2px;
    classDef db fill:#bbdefb,stroke:#1e88e5,stroke-width:2px;
    classDef endNode fill:#c8e6c9,stroke:#43a047,stroke-width:2px;

    class Analyze ai;
    class Gemini ai;
    class SaveDB db;
    class Resolved endNode;
```

### Flow Breakdown:
1. **Capture or skip**: Users can upload evidence or skip straight to a manual report.
2. **AI assist**: The frontend sends the image data to `/api/analyze`; Gemini returns issue type, authority, scope, severity, and confidence, or the server uses a demo fallback when no key is configured.
3. **Submit**: The reviewed report is stored via `/api/issues` with the initial pending state and media payload.
4. **Community and authority actions**: Citizens vote from the feed, and authorities use the dashboard to upload a resolution photo and mark the issue solved.
5. **Completion**: The issue record is updated with the solved status and after-image data.
