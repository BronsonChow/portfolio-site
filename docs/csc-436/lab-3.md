# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-3

## Overview

Lab 3 is where data is fetched live from the Google Sheets API.
It has a new component SearchUnitModal that uses fuzzy search to fetch a unit from a spreadsheet.
The unit object was also altered to fit all the necessary data that you would need to know.
Error handling was also taken care of as well as a spinner loading icon.

## System Architecture Diagram

(Last Edit: v0.5.6.3)

![Lab 3 system architecture diagram](../../portfolio-app/public/csc-436/diagrams/lab-3-architecture.png)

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

(Last Edit: v0.5.6.3)

![Lab 3 data flow diagram](../../portfolio-app/public/csc-436/diagrams/lab-3-data-flow.png)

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
