# Putting the website online

This is optional. The desktop app does not need it.

The website is a set of plain files with no server behind it, so free hosting is enough. It must be served over HTTPS, or browsers block the microphone.

## GitHub Pages, the simplest way

The repository already holds the finished page, `index.html`, so GitHub can show it as it is.

1. On GitHub, open the repository's **Settings**, then **Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose the branch `main` and the folder `/ (root)`, then **Save**.

After a minute or two the app is at https://animeshhembram.github.io/yourenglishisgood/. Run `npm run build` before you push, because this page shows the `index.html` you pushed. This version is one file, so it needs a connection to open; the Cloudflare version below also opens offline.

## Cloudflare Pages, updated on every push

1. In the Cloudflare dashboard, create a Pages project and connect it to the GitHub repository.
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Save and deploy.

The `.node-version` file tells it to use Node.js 24. After this, every push to `main` updates the site.

## Any other host

Run `npm run build` and upload the contents of `dist/`. It also works inside a subfolder of a site.

## Your own domain

Links you share show a picture. Cloudflare Pages needs nothing for this. For your own domain, or another host, set `SITE_URL` when building, for example `SITE_URL=https://example.com`.

## What to know

- After the first visit the site also opens without a connection. New versions arrive on the next visit.

- Progress is stored in each visitor's browser for that address. Changing the address starts everyone again, unless they move a backup file from Settings.
- Voices come from the visitor's device, so they sound different from one device to the next.
- Browsers too old to run the site show a message asking for an update.
