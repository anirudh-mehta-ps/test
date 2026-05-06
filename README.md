# Customers Directory — Catalyst App

A small Catalyst app that displays the `Customers` table from your Data Store.

- **Backend:** Advanced I/O function (`functions/customers_api/`) — exposes `GET /server/customers_api/` and returns rows from the `Customers` table via ZCQL.
- **Frontend:** Static HTML page (`client/index.html`) — fetches the API and renders an editorial-style directory.

---

## Project Structure

```
catalyst-customers-app/
├── catalyst.json
├── functions/
│   └── customers_api/
│       ├── index.js                 # Advanced I/O handler (Node 18)
│       ├── catalyst-config.json
│       └── package.json
└── client/
    ├── index.html                   # Slate frontend
    └── catalyst-config.json
```

---

## Deploy via Console (your plan)

1. **Zip the function**
   - Inside `functions/customers_api/`, run `npm install` first so `node_modules/` is present.
   - Then zip the **contents** of that folder (not the parent folder) into `customers_api.zip`.

2. **Deploy the function in Catalyst Console**
   - Go to **Cloud Scale → Functions → New Function**
   - Pick **Advanced I/O**, name it `customers_api`, runtime **Node.js 18**, memory **256 MB**
   - Upload `customers_api.zip`
   - After it deploys, note the function URL: `https://<project-domain>/server/customers_api/`

3. **Deploy the frontend via Slate**
   - Go to **Cloud Scale → Slate → New Site**
   - Drag in `client/index.html` (or upload the entire `client/` folder)
   - Slate will give you a public URL — open it and you should see the customer roster.

> Slate automatically routes `/server/<function_name>/` on the site's domain to your function, so no CORS or URL config needed inside the HTML.

---

## Local testing (optional)

If you have the Catalyst CLI installed:

```bash
cd catalyst-customers-app/functions/customers_api
npm install
cd ../..
catalyst serve
```

Then open `http://localhost:3000` (or whichever port the CLI prints) and the page will hit your local function.

---

## Notes on the code

- **ZCQL pagination:** the function uses a `while` loop with `LIMIT offset, 300` because ZCQL silently truncates at 300 rows. With 5 sample rows it loops once, but the code is ready for real volume.
- **Why no manual SDK init:** Advanced I/O receives a pre-initialized `catalystApp` from the runtime, so you skip the `catalyst.initialize(req)` you'd see in AppSail examples.
- **Security rule:** the function deploys with the default `no_auth` rule for simplicity. For a real app, switch to `user_auth` in the Catalyst Console under the function's **Security Rules** tab so only authenticated users can read customer data.
