**Testing /userlist**

The way the frontend was implemented, it uses the access_token cookie to authenticate requests to the backend as a security measure. If the token does not exist, the system automatically redirects to /login, where the user must authenticate to obtain a valid token.

The /userlist route contains an authentication guard (token check) that runs before rendering or loading the page data.

Original Authentication Flow

 1) In page.tsx, the getAuthTokenFromCookies() helper is called to read the access_token cookie before fetching data.

 2) If the access_token cookie does not exist, page.tsx redirects the user to /login so they can authenticate and obtain a valid token.

 3) If the access_token cookie exists, page.tsx calls listUsers(params, token) in usersService.ts, passing the token explicitly to fetch the data to render the table.