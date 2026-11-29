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
- **Optional :** `invuln_save` (integer or `null`), `wargear`, `abilities`
  
  **PowerShell :**
  ```powershell
  $newUnit = @{
    name        = "Banesword"
    movement    = 12
    toughness   = 13
    save        = 2
    invuln_save = $null
    wounds      = 24
    wargear     = @(
      @{ Name = "Quake Cannon"; Abilities = @("Blast", "Ignores Cover"); Range = 48; A = 1; BS = 4; S = 12; AP = "-3"; D = "D6+1" },
      @{ Name = "Armoured Tracks"; Abilities = $null; Range = "Melee"; A = 6; BS = 4; S = 8; AP = 0; D = 1 }
    )
    abilities   = @( @{ Desc = "Deadly Demise" } )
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
      "movement": 12, "toughness": 13, "save": 2, "invuln_save": null, "wounds": 24,
      "wargear": [
        { "Name": "Quake Cannon", "Abilities": ["Blast", "Ignores Cover"], "Range": 48, "A": 1, "BS": 4, "S": 12, "AP": "-3", "D": "D6+1" },
        { "Name": "Armoured Tracks", "Abilities": null, "Range": "Melee", "A": 6, "BS": 4, "S": 8, "AP": 0, "D": 1 }
      ],
      "abilities": [{ "Desc": "Deadly Demise" }]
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
    "movement": 12, "toughness": 13, "save": 2, "invuln_save": null, "wounds": 24,
    "wargear": [
      { "A": 1, "D": "D6+1", "S": 12, "AP": "-3", "BS": 4, "Name": "Quake Cannon", "Range": 48, "Abilities": ["Blast", "Ignores Cover"] },
      { "A": 6, "D": 1, "S": 8, "AP": 0, "BS": 4, "Name": "Armoured Tracks", "Range": "Melee", "Abilities": null }
    ],
    "abilities": [{ "Desc": "Deadly Demise" }]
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
      "movement": 4, "toughness": 16, "save": 3, "invuln_save": 4, "wounds": 20,
      "wargear": [
        { "A": 6, "D": "1d20", "S": 50, "AP": "-3", "BS": 2, "Name": "Fin Funnels", "Range": 12, "Abilities": ["Ability 1", "Ability 2"] },
        { "A": 1, "D": 1, "S": 10, "AP": 0, "BS": 5, "Name": "Punch", "Range": "Melee", "Abilities": null }
      ],
      "abilities": [{ "Desc": "Ability 1" }, { "Desc": "Ability 2" }]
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
    "movement": 12, "toughness": 13, "save": 2, "invuln_save": null, "wounds": 24,
    "wargear": [
      { "A": 1, "D": "D6+1", "S": 12, "AP": "-3", "BS": 4, "Name": "Quake Cannon", "Range": 48, "Abilities": ["Blast", "Ignores Cover"] },
      { "A": 6, "D": 1, "S": 8, "AP": 0, "BS": 4, "Name": "Armoured Tracks", "Range": "Melee", "Abilities": null }
    ],
    "abilities": [{ "Desc": "Deadly Demise" }]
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
      "movement": 4, "toughness": 16, "save": 3, "invuln_save": 4, "wounds": 20,
      "wargear": [
        { "A": 6, "D": "1d20", "S": 50, "AP": "-3", "BS": 2, "Name": "Fin Funnels", "Range": 12, "Abilities": ["Ability 1", "Ability 2"] },
        { "A": 1, "D": 1, "S": 10, "AP": 0, "BS": 5, "Name": "Punch", "Range": "Melee", "Abilities": null }
      ],
      "abilities": [{ "Desc": "Ability 1" }, { "Desc": "Ability 2" }]
    },
    {
      "id": 6,
      "name": "Average guy",
      "movement": 2, "toughness": 1, "save": 6, "invuln_save": null, "wounds": 1,
      "wargear": [{ "Desc": "He's just an average guy." }],
      "abilities": []
    }
  ]
  ```
</details>

<details>
  <summary>PATCH a unit</summary>

### Editing specific fields in a unit

- **Weapons** accept :
  - `Name` : String
  - `Abilities` : String[], null
  - `Range` : Integer, "Melee"
  - `A` : Integer, String
  - `BS` : Integer
  - `S` : Integer
  - `AP` : Integer, String
  - `D` : Integer, String
- **Abilities** only accept `Desc`
- An entry can't change type this way. To turn a note into a weapon, PATCH the whole `wargear` list.
- Send **only the fields you want to change**. Everything else stays as it was.
- Run a GET on the unit first to see the order
- To add or remove a weapon, send the full new list.

  **PowerShell :**
  ```powershell
  Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID" -Headers $AUTH `
    -ContentType "application/json" -Body (@{ wounds = 3; invuln_save = 5 } | ConvertTo-Json)
  ```

  **Git Bash :**
  ```sh
  curl -i -X PATCH "$API/api/units/$ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{ "wounds": 3, "invuln_save": 5 }'
  ```

  - **Path :** `PATCH /api/units/12`
  - **Body :** `{ "wounds": 3, "invuln_save": 5 }`
  - **Response :** `200 OK`, the whole unit after the change
  ```json
  {
    "id": 12,
    "name": "Banesword",
    "movement": 12, "toughness": 13, "save": 2, "invuln_save": 5, "wounds": 3,
    "wargear": [
      { "A": 1, "D": "D6+1", "S": 12, "AP": "-3", "BS": 4, "Name": "Quake Cannon", "Range": 48, "Abilities": ["Blast", "Ignores Cover"] },
      { "A": 6, "D": 1, "S": 8, "AP": 0, "BS": 4, "Name": "Armoured Tracks", "Range": "Melee", "Abilities": null }
    ],
    "abilities": [{ "Desc": "Deadly Demise" }]
  }
  ```

- Check the index of the weapon/ability
  ```
  PATCH /api/units/:id/wargear/:index
  PATCH /api/units/:id/abilities/:index
  ```

> Example : change the first weapon's Range from 48 to 13.

**PowerShell :**
```powershell
Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID/wargear/0" -Headers $AUTH `
  -ContentType "application/json" -Body (@{ Range = 13 } | ConvertTo-Json)
```

**Git Bash :**
```sh
curl -i -X PATCH "$API/api/units/$ID/wargear/0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "Range": 13 }'
```

- **Path :** `PATCH /api/units/12/wargear/0`
- **Body :** `{ "Range": 13 }`
- **Response :** `200 OK`, the whole unit. Only `wargear[0].Range` changed
```json
{
  "id": 12,
  "name": "Banesword",
  "movement": 12, "toughness": 13, "save": 2, "invuln_save": 5, "wounds": 3,
  "wargear": [
    { "A": 1, "D": "D6+1", "S": 12, "AP": "-3", "BS": 4, "Name": "Quake Cannon", "Range": 13, "Abilities": ["Blast", "Ignores Cover"] },
    { "A": 6, "D": 1, "S": 8, "AP": 0, "BS": 4, "Name": "Armoured Tracks", "Range": "Melee", "Abilities": null }
  ],
  "abilities": [{ "Desc": "Deadly Demise" }]
}
```

> Example : change the ability

**PowerShell :**
```powershell
Invoke-RestMethod -Method Patch -Uri "$API/api/units/$ID/abilities/0" -Headers $AUTH `
  -ContentType "application/json" -Body (@{ Desc = "Deep Strike" } | ConvertTo-Json)
```

**Git Bash :**
```sh
curl -i -X PATCH "$API/api/units/$ID/abilities/0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "Desc": "Deep Strike" }'
```

- **Path :** `PATCH /api/units/12/abilities/0`
- **Body :** `{ "Desc": "Deep Strike" }`
- **Response :** `200 OK`, the whole unit. Only `abilities[0]` changed
```json
{
  "id": 12,
  "name": "Banesword",
  "movement": 12, "toughness": 13, "save": 2, "invuln_save": 5, "wounds": 3,
  "wargear": [
    { "A": 1, "D": "D6+1", "S": 12, "AP": "-3", "BS": 4, "Name": "Quake Cannon", "Range": 13, "Abilities": ["Blast", "Ignores Cover"] },
    { "A": 6, "D": 1, "S": 8, "AP": 0, "BS": 4, "Name": "Armoured Tracks", "Range": "Melee", "Abilities": null }
  ],
  "abilities": [{ "Desc": "Deep Strike" }]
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
| 400 | `wargear[0] is a note, so only Desc...` | PATCH the whole list instead. |
| 404 | `Unit not found` / `No unit with id ...` | Wrong id, or the unit isn't yours. |
| 404 | `Unit 12 has no wargear entry 3` | The index is past the end of the list. Indexes start at 0, GET the unit to check the index. |
| 404 | `Nothing at PATCH /api/units/...` | The live API isn't updated. |
| 500 | `Login needs Supabase...` | Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` locally in `crusheet-api/.env` and restart. |

**Seeing error bodies in PowerShell 5.1:** `Invoke-RestMethod` throws on 4xx/5xx and hides the JSON. Either use `curl.exe -i ...`, or catch the error:

```powershell
try { Invoke-RestMethod ... } catch { $_.ErrorDetails.Message }
```
