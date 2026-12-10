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
flowchart LR
    subgraph Browser["Browser"]
        Page["Next.js page<br/>/csc-436/lab-1"] -->|iframe| HTML["lab-1.html<br/>lab-1-style.css"]
        HTML --> Script["lab-1-script.js<br/>customArmy list"]
        Script <-->|"cachedUnits<br/>cachedArmyKey"| LS[("localStorage")]
        Script -->|"render unit cards"| DOM["Card container"]
    end

    subgraph Server["Next.js server"]
        Route["GET /api/csc-436/lab-1/units"]
        Env[".env<br/>generalGoogleSheet"]
    end

    User(["User"]) --> Page
    Script -->|"fetch on cache miss"| Route
    Env -.->|"API key"| Route
    Route -->|"Datasheets_models!A1:M"| GS[("Google Sheets API")]
    DOM -.->|"View on Wahapedia link"| Waha["wahapedia.ru"]
```

### Data flow

```mermaid
sequenceDiagram
    participant S as lab-1-script.js
    participant LS as localStorage
    participant API as /api/csc-436/lab-1/units
    participant GS as Google Sheets API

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
    S->>S: displayArmy renders one card per unit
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
