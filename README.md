backend branch:
feat/Password-Recovery-Workflow

how to test branch:
1. create email on https://ethereal.email
2. change the .env.docker file on the backend. 
make sure mail_username and mail_password match those generated
3. create account with ethereal email generated
4. use that email to validate forgot password flow