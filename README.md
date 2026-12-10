# OBT Agency Management Portal — Frontend Only

A React + Vite frontend implementation of the supplied OBT Agency Management Portal presentation.

## Included screens
1. Login Gateway
2. Master OBT Agency Repository
3. Allocation & Rotation Dashboard
4. Book Agency & Automatic Repository Stamping
5. Add New OBT Agency to Repository (including optional immediate booking)
6. Admin / DGM HR Oversight & Value Summary

## Run locally
1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open a terminal in the extracted project folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment
Run `npm run build`. The production output is written to `dist/`.

## Data behavior
This is intentionally frontend-only. Agency records and allocation logs are stored in browser `localStorage` under `obt-portal-state-v1`.
- Changes persist after refresh in the same browser profile.
- Data is not synchronized across browsers, devices, or users.
- Clearing browser site data removes the locally stored changes.
- The sign-in form is a demonstration flow only; it is not secure authentication.
- Reset Sample Data restores the presentation's original sample dataset.

## Important
There is no backend, API server, database, or real enterprise authentication in this version.
