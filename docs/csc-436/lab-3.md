# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-3

## Overview

Lab 3 is where data is fetched live from the Google Sheets API.
It has a new component SearchUnitModal that uses fuzzy search to fetch a unit from a spreadsheet.
The unit object was also altered to fit all the necessary data that you would need to know.
Error handling was also taken care of as well as a spinner loading icon.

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
        Page["Lab3Page<br/>/csc-436/lab-3"]:::ui
        BG["PageBackground"]:::ui
        WS["CrusadeWorkspace"]:::ui
        SB["Sidebar<br/>SidebarTabContent"]:::ui
        CS["CrusadeSheet<br/>UnitRow · UnitDetails<br/>Wargear · PersonalNotes"]:::ui
        AUM["AddUnitModal<br/>AddUnitForm"]:::ui
        SUM["SearchUnitModal<br/>Fuse.js fuzzy search"]:::ui

        subgraph Hooks["Custom hooks"]
            UCU("useCustomUnits"):::logic
            UDU("useDeletedUnits"):::logic
            UUN("useUnitNotes"):::logic
            UF("useFetch<br/>loading · error · retry"):::logic
        end

        LS[("localStorage<br/>crusade-custom-units-lab3<br/>crusade-deleted-unit-ids-lab3<br/>crusade-notes-lab3:{unit id}")]:::store
    end

    subgraph Server["Next.js server"]
        Route["GET /api/csc-436/lab-3/[sheet]"]:::server
        Reg("registry.ts<br/>find_sheet"):::logic
        Defs("Sheet definitions<br/>units · wargear · abilities · leader<br/>composition · supply_limits<br/>keywords · detachment_abilities"):::logic
        Cache[("use cache<br/>cacheLife hours")]:::store
        GSH("google-sheets.ts<br/>fetch_ranges · error_response"):::logic
        Env[".env<br/>generalGoogleSheet<br/>sheetID_GoogleSheet"]:::config
    end

    subgraph External["External services"]
        GS{{"Google Sheets API"}}:::external
    end

    User --> Page
    Page --> BG
    Page -->|"sample_units"| WS
    WS --> SB
    SB -.->|"add · search · delete"| WS
    WS --> CS
    WS --> AUM
    WS --> SUM
    WS --> UCU
    WS --> UDU
    CS --> UUN
    SUM --> UF
    UCU <--> LS
    UDU <--> LS
    UUN <--> LS
    UF -->|"GET /units"| Route
    SUM -->|"7 parallel GETs<br/>?datasheet_id="| Route
    Route --> Reg
    Reg --> Defs
    Route --> Cache
    Cache -->|"on miss"| GSH
    Env -.->|"API key · sheet ID"| GSH
    GSH -->|"values:batchGet"| GS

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
        participant WS as CrusadeWorkspace
        participant SUM as SearchUnitModal
        participant LS as localStorage
    end
    box rgba(148,163,184,0.12) Next.js server
        participant API as GET /api/csc-436/lab-3/[sheet]
    end
    box rgba(148,163,184,0.12) External services
        participant GS as Google Sheets API
    end

    U->>WS: Sidebar, Add by search
    WS->>SUM: open
    SUM->>API: GET /units via useFetch
    alt Cached on server, within the hour
        API-->>SUM: SheetUnit list
    else Not cached
        API->>GS: batchGet units ranges
        GS-->>API: Rows
        API->>API: parse into SheetUnit list and cache
        API-->>SUM: SheetUnit list
    end
    SUM->>SUM: Build Fuse index
    U->>SUM: Type a name
    SUM-->>U: Up to 25 fuzzy matches
    U->>SUM: Pick a unit and submit
    par Promise.all
        SUM->>API: wargear, abilities, leader, composition
        SUM->>API: supply_limits, keywords, detachment_abilities
    end
    API-->>SUM: Details for that datasheet_id
    alt All requests succeed
        SUM->>WS: on_submit with unit and details
        WS->>WS: sheet_unit_to_unit
        WS->>LS: add_unit to crusade-custom-units-lab3
        WS-->>U: New unit appears in the sheet
    else Any request fails
        SUM-->>U: Error message with a Retry button
    end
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
  5. The sheetID_GoogleSheet is the value between /d/ and /edit/ in the URL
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

5. Open http://localhost:3000/csc-436/lab-3

> Restart `npm run dev` if any changes are made to the .env file.

</details>

## Things to Note

Personal notes written within each unit at the bottom of their details are stored within LocalStorage. There is no need to look for a database to set up.
