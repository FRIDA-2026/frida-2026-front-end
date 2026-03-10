**Testing /test-table**

**Originally:**

The way the frontend was implemented, it uses the auth_token cookie to authenticate requests to the backend as a security measure. If the token does not exist, the system automatically redirects to /login, where the user must authenticate to obtain a valid token.

The /test-table route contains an authentication guard (token check) that runs before rendering or loading the page data.

Original Authentication Flow

1) In usersService.ts, the listUsers() function calls getAuthTokenFromCookies().
2) If the auth_token cookie does not exist, the service throws an error:

if (!token) {
  throw new Error("Missing auth_token cookie. Please login again.")
}

3) In page.tsx, this error is caught and the application redirects to /login (original project behavior).

**Adjustment Made:**

To allow accessing /test-table without authentication (without a token), the original redirect was commented out and replaced with the logic below:

catch (e: any) {
  if (String(e?.message || "").includes("Missing auth_token")) {
    // No token: do not redirect and do not break the page, just return an empty table
    data = { items: [], total: 0 }
  } else {
    // Other errors are still displayed normally
    throw e
  }

With this change:

- Without token: the page loads normally and shows “No results”
- With token: the page fetches data from the backend and displays the items in the table.

**How to Test and Display Results:**

To view real data in the table, it is necessary to have a valid ACCESS TOKEN from the backend. To obtain it, you must generate users in the backend and use Swagger to obtain a valid access_token. Then follow the steps below:

1) Open the page http://localhost:3000/test-table
2) Open DevTools Press F12 → Console tab and run:

document.cookie = "auth_token=YOUR_ACCESS_TOKEN_HERE; path=/; SameSite=Lax";

3) Reload the page Press F5. If the token is valid, the table will load data from the backend.

**Invalid or Expired Token (401 Error):**

If an invalid or expired token is used, the backend will return 401 Unauthorized, and the interface may show an error such as:

Failed to fetch users (401)

To fix this

1) Remove the old cookie. You can clear it directly from the Console:

document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

Or:

DevTools → Application → Cookies → select the domain → delete auth_token

2) Generate a new access_token in the backend.

3) Paste it again in the Console and reload the page (F5).

**Notes:**

-> Before running the project locally, execute the command: npm install

Create a file called .env.local in the project root and add: BACKEND_URL=http://localhost:8000

Then, run it with: npm run dev

-> Pasting the token in the Console does not automatically reload the page. You must press F5, because page.tsx runs on the server.

-> Clearing Next.js / Turbopack Cache (Windows / PowerShell). If you notice strange behavior (broken hot reload, UI not updating, or “ghost” errors), it may help to clear the cache.

1) Clear Next/Turbopack cache
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force node_modules\.cache -ErrorAction SilentlyContinue

2) Run without Turbopack (for testing): npm run dev -- --no-turbo

3) Run normally again: npm run dev


