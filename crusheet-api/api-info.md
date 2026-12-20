# Crusheet API

---

## Endpoints

Link : [crusheet-api.vercel.app](https://crusheet-api.vercel.app)

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | / | API name and other endpoints |
| `GET` | /api/health | Status check |
| `GET` | /api/units | Lists all units |
| `GET` | /api/units/{id} | Gets specific unit by id |
| `POST` | /api/units | Need login, creates a unit |
| `PATCH` | /api/units/{id} | Need login, changes fields of a unit |
| `PATCH` | /api/units/{id}/wargear/{index} | Need login, changes fields of a wargear |
| `PATCH` | /api/units/{id}/abilities/{index} | Need login, changes fields of an ability |
| `DELETE` | /api/units/{id} | Need login, deletes a unit |
| `GET` | /api/sheets/units | Lists every unit profile from the Google Sheet |
| `GET` | /api/sheets/{sheet}?datasheet_id={id} | One datasheet's wargear, wargear_options, abilities, leader, composition, supply_limits, keywords or detachment_abilities |
| `GET` | /api/user-data/{key} | Need login, loads your saved data |
| `PUT` | /api/user-data/{key} | Need login, replaces your saved data |

---

## Limits

| Limit | Applies to | Over the limit |
| :--- | :--- | :--- |
| 500 requests per minute, per IP address | Every `/api/units`, `/api/sheets` and `/api/user-data` request | `429`, with a `Retry-After` header giving the seconds to wait |
| 50 changes per minute, per user | `POST`, `PATCH` and `DELETE` on `/api/units`, and `PUT` on `/api/user-data` (shared) | `429`, with a `Retry-After` header |
| 100 KB request body | Every request except `/api/user-data` | `413` |
| 1 MB of saved data, 500 units, 5,000 characters per note | `PUT /api/user-data/{key}` | `413` for size, `400` for the rest |
| 500 units per user | Creating a unit, through the API or straight through Supabase | `403` |

- Each minute starts fresh on the whole minute, so a `429` lasts until the clock reaches the next minute.
- The request limits are set in `middleware/rate-limit.ts`. The unit limit is set in `db/limits.sql`.
- Seeded units (no owner) don't count towards anyone's 500.

---

## Examples of endpoint usage

Each section shows the command for both PowerShell and Git Bash
- **Path :** HTTP method and path, append it to the base URL
- **Body :** JSON being sent, or none
- **Response :** Status code along with JSON being sent back, if any

Set the base URL first, every command below uses it.

**PowerShell :**
```powershell
$API = "https://crusheet-api.vercel.app"
```

**Git Bash :**
```sh
API="https://crusheet-api.vercel.app"
```

<details>
  <summary>API info and health</summary>

  ### API info

  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/"
  ```

  **Git Bash :**
  ```sh
  curl "$API/"
  ```

  - **Path :** `GET /`
  - **Body :** none
  - **Response :** `200 OK`, the API name and endpoints to try

  ```json
  { "name": "Crusade Sheet API", "tryThese": ["/api/health", "/api/units"] }
  ```

  ### Health check

  - Open this first after every deploy. It shows settings, never secrets.

  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/health"
  ```

  **Git Bash :**
  ```sh
  curl "$API/api/health"
  ```

  - **Path :** `GET /api/health`
  - **Body :** none
  - **Response :** `200 OK`, where the API is running and which database it uses

  ```json
  {
    "status": "ok",
    "runningOn": "vercel",
    "database": "supabase",
    "corsOrigins": ["http://localhost:5173", "http://localhost:3000", "https://crusheet-api.vercel.app"],
    "time": "2026-11-29T00:24:24.489Z"
  }
  ```
</details>

<details>
  <summary>Login Token</summary>

  ### Getting a login token
  
- Tokens expire after about an hour and are not required for GET.
  
  **PowerShell :**
  
  ```powershell
  $SUPABASE_URL = "https://URL.supabase.co"
  $SUPABASE_KEY = "PUBLISHABLE-KEY"
  
  $login = Invoke-RestMethod -Method Post `
    -Uri "$SUPABASE_URL/auth/v1/token?grant_type=password" `
    -Headers @{ apikey = $SUPABASE_KEY } `
    -ContentType "application/json" `
    -Body (@{ email = "test@example.com"; password = "test-password" } | ConvertTo-Json)
  
  $AUTH = @{ Authorization = "Bearer $($login.access_token)" }
  ```
  
  **Git Bash :**
  
  ```sh
  SUPABASE_URL="https://URL.supabase.co"
  SUPABASE_KEY="PUBLISHABLE-KEY"
  
  TOKEN=$(curl -s "$SUPABASE_URL/auth/v1/token?grant_type=password" \
    -H "apikey: $SUPABASE_KEY" \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"test-password"}' \
    | sed -E 's/.*"access_token":"([^"]+)".*/\1/')
  
  echo "$TOKEN"   # should be a long eyJ... string, not an error message
  ```

  - **Path :** `POST {SUPABASE_URL}/auth/v1/token?grant_type=password` (a full Supabase URL, not added to the base URL)
  - **Body :** `{ "email": "test@example.com", "password": "test-password" }`
  - **Response :** `200 OK`. Only `access_token` is needed, it goes in the `Authorization: Bearer ...` header

  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIsImtpZCI6...",
    "token_type": "bearer",
    "expires_in": 3600,
    "expires_at": 1795894200,
    "refresh_token": "v2nq3ucx7l4k",
    "user": {
      "id": "0b5c4e2a-1f3d-4c8e-9a7b-2d6f8e1c3a90",
      "aud": "authenticated",
      "role": "authenticated",
      "email": "test@example.com",
      "email_confirmed_at": "2026-11-01T17:02:11.000Z",
      "last_sign_in_at": "2026-11-28T18:30:00.000Z",
      "app_metadata": { "provider": "email", "providers": ["email"] },
      "user_metadata": {}
    }
  }
  ```

  > A wrong email or password gives `400` with `{ "error": "invalid_grant", "error_description": "Invalid login credentials" }` (newer Supabase versions send `"code": 400, "error_code": "invalid_credentials", "msg": "Invalid login credentials"` instead)
</details>

<details>
  <summary>POST a unit</summary>

  ### Required and optional fields
  
- **Required :** `name`, `movement` (0 or more), `toughness`, `save`, `wounds`
- **Optional :** `save_invul` (integer or `null`), `wargear`, `abilities`
  
  **PowerShell :**
  ```powershell
  $newUnit = @{
    name        = "Banesword"
    movement    = 12
    toughness   = 13
    save        = 2
    save_invul  = $null
    wounds      = 24
    wargear     = @(
      @{ name = "Quake Cannon"; abilities = @("Blast", "Ignores Cover"); range = 48; attacks = 1; skill = 4; strength = 12; armor_pen = -3; damage = "D6+1" },
      @{ name = "Armoured Tracks"; abilities = $null; range = "Melee"; attacks = 6; skill = 4; strength = 8; armor_pen = 0; damage = 1 }
    )
    abilities   = @( @{ desc = "Deadly Demise" } )
  }
  
  $created = Invoke-RestMethod -Method Post -Uri "$API/api/units" -Headers $AUTH `
    -ContentType "application/json" -Body ($newUnit | ConvertTo-Json -Depth 5)
  
  $created
  $ID = $created.id
  ```
  
  **Git Bash :**
  ```sh
  curl -i -X POST "$API/api/units" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Banesword",
      "movement": 12, "toughness": 13, "save": 2, "save_invul": null, "wounds": 24,
      "wargear": [
        { "name": "Quake Cannon", "abilities": ["Blast", "Ignores Cover"], "range": 48, "attacks": 1, "skill": 4, "strength": 12, "armor_pen": -3, "damage": "D6+1" },
        { "name": "Armoured Tracks", "abilities": null, "range": "Melee", "attacks": 6, "skill": 4, "strength": 8, "armor_pen": 0, "damage": 1 }
      ],
      "abilities": [{ "desc": "Deadly Demise" }]
    }'
  ```

  - **Path :** `POST /api/units`
  - **Body :** the JSON in the Git Bash command above
  - **Response :** `201 Created`, the saved unit with its new `id` (Supabase picks the id, so yours will differ)
  - Supabase stores `wargear` and `abilities` as `jsonb`, which reorders the keys inside each entry (shortest key first). The values don't change.
  ```json
  {
    "id": 12,
    "name": "Banesword",
    "movement": 12, "toughness": 13, "save": 2, "save_invul": null, "wounds": 24,
    "wargear": [
      { "name": "Quake Cannon", "range": 48, "skill": 4, "damage": "D6+1", "attacks": 1, "strength": 12, "abilities": ["Blast", "Ignores Cover"], "armor_pen": -3 },
      { "name": "Armoured Tracks", "range": "Melee", "skill": 4, "damage": 1, "attacks": 6, "strength": 8, "abilities": null, "armor_pen": 0 }
    ],
    "abilities": [{ "desc": "Deadly Demise" }]
  }
  ```
</details>

<details>
  <summary>GET a unit</summary>

  ### Query parameters

  Only `GET /api/units` takes query parameters, all of which are optional and can be mixed.
  Any invalid value, unknown parameter, or parameter given twice is refused with **400**.
  
  | Parameter | Accepts | Default | Example |
  | :--- | :--- | :--- | :--- |
  | `name` | String, case-insensitive | (none) | `?name=gundam` |
  | `sort` | `id`, `name`, `movement`, `toughness`, `save`, `wounds` | `id` | `?sort=wounds` |
  | `order` | `asc`, `desc` | `asc` | `?order=desc` |
  | `limit` | Whole number from 1 to 100 | (all) | `?limit=5` |
  | `offset` | Whole number, 0 or more. Skips that many units | `0` | `?offset=5` |
  
  > Example : up to 2 units whose name contains "gundam", most wounds first
  
  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/units?name=gundam&sort=wounds&order=desc&limit=2"
  ```
  
  **Git Bash :**
  ```sh
  curl "$API/api/units?name=gundam&sort=wounds&order=desc&limit=2"
  ```

  - **Path :** `GET /api/units?name=gundam&sort=wounds&order=desc&limit=2`
  - **Body :** none
  - **Response :** `200 OK`, a list of units (an empty list `[]` if nothing matches). Only one unit contains "gundam" right now, so the list has one entry even with `limit=2`
  ```json
  [
    {
      "id": 5,
      "name": "Gundam RX-93 v Nu",
      "movement": 4, "toughness": 16, "save": 3, "save_invul": 4, "wounds": 20,
      "wargear": [
        { "name": "Fin Funnels", "range": 12, "skill": 2, "damage": "1d20", "attacks": 6, "strength": 50, "abilities": ["Ability 1", "Ability 2"], "armor_pen": -3 },
        { "name": "Punch", "range": "Melee", "skill": 5, "damage": 1, "attacks": 1, "strength": 10, "abilities": null, "armor_pen": 0 }
      ],
      "abilities": [{ "desc": "Ability 1" }, { "desc": "Ability 2" }]
    }
  ]
  ```

  ### One Unit

  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/units/$ID"
  ```

  **Git Bash :**
  ```sh
  curl "$API/api/units/$ID"
  ```

  - **Path :** `GET /api/units/12`
  - **Body :** none
  - **Response :** `200 OK`, one unit (the Banesword created above)
  ```json
  {
    "id": 12,
    "name": "Banesword",
    "movement": 12, "toughness": 13, "save": 2, "save_invul": null, "wounds": 24,
    "wargear": [
      { "name": "Quake Cannon", "range": 48, "skill": 4, "damage": "D6+1", "attacks": 1, "strength": 12, "abilities": ["Blast", "Ignores Cover"], "armor_pen": -3 },
      { "name": "Armoured Tracks", "range": "Melee", "skill": 4, "damage": 1, "attacks": 6, "strength": 8, "abilities": null, "armor_pen": 0 }
    ],
    "abilities": [{ "desc": "Deadly Demise" }]
  }
  ```

  ### All units
  
  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/units"
  ```

  **Git Bash :**
  ```sh
  curl "$API/api/units"
  ```

  - **Path :** `GET /api/units`
  - **Body :** none
  - **Response :** `200 OK`, every unit sorted by `id`
  ```json
  [
    {
      "id": 5,
      "name": "Gundam RX-93 v Nu",
      "movement": 4, "toughness": 16, "save": 3, "save_invul": 4, "wounds": 20,
      "wargear": [
        { "name": "Fin Funnels", "range": 12, "skill": 2, "damage": "1d20", "attacks": 6, "strength": 50, "abilities": ["Ability 1", "Ability 2"], "armor_pen": -3 },
        { "name": "Punch", "range": "Melee", "skill": 5, "damage": 1, "attacks": 1, "strength": 10, "abilities": null, "armor_pen": 0 }
      ],
      "abilities": [{ "desc": "Ability 1" }, { "desc": "Ability 2" }]
    },
    {
      "id": 6,
      "name": "Average guy",
      "movement": 2, "toughness": 1, "save": 6, "save_invul": null, "wounds": 1,
      "wargear": [{ "desc": "He's just an average guy." }],
      "abilities": []
    }
  ]
  ```
</details>

<details>
  <summary>PATCH a unit</summary>

### Editing specific fields in a unit

- **Weapons** accept :
  - `name` : String
  - `abilities` : String[], null
  - `range` : Integer, "Melee"
  - `attacks` : Integer, String
  - `skill` : Integer
  - `strength` : Integer
  - `armor_pen` : Integer. A positive value is saved as its negative (`3` becomes `-3`)
  - `damage` : Integer, String
- **Abilities** only accept `desc`
- An entry can't change type this way. To turn a note into a weapon, PATCH the whole `wargear` list.
- Send **only the fields you want to change**. Everything else stays as it was.
- Run a GET on the unit first to see the order
- To add or remove a weapon, send the full new list.

  **PowerShell :**
  ```powershell
  Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID" -Headers $AUTH `
    -ContentType "application/json" -Body (@{ wounds = 3; save_invul = 5 } | ConvertTo-Json)
  ```

  **Git Bash :**
  ```sh
  curl -i -X PATCH "$API/api/units/$ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{ "wounds": 3, "save_invul": 5 }'
  ```

  - **Path :** `PATCH /api/units/12`
  - **Body :** `{ "wounds": 3, "save_invul": 5 }`
  - **Response :** `200 OK`, the whole unit after the change
  ```json
  {
    "id": 12,
    "name": "Banesword",
    "movement": 12, "toughness": 13, "save": 2, "save_invul": 5, "wounds": 3,
    "wargear": [
      { "name": "Quake Cannon", "range": 48, "skill": 4, "damage": "D6+1", "attacks": 1, "strength": 12, "abilities": ["Blast", "Ignores Cover"], "armor_pen": -3 },
      { "name": "Armoured Tracks", "range": "Melee", "skill": 4, "damage": 1, "attacks": 6, "strength": 8, "abilities": null, "armor_pen": 0 }
    ],
    "abilities": [{ "desc": "Deadly Demise" }]
  }
  ```

- Check the index of the weapon/ability
  ```
  PATCH /api/units/:id/wargear/:index
  PATCH /api/units/:id/abilities/:index
  ```

> Example : change the first weapon's range from 48 to 13.

**PowerShell :**
```powershell
Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID/wargear/0" -Headers $AUTH `
  -ContentType "application/json" -Body (@{ range = 13 } | ConvertTo-Json)
```

**Git Bash :**
```sh
curl -i -X PATCH "$API/api/units/$ID/wargear/0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "range": 13 }'
```

- **Path :** `PATCH /api/units/12/wargear/0`
- **Body :** `{ "range": 13 }`
- **Response :** `200 OK`, the whole unit. Only `wargear[0].range` changed
```json
{
  "id": 12,
  "name": "Banesword",
  "movement": 12, "toughness": 13, "save": 2, "save_invul": 5, "wounds": 3,
  "wargear": [
    { "name": "Quake Cannon", "range": 13, "skill": 4, "damage": "D6+1", "attacks": 1, "strength": 12, "abilities": ["Blast", "Ignores Cover"], "armor_pen": -3 },
    { "name": "Armoured Tracks", "range": "Melee", "skill": 4, "damage": 1, "attacks": 6, "strength": 8, "abilities": null, "armor_pen": 0 }
  ],
  "abilities": [{ "desc": "Deadly Demise" }]
}
```

> Example : change the ability

**PowerShell :**
```powershell
Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID/abilities/0" -Headers $AUTH `
  -ContentType "application/json" -Body (@{ desc = "Deep Strike" } | ConvertTo-Json)
```

**Git Bash :**
```sh
curl -i -X PATCH "$API/api/units/$ID/abilities/0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "desc": "Deep Strike" }'
```

- **Path :** `PATCH /api/units/12/abilities/0`
- **Body :** `{ "desc": "Deep Strike" }`
- **Response :** `200 OK`, the whole unit. Only `abilities[0]` changed
```json
{
  "id": 12,
  "name": "Banesword",
  "movement": 12, "toughness": 13, "save": 2, "save_invul": 5, "wounds": 3,
  "wargear": [
    { "name": "Quake Cannon", "range": 13, "skill": 4, "damage": "D6+1", "attacks": 1, "strength": 12, "abilities": ["Blast", "Ignores Cover"], "armor_pen": -3 },
    { "name": "Armoured Tracks", "range": "Melee", "skill": 4, "damage": 1, "attacks": 6, "strength": 8, "abilities": null, "armor_pen": 0 }
  ],
  "abilities": [{ "desc": "Deep Strike" }]
}
```

</details>

<details>
  <summary>DELETE a unit</summary>

  ### You are only able to delete units that you own

  **PowerShell :**
  ```powershell
  Invoke-RestMethod -Method Delete -Uri "$API/api/units/$ID" -Headers $AUTH
  ```
  
  **Git Bash :**
  ```sh
  curl -i -X DELETE "$API/api/units/$ID" -H "Authorization: Bearer $TOKEN"
  ```

  - **Path :** `DELETE /api/units/12`
  - **Body :** none
  - **Response :** `204 No Content`, with an empty body
</details>

<details>
  <summary>Saved user data</summary>

  ### One saved document per user per key

  The crusade sheet and Lab 5 each keep a signed-in user's units and notes here. The owner always comes from the token, so you can only ever read or replace your own.
  The API queries `user_data` as you (the publishable key plus your token), so Supabase's row level security enforces this too.
  The keys are `crusade` (below), `crusade-lab5` (Lab 5's own copy, with the same body), `profile-icon` (the navbar shrimp) and `shrimp-scrapbook` (the saved shrimp).

  ### Load

  **PowerShell :**
  ```powershell
  Invoke-RestMethod -Uri "$API/api/user-data/crusade" -Headers $AUTH
  ```

  **Git Bash :**
  ```sh
  curl -i "$API/api/user-data/crusade" -H "Authorization: Bearer $TOKEN"
  ```

  - **Path :** `GET /api/user-data/crusade`
  - **Body :** none
  - **Response :** `200 OK`, the saved document and when it was saved, or `null` when nothing is saved yet
  ```json
  {
    "data": { "units": [{ "id": 1765700000000, "name": "Boyz", "...": "..." }], "notes": { "1765700000000": "Took 3 wounds" } },
    "updated_at": "2026-12-14T21:03:11.482791+00:00"
  }
  ```

  ### Save

  Replaces the whole document. Each unit needs a whole-number `id` (no repeats) and a `name`. The rest of a unit is stored as sent, though `jsonb` may reorder the keys inside it.

  **PowerShell :**
  ```powershell
  $snapshot = @{
    units = @( @{ id = 1765700000000; name = "Boyz" } )
    notes = @{ "1765700000000" = "Took 3 wounds" }
  }

  Invoke-RestMethod -Method Put -Uri "$API/api/user-data/crusade" -Headers $AUTH `
    -ContentType "application/json" -Body ($snapshot | ConvertTo-Json -Depth 10)
  ```

  **Git Bash :**
  ```sh
  curl -i -X PUT "$API/api/user-data/crusade" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{ "units": [{ "id": 1765700000000, "name": "Boyz" }], "notes": { "1765700000000": "Took 3 wounds" } }'
  ```

  - **Path :** `PUT /api/user-data/crusade`
  - **Body :** `{ "units": [...], "notes": { "<unit id>": "text" } }`, nothing else
  - **Response :** `200 OK`, the new save time. The database sets it, so it works as a version number
  ```json
  { "updated_at": "2026-12-14T21:03:11.482791+00:00" }
  ```

  ### Profile icon

  Loads and saves the same way at `/api/user-data/profile-icon`, with its own body. `locked` is the shrimp to keep showing, or `null` when it's unlocked. `count` is how many times it was randomized. `obtained_at` is when the shrimp was rolled, and can be left out.
  ```json
  {
    "locked": {
      "colors": { "color": "#f5fbf2", "backgroundColor": "#0a040d" },
      "star": { "color": "#FFD700", "stroke": "#7F6921" },
      "is_dragon": false,
      "obtained_at": "2026-01-06T19:05:00.000Z"
    },
    "count": 12
  }
  ```

  ### Shrimp scrapbook

  Loads and saves the same way at `/api/user-data/shrimp-scrapbook`. `shrimp` is every shrimp the user saved, each in the same shape as `locked` above.
  ```json
  {
    "shrimp": [
      {
        "colors": { "color": "#f5fbf2", "backgroundColor": "#0a040d" },
        "star": { "color": "#FFD700", "stroke": "#7F6921" },
        "is_dragon": false,
        "obtained_at": "2026-01-06T19:05:00.000Z"
      }
    ]
  }
  ```
</details>

<details>
  <summary>GET sheet data</summary>

  ### Where the data comes from

  - A copy of the Google Sheet, kept in the `sheet_*` tables in Supabase (`db/sheets-schema.sql`).
  - The copy only changes when `npm run sync:sheets` is run in `crusheet-api`. Edits in the sheet show up after the next sync.
  - Successful responses carry `Cache-Control: private, max-age=300`, so a browser may reuse one for up to 5 minutes. After a sync, a browser can take that long to see the change. Errors are never cached.
  - Anyone can read it, no login needed.

  ### All units

  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/sheets/units"
  ```

  **Git Bash :**
  ```sh
  curl "$API/api/sheets/units"
  ```

  - **Path :** `GET /api/sheets/units` (takes no query parameters)
  - **Body :** none
  - **Response :** `200 OK`, every unit profile. Profiles repeated with the same stats and factions are listed once. `factions` is empty when the sheet has none. Stats are text, as the sheet writes them
  ```json
  [
    {
      "key": "1-1",
      "datasheet_id": "1",
      "name": "Warboss",
      "factions": ["Orks"],
      "movement": "6\"", "toughness": "5", "save": "4+", "save_invul": "5+", "wounds": "6"
    }
  ]
  ```

  ### One datasheet's details

  Use a unit's `datasheet_id` from the list above. `datasheet_id` is required, and is the only query parameter allowed.

  | Sheet | Response |
  | :--- | :--- |
  | `wargear` | List of weapons: `name`, `abilities`, `range`, `attacks`, `skill`, `strength`, `armor_pen`, `damage` |
  | `abilities` | `{ "abilities": { "core": [...], "faction": "...", "unit": [{ "name", "desc" }] }, "orders": "..." }` |
  | `leader` | Names of the units this unit can lead |
  | `composition` | Lines like `"1 Boss Nob"`, `"9-19 Boyz"` |
  | `supply_limits` | `[{ "models": 10, "supply_limit": 80 }]`, plus `desc` and `add_on` when needed |
  | `keywords` | Keyword list |
  | `detachment_abilities` | Detachment ability names |

  **PowerShell :**
  ```powershell
  Invoke-RestMethod "$API/api/sheets/keywords?datasheet_id=1"
  ```

  **Git Bash :**
  ```sh
  curl "$API/api/sheets/keywords?datasheet_id=1"
  ```

  - **Path :** `GET /api/sheets/keywords?datasheet_id=1`
  - **Body :** none
  - **Response :** `200 OK`. An id the sheet doesn't have is not an error: it gets `[]`, or `{ "abilities": null, "orders": null }` for `abilities`
  ```json
  ["Orks", "Character", "Grenades", "Infantry", "Warboss"]
  ```
</details>

---

## Common issues

| Status | Message | Fix |
| --- | --- | --- |
| 400 | `name is required`, `wounds must be...` | The body failed a check. The message names the field. |
| 400 | `The request body is not valid JSON` | In PowerShell, use `ConvertTo-Json` rather than typing JSON by hand, or there was a formatting error. |
| 400 | `These fields cannot be changed: ...` | PATCH got `id`, `user_id` or a misspelled field. |
| 400 | `Unknown query parameter(s): ...` | Only `name`, `sort`, `order`, `limit`, `offset` are allowed. Check spelling. |
| 400 | `limit must be...`, `sort must be one of...` | A query value is out of range. See [Query parameters](#query-parameters). |
| 400 | `... can only be given once` | The same query parameter was sent twice, e.g. `?limit=1&limit=2`. |
| 401 | `Log in first` | The `Authorization: Bearer ...` header is missing. |
| 401 | `Invalid or expired token` | Get a new token. |
| 400 | `wargear[0] is a note, so only desc...` | PATCH the whole list instead. |
| 404 | `Unit not found` / `No unit with id ...` | Wrong id, or the unit isn't yours. |
| 404 | `Unit 12 has no wargear entry 3` | The index is past the end of the list. Indexes start at 0, GET the unit to check the index. |
| 404 | `Nothing at PATCH /api/units/...` | The live API isn't updated. |
| 500 | `Login needs Supabase...` | Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` locally in `crusheet-api/.env` and restart. |
| 500 | `Something went wrong...` from `/api/user-data`, or when changing a unit | Check that `SUPABASE_PUBLISHABLE_KEY` is set on the API, then restart or redeploy. |
| 400 | `datasheet_id query parameter is required` | Add `?datasheet_id=...` to a `/api/sheets/...` path (all but `units`). |
| 503 | `The sheet data needs Supabase...` | Same fix as above, then run `npm run sync:sheets`. |
| 200 | `[]` from every `/api/sheets/...` path | The `sheet_*` tables are empty. Run `npm run sync:sheets`. |
| 429 | `Too many requests. Try again in ... seconds.` | Over a rate limit. Wait the seconds given. See [Limits](#limits). |
| 403 | `You can have at most 500 units...` | Delete one of your units before adding another. |
| 404 | `No saved data called "..."` | The saved-data keys are `crusade`, `crusade-lab5`, `profile-icon` and `shrimp-scrapbook`. |
| 400 | `units[0].name is required`, `notes key "..." must be a unit id`, `count must be...`, `locked...`, `shrimp...` | The saved-data body failed a check. The message names the spot. |
| 400 | `Unknown field(s): ...` | A saved-data body can only have `units` and `notes` for `crusade` and `crusade-lab5`, `locked` and `count` for `profile-icon`, or `shrimp` for `shrimp-scrapbook`. |
| 413 | `The request body is too big...` / `Too much data to save...` | Over the size limit in [Limits](#limits). |

**Seeing error bodies in PowerShell 5.1:** `Invoke-RestMethod` throws on 4xx/5xx and hides the JSON. Either use `curl.exe -i ...`, or catch the error:

```powershell
try { Invoke-RestMethod ... } catch { $_.ErrorDetails.Message }
```
