# Benzene Tutorials Hall of Fame & Book of Records

No database, no accounts needed. Put photos in folders and they appear on the site.

## Run it on your computer
1. Install Node.js (nodejs.org, LTS version) once.
2. **Windows:** double-click `start.bat`. **Mac:** double-click `start.command`. (Or: `npm install`, then `npm run dev`.)
3. Add or rename photos in `photos/` (folders: `sat`, `jupeb`, `utme-300`, `cgpa-5`, `first-class`). The site updates within a few seconds; refresh the tab.

## Add photos
See `photos/README.txt`. In short: `Name__score__year[__school].jpg` in every folder (first-class: `Name__year[__school].jpg`, CGPA optional).
Optional: a `.txt` with the same name for a student story, `photos/hero/` for a home-page background, `site.json` for name, colours, contact details.

## Branding
- **Logo:** downloaded automatically from benzenetutorials.org on every build (cached for offline builds). Or put `logo.png` in `photos/`.
- The logo also becomes the browser icon, phone home-screen icon and the WhatsApp/Google link-preview image (generated for you).
- Colours: `colors` in `site.json` (the starting colours are a guess; replace them with the exact Benzene brand colours). Contact details and links in the footer come from `contact` in `site.json`.

## Put it online
1. `npm run build`, then upload the **`dist`** folder to Netlify Drop (app.netlify.com/drop) or Cloudflare Pages (Upload assets).
2. **Best address:** use a subdomain of the main Benzene site, e.g. `hall.benzenetutorials.org`. Add it in Netlify/Cloudflare (Domains), then add the CNAME record they show in the benzenetutorials.org DNS settings. A subdomain of the main Benzene site helps Google trust and find it.
3. Put that address in `site.json` as `"siteUrl": "https://hall.benzenetutorials.org"`, run `npm run build` again and re-upload `dist`. This turns on the sitemap, canonical links and correct WhatsApp previews.

## Get found on Google (after it's online)
1. Go to search.google.com/search-console, add the site, verify it, then submit `https://YOUR-ADDRESS/sitemap.xml`.
2. Add a "Hall of Fame" link on benzenetutorials.org (their menu or footer) pointing to the new site (menu or footer). Links from the main site matter most.
3. Add the new address to the Instagram, TikTok and X bios.
4. Bing: submit the same sitemap at bing.com/webmasters.

What the build already does for search: every page has its own title, description, social preview and structured data (school address, breadcrumbs, image info); every student has a real page address; `robots.txt` and `sitemap.xml` (with images) are generated.

## Student privacy
Student pages are indexed by default. If you'd rather keep individual students out of Google (category and year pages stay), set `"indexEntryPages": false` in `site.json` and build again. Make sure parents have agreed to names and photos being published.

## The loader
A benzene ring draws itself, then flips its double bonds (the "resonance" of benzene) while the site gets ready.
- Shows once per browser session, on the first page load. It lifts as soon as the site settings and entries have loaded (never before ~2.3 s, so the animation is seen once).
- The full-screen version is plain HTML/CSS in `index.html` + `src/loader.css`, so it appears before any JavaScript runs. A 9-second safety timer removes it even if something fails.
- Small version: `src/components/Loader.jsx`, shown on pages that wait for data.
- Minimum time on screen: `MIN_MS` in `src/lib/splash.js`. Colours follow `site.json`, except the splash itself, which starts with the default teal/navy before the settings load (edit `--navy` / `--accent` fallbacks in `src/loader.css` if you change the brand colours).
- Visitors who prefer reduced motion see the finished ring, still.

## Compression
Photos are resized to max 1600px (about 200-400 KB). Sizes are at the top of `scripts/prepare-images.mjs`.

## Later: Supabase + Cloudinary/Cloudflare (optional)
Fill `.env` (see `.env.example`), run `supabase/schema.sql` in Supabase, and the site switches to a login-protected Admin upload page. Without those keys it stays in folder mode.
