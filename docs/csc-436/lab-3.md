# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-3

## Overview

Lab 3 is where data is fetched live from the Google Sheets API.
It has a new component SearchUnitModal that uses fuzzy search to fetch a unit from a spreadsheet.
The unit object was also altered to fit all the necessary data that you would need to know.
Error handling was also taken care of as well as a spinner loading icon.

## System Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Browser: /csc-436/lab-3"]
        WS["CrusadeWorkspace"]
        SB["Sidebar"]
        SUM["SearchUnitModal<br/>Fuse.js fuzzy search"]
        UF["useFetch<br/>loading · error · retry"]
        AUM["AddUnitModal<br/>AddUnitForm"]
        CS["CrusadeSheet<br/>UnitRow · UnitDetails<br/>Wargear · PersonalNotes"]
        Hooks["useCustomUnits<br/>useDeletedUnits<br/>useUnitNotes"]
        LS[("localStorage<br/>crusade-*-lab3")]

        SB -->|"add · search · delete"| WS
        WS --> CS
        WS --> AUM
        WS --> SUM
        SUM --> UF
        WS --> Hooks
        CS --> Hooks
        Hooks <--> LS
    end

    subgraph Server["Next.js server"]
        Route["GET /api/csc-436/lab-3/[sheet]"]
        Cache["use cache<br/>cacheLife hours"]
        Reg["registry.ts<br/>find_sheet"]
        Defs["Sheet definitions<br/>units · wargear · abilities · leader<br/>composition · supply_limits<br/>keywords · detachment_abilities"]
        GSH["google-sheets.ts<br/>sheet_config · fetch_ranges<br/>select_by_datasheet · error_response"]
        Env[".env<br/>generalGoogleSheet<br/>sheetID_GoogleSheet"]

        Route --> Reg --> Defs
        Route --> Cache
        Cache --> GSH
        Env -.-> GSH
    end

    UF -->|"GET /units"| Route
    SUM -->|"7 parallel GETs<br/>?datasheet_id="| Route
    GSH -->|"values:batchGet"| GS[("Google Sheets API")]
```

### Data flow

```mermaid
sequenceDiagram
    actor U as User
    participant WS as CrusadeWorkspace
    participant SUM as SearchUnitModal
    participant API as /api/csc-436/lab-3/[sheet]
    participant GS as Google Sheets API
    participant LS as localStorage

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
