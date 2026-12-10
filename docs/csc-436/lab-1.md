# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-1

## Overview

This project was created because whenever I play tabletop 40k, I have many tabs open of all of the units in my army.
Unfortunately I do not have all of their stats 100% loaded into my head.
At first, I created a large spreadsheet in Google Sheets that held all of my unit data.
But as I built it, I found more limitations and constraints.
I figured that a website that I can edit to my exact preferences is what I needed, so this project idea was born.

## System Architecture Diagram

```mermaid
---
config:
  theme: base
  themeCSS: "background-color: #ffffff;"
  themeVariables:
    fontFamily: "Noto Sans, Segoe UI, Arial, sans-serif"
    background: "#ffffff"
    primaryColor: "#e0f2fe"
    primaryBorderColor: "#0284c7"
    primaryTextColor: "#0c4a6e"
    lineColor: "#64748b"
    edgeLabelBackground: "#ffffff"
    clusterBkg: "#f8fafc"
    clusterBorder: "#94a3b8"
    titleColor: "#334155"
    actorBkg: "#e0f2fe"
    actorBorder: "#0284c7"
    actorTextColor: "#0c4a6e"
    actorLineColor: "#94a3b8"
    signalColor: "#64748b"
    signalTextColor: "#64748b"
    labelBoxBkgColor: "#fef3c7"
    labelBoxBorderColor: "#d97706"
    labelTextColor: "#78350f"
    loopTextColor: "#64748b"
    noteBkgColor: "#fef3c7"
    noteBorderColor: "#d97706"
    sequenceNumberColor: "#ffffff"
  flowchart:
    curve: basis
    nodeSpacing: 40
    rankSpacing: 50
    wrappingWidth: 320
  sequence:
    mirrorActors: false
---
flowchart TD
    User(["User"]):::user

    subgraph Browser["Browser"]
        Page["Next.js page<br/>/csc-436/lab-1"]:::ui
        HTML["lab-1.html<br/>lab-1-style.css"]:::ui
        Script("lab-1-script.js<br/>customArmy list"):::logic
        DOM["Unit cards"]:::ui
        LS[("localStorage<br/>cachedUnits · cachedArmyKey")]:::store
    end

    subgraph Server["Next.js server"]
        Route["GET /api/csc-436/lab-1/units"]:::server
        Env[".env<br/>generalGoogleSheet"]:::config
    end

    subgraph External["External services"]
        GS{{"Google Sheets API"}}:::external
        Waha{{"wahapedia.ru"}}:::external
    end

    User --> Page
    Page -->|"iframe"| HTML
    HTML --> Script
    Script <-->|"read · write cache"| LS
    Script -->|"render"| DOM
    Script -->|"fetch on cache miss"| Route
    Env -.->|"API key"| Route
    Route -->|"Datasheets_models!A1:M"| GS
    DOM -.->|"View on Wahapedia"| Waha

    classDef user fill:#f1f5f9,stroke:#475569,color:#0f172a
    classDef ui fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef logic fill:#ede9fe,stroke:#7c3aed,color:#3b0764
    classDef server fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef store fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef external fill:#f1f5f9,stroke:#64748b,color:#334155,stroke-dasharray:4 3
    classDef config fill:#ffffff,stroke:#94a3b8,color:#334155,stroke-dasharray:2 2
```

**Legend**

| Shape | Meaning |
|---|---|
| ⬜ Grey rounded pill | User |
| 🟦 Blue box | UI: pages and React components |
| 🟪 Purple rounded box | Logic: scripts, hooks and server helpers |
| 🟩 Green box | Next.js API route |
| 🟨 Amber cylinder | Storage or cache |
| ⬡ Grey dashed hexagon | External service |
| ⬚ White box, dotted border | Config: `.env` variables |

- Solid arrows are calls or data flow
- Dotted arrows are events, links or config

### Data flow

```mermaid
---
config:
  theme: base
  themeCSS: "background-color: #ffffff;"
  themeVariables:
    fontFamily: "Noto Sans, Segoe UI, Arial, sans-serif"
    background: "#ffffff"
    primaryColor: "#e0f2fe"
    primaryBorderColor: "#0284c7"
    primaryTextColor: "#0c4a6e"
    lineColor: "#64748b"
    edgeLabelBackground: "#ffffff"
    clusterBkg: "#f8fafc"
    clusterBorder: "#94a3b8"
    titleColor: "#334155"
    actorBkg: "#e0f2fe"
    actorBorder: "#0284c7"
    actorTextColor: "#0c4a6e"
    actorLineColor: "#94a3b8"
    signalColor: "#64748b"
    signalTextColor: "#64748b"
    labelBoxBkgColor: "#fef3c7"
    labelBoxBorderColor: "#d97706"
    labelTextColor: "#78350f"
    loopTextColor: "#64748b"
    noteBkgColor: "#fef3c7"
    noteBorderColor: "#d97706"
    sequenceNumberColor: "#ffffff"
  flowchart:
    curve: basis
    nodeSpacing: 40
    rankSpacing: 50
    wrappingWidth: 320
  sequence:
    mirrorActors: false
---
sequenceDiagram
    autonumber
    actor U as User
    box rgba(148,163,184,0.12) Browser
        participant S as lab-1-script.js
        participant LS as localStorage
    end
    box rgba(148,163,184,0.12) Next.js server
        participant API as GET /api/csc-436/lab-1/units
    end
    box rgba(148,163,184,0.12) External services
        participant GS as Google Sheets API
    end

    U->>S: Open /csc-436/lab-1
    S->>LS: Read cachedUnits and cachedArmyKey
    alt Cache valid, army key matches customArmy
        LS-->>S: Cached unit rows
    else Cache missing or out of date
        S->>API: GET
        API->>GS: values.get with API key
        GS-->>API: All datasheet rows
        API-->>S: JSON rows
        S->>S: Keep rows whose id is in customArmy
        S->>LS: Save cachedUnits and cachedArmyKey
    end
    S-->>U: displayArmy renders one card per unit
```

## Running locally

<details>
<summary>Minimum Dependencies/installs Required</summary>

> If you already have these installed or set up, you can skip this step.

- **[Git](https://git-scm.com/downloads)** : to clone the repository
- **[Node.js](https://nodejs.org/) 20.9 or newer** : npm comes with it
  - Check your version with `node -v`
- **A Google Sheets API key** : This lab loads unit data from Google Sheets using [Wahapedia's provided xlsx files](https://wahapedia.ru/wh40k10ed/the-rules/data-export/)
  1. Create a project in the [Google Cloud Console](https://console.cloud.google.com/)
  2. Enable the **Google Sheets API** for that project
  3. Go to **APIs & Services -> Credentials -> Create credentials -> API key**
  4. Create a new Google Sheets
  5. The SPREADSHEET_ID is the value between /d/ and /edit/ in the URL
  6. The RANGE syntax will be "SHEET_NAME!RANGE". [More Info](https://support.google.com/docs/answer/75943?hl=en&co=GENIE.Platform%3DDesktop)

</details>

<details>
<summary>Setup</summary>

1. Clone the repository and move into the app folder

   ```bash
   git clone https://github.com/BronsonChow/portfolio-site.git
   cd portfolio-site/portfolio-app
   ```

2. Install the project's packages

   ```bash
   npm install
   ```

3. Create a file named `.env` in `portfolio-app/` and add your API key; see dropdown above for Google Sheets API key

   ```
   generalGoogleSheet=YOUR_API_KEY
   ```

4. Start the development server

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000/csc-436/lab-1

> Restart `npm run dev` if any changes are made to the .env file.

</details>
