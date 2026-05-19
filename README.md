# FRIDA Front-end (Anonymization branch)

1. Install dependencies:
npm install

2. Start the dev server:
npm run dev

3. Make sure the backend container is running.

## Backend routes used by the front-end

The following backend routes are required by the app:

- `POST /login` — perform user login
- `POST /register` — create a new user
- `PUT /account/edit` — edit the current user's profile
- `POST /datasets/create` — create a dataset

Proxy routing rules used in the project (example):

- Protected admin routes: `/admin` (available only to admins)
- Protected account routes: `/accounts` (available to clients and admins)

## How to test the anonymization page (this branch)

1. Create a dataset via the UI (`/datasets/create`). After saving,you redirects to:

/datasets/[datasetId]/anonymization

2. On the anonymization page you can:
- select a CSV file
- choose which columns to anonymize
- select the anonymization algorithm and its parameters

## PapaParse (CSV parsing)

This branch uses PapaParse to extract columns and parse CSV files in the browser.

Install PapaParse and its TypeScript types:

npm install papaparse
npm i --save-dev @types/papaparse

Notes:
- `papaparse` is a JavaScript library — `@types/papaparse` provides TypeScript typings so the compiler knows the available types and signatures.


## How to check anonymized files (Docker)
You can inspect and download them using the following commands:

1. List generated files (UUIDs)
Run this command to find name of the file generated for your dataset:

docker exec -it frida-2026-back-end-worker_large-1 ls -lh /app/.temp

2. Download the anonymized CSV to your machine Linux / macOS:

docker cp frida-2026-back-end-worker_large-1:/app/.temp/NOME_DO_ARQUIVO_GERADO.csv ./resultado_anonimizado.csv

Windows (PowerShell):
Note: Using double quotes is required to handle potential spaces or special characters in the container file path:

docker cp "frida-2026-back-end-worker_large-1:/app/.temp/NOME_DO_ARQUIVO_GERADO.csv" ./resultado_anonimizado.csv

