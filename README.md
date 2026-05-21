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

# How to test /validate

1. Setup the back-end

   - Go to `frida-2026-back-end/app/services/email.py`

   ```python
   # Remove the following lines
   backend_url = settings.BACKEND_URL.rstrip("/")
   api_v1_prefix = settings.API_V1_STR.strip("/")
   activation_url = f"{backend_url}/{api_v1_prefix}/users/activate?token={token}"

   # Add these lines instead
   frontend_url = settings.FRONTEND_URL.rstrip("/")
   activation_url = f"{frontend_url}/activate?token={token}"
   ```

   - Access https://ethereal.email/, click on `Create Ethereal Account` and get the `Username` and `Password` information
   - Click on `Open Mailbox` and leave the page open
   - Edit `frida-2026-back-end/.env.docker` with the ethereal information

   ```bash
   MAIL_USERNAME=javon.berge@ethereal.email
   MAIL_PASSWORD=6C2mPF1ypmeu8Cc4Jc
   ```

   - Re-build the back-end containers

   ```bash
   docker compose down
   docker compose up --build -d
   ```

2. Teste the activation flow

   - Open the frontend application and create a new account
   - Return to the mailbox and refresh the page
   - Open the received email and click on the activation link
   - To test the invalid token flow, change the token on the url
