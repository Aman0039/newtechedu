# New Tech Computer Education Center website

Next.js website with free MCQ practice, a free study guide, certificate checking and an admin panel at `/admin`. There is no database: content and contacts are files in a private Vercel Blob store.

## Run it on your computer

```bash
npm install
cp .env.example .env    # then fill in the values
npm run dev             # http://localhost:3000
```

Without a Blob token, everything saved in the admin panel goes to the local `.data` folder, which is never committed.

| Command | What it does |
|---|---|
| `npm run build`, `npm start` | Production build, and run it |
| `npm run lint`, `npm run typecheck`, `npm test` | Code checks and unit tests |
| `npm run test:e2e` | Browser tests on a production build, with their own data and login |
| `npm run admin:password` | Makes a new admin password and its hash |
| `npm run pdfs` | Rebuilds the study guide from `scripts/build-pdfs.mjs`, `scripts/pdf/` and `src/features/drawings.mjs` |

The browser tests and `npm run pdfs` need Google Chrome. `npm run pdfs` also needs the internet, for the fonts.

## Put it online

Do these in order. Leave the certificate sheet's settings alone until the last step, because the old website still uses it.

1. **Vercel plan.** Vercel's free Hobby plan is for non-commercial use only. Use Pro for the live site.
2. **Framework.** In Vercel > Settings > Build and Deployment, set the framework to **Next.js** and clear any old output folder setting.
3. **Storage.** In Vercel > Storage, create a **private** Blob store and connect it to the project. Check that `BLOB_READ_WRITE_TOKEN` appears in the environment variables: PDF uploads need it.
4. **Environment variables.** Add every name from `.env.example`. Use a different `SESSION_SECRET` from the one on your computer.
5. **Service account for certificates.** In Google Cloud, create a project, enable the **Google Sheets API**, create a service account and download its JSON key. Share the sheet with the account's email as **Viewer**. Set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and set `GOOGLE_PRIVATE_KEY_BASE64` to the key's `private_key` value encoded as base64:
   ```bash
   node -e "console.log(Buffer.from(require('./key.json').private_key).toString('base64'))"
   ```
   Delete `key.json` afterwards and never commit it.
6. **Rate limits.** In Vercel > Firewall, add a rate limit for `POST` requests to `/api/certificate`, `/api/log` and `/admin`. The app has its own limits too, but each server instance counts separately.
7. **Study guide.** The Free PDFs page shows five of its pages from `public/images/guide`. If you change the guide, replace those pictures too. The PDF is not in this repo, because visitors get it through the contact form. Upload it in the admin panel under PDFs, or run `npm run pdfs` to make it on your computer.
8. **Check a preview.** Test the certificate check, an enquiry, the PDF, and an admin notice.
9. **Go live.** Then set the Google Sheet's general access to **Restricted**, and check one certificate again.

## Admin panel

- **Courses:** add, change, reorder and delete courses. Each has a drawing or a photo, an original price and an optional offer price, which cuts the original with a red line. **Show prices on the website** hides every price at once, and **Hide price** hides one. A hidden price or a draft is never sent to visitors. One course must stay published, because the enquiry form needs it.
- **When changes appear:** straight away, or within about 10 seconds if a page was being built at that moment (`src/lib/refresh.ts`).
- **Change the password:** sign in and open **Change password**. The new one is kept in private storage as a hash, works straight away, and signs out every other device. `ADMIN_PASSWORD_HASH` stays as it is.
- **Forgot the password:** run `npm run admin:password`, replace `ADMIN_PASSWORD_HASH`, and redeploy. A new value there always replaces a password that was changed in the panel.
- **Backup:** the button at the bottom of the dashboard downloads all content and contacts. It contains personal details, so keep it private.
- **Old contacts:** contacts older than 12 months are marked so that they can be deleted.

## Where things are

| Folder | Contents |
|---|---|
| `src/app/(public)`, `src/app/admin`, `src/app/api` | Pages and server routes |
| `src/features` | Courses, notices, questions, PDFs, contacts, certificates and analytics |
| `src/lib` | Storage, login, tokens and form rules |
| `content/seed`, `content/pdfs` | Starter content, used until something is saved in the admin panel |
| `docs/MASTER-PLAN.md` | The full plan and the reasons behind it |
