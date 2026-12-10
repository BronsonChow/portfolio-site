# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-2

## Overview

Lab 2 was more focused on ReactJS implementation of the project in lab 1.
The main logic of this lab was split into components; AddUnitForm, AddUnitModal, CrusadeSheet, CrusadeWorkspace, PersonalNotes, UnitDetails, UnitRow, Wargear.
The biggest QoL change would be the Sidebar component.
It allows you to add/delete units to the localStorage and toggle visibility on units.

## System Architecture Diagram

The units shown are `sample_units`

```mermaid
flowchart TD
    Page["Lab2Page<br/>/csc-436/lab-2"] --> BG["PageBackground"]
    Page -->|"sample_units from data.ts"| WS["CrusadeWorkspace<br/>hidden_ids · delete_mode · selected_ids"]

    WS --> SB["Sidebar"]
    SB --> STC["SidebarTabContent"]
    SB -.->|"toggle · add · delete events"| WS

    WS --> CS["CrusadeSheet"]
    CS --> UR["UnitRow"]
    UR --> UD["UnitDetails"]
    UD --> WG["Wargear"]
    UD --> PN["PersonalNotes"]

    WS --> AUM["AddUnitModal"]
    AUM --> AUF["AddUnitForm"]
    WS --> CD["ConfirmDialog<br/>delete all · delete selected"]

    subgraph Hooks["Custom hooks"]
        UCU["useCustomUnits"]
        UDU["useDeletedUnits"]
        UUN["useUnitNotes"]
    end

    WS --> UCU
    WS --> UDU
    PN --> UUN

    subgraph LS["localStorage"]
        K1[("crusade-custom-units-lab2")]
        K2[("crusade-deleted-unit-ids-lab2")]
        K3[("crusade-notes-lab2:{unit id}")]
    end

    UCU <--> K1
    UDU <--> K2
    UUN <--> K3
    UCU -.->|"delete_unit_notes"| K3
    UDU -.->|"delete_unit_notes"| K3
```

### Data flow

```mermaid
sequenceDiagram
    actor U as User
    participant WS as CrusadeWorkspace
    participant H as useCustomUnits<br/>useDeletedUnits
    participant N as useUnitNotes
    participant LS as localStorage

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
    H-->>WS: Store notifies subscribers, list re-renders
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
