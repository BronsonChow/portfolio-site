# Warhammer 40k Crusade Sheet

## Overview

Lab 5 is where it evolves into an actual full-stack program;
A Warhammer 40k Crusade sheet for building a list of units and keeping personal notes on each one.
You can use it without an account since your list saves in the browser.
Logging in saves the list and personal notes to your account.

| | Live URL | Folder | Built with |
| :--- | :--- | :--- | :--- |
| Site | [bchow.vercel.app/csc-436/lab-5](https://bchow.vercel.app/csc-436/lab-5) | [portfolio-app](../../portfolio-app) | NextJS, React, Supabase |
| API | [crusheet-api.vercel.app](https://crusheet-api.vercel.app) ([health check](https://crusheet-api.vercel.app/api/health)) | [crusheet-api](../../crusheet-api) | Express, Supabase |

### Who can read and change the data
| Data | Read | Change |
| :--- | :--- | :--- |
| Saved sheet, profile icon and shrimp scrapbook (`user_data`) | **Private**, only the owner | Only the owner |
| Units in the API (`units`) | **Public**, anyone | Only the owner |
| Datasheets (`sheet_*`) | **Public**, anyone | Nobody, copied from a Google Sheet by a script |

### How it is enforced; Row Level Security
1. The user logs in with their email and password, or with Google, through Supabase Auth, and the site sends their token to the API as `Authorization: Bearer <token>`.
2. [require-auth.js](../../crusheet-api/middleware/require-auth.js) asks Supabase whose token it is. A missing or invalid token gets a `401`. The owner of a row always comes from the token, never from the request body.
3. The API then queries Supabase as that user, with the publishable key and their token (`supabaseAs` in [supabase.ts](../../crusheet-api/data/supabase.ts)), so the database's own policies decide. The same policies apply to anyone who skips the API and calls Supabase directly.

The policies are in [schema.sql](../../crusheet-api/db/schema.sql) for `units` and in [supabase/migrations](../../portfolio-app/supabase/migrations) for `user_data`.

## System Architecture Diagram

(Last Edit: v0.5.30.4)

![Lab 5 system architecture diagram](../../portfolio-app/public/csc-436/diagrams/lab-5-architecture.png)

**Legend**

| Shape | Meaning |
|---|---|
| ⬜ Grey rounded pill | User |
| 🟦 Blue box | UI: pages and React components |
| 🟪 Purple rounded box | Logic: scripts, hooks and server helpers |
| 🟩 Green box | API route (Next.js or Express) |
| 🟨 Amber cylinder | Storage or database table |
| ⬡ Grey dashed hexagon | External service |
| ⬚ White box, dotted border | Config: `.env` variables |

- Solid arrows are calls or data flow
- Dotted arrows are events, links or config

### Data flow

Logging in, then saving a change to the account.

(Last Edit: v0.5.17.4)

![Lab 5 data flow diagram](../../portfolio-app/public/csc-436/diagrams/lab-5-data-flow.png)

## Running it locally
<details>
<summary>Setup</summary>

> Needs Node.js 22.9 or newer and a Supabase project. Run each end in its own terminal.

**API**, at `http://localhost:4000` :
```sh
cd crusheet-api
npm install
# create .env.local with the API variables below
npm run dev
```

**Site**, at `http://localhost:3000` :
```sh
cd portfolio-app
npm install
# create .env.local with the site variables below
npm run dev
```

Set `NEXT_PUBLIC_CRUSHEET_API_URL` to `http://localhost:4000` to use the local API, then open `http://localhost:3000/csc-436/lab-5`.

For a new Supabase project :
1. Run `schema.sql`, `limits.sql` and `sheets-schema.sql` from [crusheet-api/db](../../crusheet-api/db) in the SQL Editor, then the files in [supabase/migrations](../../portfolio-app/supabase/migrations) in order.
2. Keep the Email provider on, turn on the Google provider, and add `http://localhost:3000/auth/callback` to the allowed redirect URLs.
3. Run `npm run sync:sheets` in `crusheet-api` to fill the datasheet tables.

### Environment variables
Values go in `.env.local` locally and in each project's settings on Vercel. They are never committed.

**API** (`crusheet-api`)
| Name | Purpose | Type |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Supabase project address | Config |
| `SUPABASE_PUBLISHABLE_KEY` | Queries Supabase as the logged-in user | Config |
| `SUPABASE_SECRET_KEY` | Checks tokens, reads public data, counts rate limits | Secret |
| `CORS_ORIGINS` | Sites allowed to call the API from a browser, separated by commas | Config |
| `GOOGLE_SHEET_ID` | Only for `npm run sync:sheets` | Config |
| `GOOGLE_SHEETS_API_KEY` | Only for `npm run sync:sheets` | Secret |
| `PORT` | Optional, local only | Config |

**Site** (`portfolio-app`)
| Name | Purpose | Type |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CRUSHEET_API_URL` | API address | Config |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address | Config |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase login in the browser | Config |
| `sheetID_GoogleSheet` | Google Sheet used by Lab 3 | Config |
| `generalGoogleSheet` | Google Sheets API key used by Labs 1 and 3 | Secret |

</details>
