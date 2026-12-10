# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-2

## Overview

Lab 2 was more focused on ReactJS implementation of the project in lab 1.
The main logic of this lab was split into components; AddUnitForm, AddUnitModal, CrusadeSheet, CrusadeWorkspace, PersonalNotes, UnitDetails, UnitRow, Wargear.
The biggest QoL change would be the Sidebar component.
It allows you to add/delete units to the localStorage and toggle visibility on units.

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
        Page["Lab2Page<br/>/csc-436/lab-2"]:::ui
        BG["PageBackground"]:::ui
        WS["CrusadeWorkspace<br/>hidden_ids · delete_mode · selected_ids"]:::ui
        SB["Sidebar<br/>SidebarTabContent"]:::ui
        CS["CrusadeSheet"]:::ui
        UR["UnitRow"]:::ui
        UD["UnitDetails"]:::ui
        WG["Wargear"]:::ui
        PN["PersonalNotes"]:::ui
        AUM["AddUnitModal<br/>AddUnitForm"]:::ui
        CD["ConfirmDialog<br/>delete all · delete selected"]:::ui

        subgraph Hooks["Custom hooks"]
            UCU("useCustomUnits"):::logic
            UDU("useDeletedUnits"):::logic
            UUN("useUnitNotes"):::logic
        end

        LS[("localStorage<br/>crusade-custom-units-lab2<br/>crusade-deleted-unit-ids-lab2<br/>crusade-notes-lab2:{unit id}")]:::store
    end

    User --> Page
    Page --> BG
    Page -->|"sample_units"| WS
    WS --> SB
    SB -.->|"toggle · add · delete"| WS
    WS --> CS
    CS --> UR
    UR --> UD
    UD --> WG
    UD --> PN
    WS --> AUM
    WS --> CD
    WS --> UCU
    WS --> UDU
    PN --> UUN
    UCU <--> LS
    UDU <--> LS
    UUN <--> LS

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
| 🟨 Amber cylinder | Storage or cache |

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
        participant H as useCustomUnits<br/>useDeletedUnits
        participant N as useUnitNotes
        participant LS as localStorage
    end

    U->>WS: Open /csc-436/lab-2
    WS->>H: Subscribe on page load
    H->>LS: Read custom units and deleted IDs
    LS-->>H: Stored values, or empty
    H-->>WS: custom_units and deleted_ids
    WS->>WS: sample_units minus deleted_ids, plus custom_units

    alt Add a unit
        U->>WS: Submit AddUnitForm
        WS->>H: add_unit
        H->>LS: Write crusade-custom-units-lab2
    else Delete selected or delete all
        U->>WS: Confirm in ConfirmDialog
        WS->>H: delete_units for sample IDs, remove_units or remove_all for custom IDs
        H->>LS: Write crusade-deleted-unit-ids-lab2 and crusade-custom-units-lab2
        H->>LS: Remove crusade-notes-lab2:{unit id} for each deleted unit
    else Edit notes
        U->>N: Type in PersonalNotes
        N->>LS: Write crusade-notes-lab2:{unit id}
    end
    H-->>WS: Store notifies subscribers
    WS-->>U: List re-renders
```

## Running locally

<details>
<summary>Minimum Dependencies/installs Required</summary>

> If you already have these installed or set up, you can skip this step.

- **[Git](https://git-scm.com/downloads)** : to clone the repository
- **[Node.js](https://nodejs.org/) 20.9 or newer** : npm comes with it
  - Check your version with `node -v`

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

3. Start the development server

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000/csc-436/lab-2

</details>

## Things to Note

Personal notes written within each unit at the bottom of their details are stored within LocalStorage. There is no need to look for a database to set up.
