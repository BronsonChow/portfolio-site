# Warhammer 40k Crusade Sheet
Link : https://bchow.vercel.app/csc-436/lab-2

## Overview

As with lab 1, this project was created because whenever I play tabletop 40k, I have many tabs open of all of the units in my army.
Unfortunately I do not have all of their stats 100% loaded into my head.
At first, I created a large spreadsheet in Google Sheets that held all of my unit data.
But as I built it, I found more limitations and constraints.
I figured that a website that I can edit to my exact preferences is what I needed, so this project idea was born.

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
