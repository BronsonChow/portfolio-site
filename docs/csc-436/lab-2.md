# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-2

## Overview

Lab 2 was more focused on ReactJS implementation of the project in lab 1.
The main logic of this lab was split into components; AddUnitForm, AddUnitModal, CrusadeSheet, CrusadeWorkspace, PersonalNotes, UnitDetails, UnitRow, Wargear.
The biggest QoL change would be the Sidebar component.
It allows you to add/delete units to the localStorage and toggle visibility on units.

## System Architecture Diagram

(Last Edit: v0.5.6.3)

![Lab 2 system architecture diagram](../../portfolio-app/public/csc-436/diagrams/lab-2-architecture.png)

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

(Last Edit: v0.5.6.3)

![Lab 2 data flow diagram](../../portfolio-app/public/csc-436/diagrams/lab-2-data-flow.png)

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
