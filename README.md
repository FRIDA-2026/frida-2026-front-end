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
