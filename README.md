# Gurwinder Singh — developer portfolio

## Start in Visual Studio Code

1. Install [Node.js 24 LTS](https://nodejs.org/) with npm. Restart VS Code after installing Node.
2. Extract the ZIP completely. In **File → Open Folder**, open the folder containing package.json, dev.mjs and .vscode.
3. Press **F5** or run **Run → Start Debugging**. Choose **Run Gurwinder's portfolio** if prompted. The first launch uses npm ci to install the locked dependencies, so it needs internet access.
4. The browser should open at http://127.0.0.1:5173. If it doesn't, open that URL once the Debug Console shows “Portfolio ready”. Save a React or CSS edit to see the browser refresh. Shift+F5 stops the server. Restart after changing server code.

The terminal alternative is `npm run dev` from the project root. On Windows, use `npm.cmd run dev` if PowerShell blocks npm.ps1. If dependencies are incomplete, run `npm ci` once before trying again.

This runs the app on your own computer. It does not publish anything. No MongoDB account is needed for the preview. Without MONGODB_URI the contact form opens an email draft for the visitor to send.

## Check a production build locally

Install a current Node.js 24 LTS release (24.5 or later). From the folder containing package.json run these commands.

    npm ci
    npm test
    npm run build
    npm start

Visit http://localhost:4173 and choose **DSA & CP**. Expand any platform and click a badge to enlarge it. The production server also serves the React frontend. Run the build again after editing the frontend or public assets. Profile updates do not require a rebuild.

## How the automatic updates work

Express serves the five profiles at /api/stats. The server checks for updates on startup and roughly every 15 minutes while running. An open, visible portfolio checks the server every minute and when the tab becomes visible. Requests share a per-platform cache. No API keys, account passwords or MongoDB connection are needed for coding statistics.

Each expanded profile displays its last successful check in the visitor's local time. A problem appears after the platform makes it public and the next refresh succeeds. A sleeping host refreshes on wake. If a source is unavailable the server retains its last good result and retries in about five minutes. The UI marks older data as saved. Local .cache files can disappear on ephemeral hosts. The initial.json snapshot provides a final fallback on a cold start. The separate HTML preview and résumé PDF are static copies.

- LeetCode uses its public GraphQL endpoint with the profile page as a fallback. The chart shows solved questions by difficulty. Language counts are labelled separately if totals disappear. The first seven badge images are optimized copies of LeetCode artwork. New badges use LeetCode image links.
- GeeksforGeeks uses the public activity page. This profile does not expose a badge collection there.
- Codeforces uses public profile activity and rating, with the public API as a backup. The backup counts unique accepted problems and omits the streak. This profile has no public badge collection.
- CodeChef reads its public profile, practice path and earned badges. Locked badges are omitted.
- HackerRank supplies domain counts, badge tiers and stars. The medal artwork uses the platform's Java, SQL and Problem Solving icons from hrcdn.net. Additional domains use their initials.

Platform layouts, availability and caching can change. For diagnostics open /api/stats, check the stale and checkedAt fields and inspect server logs. Individual adapters and parser tests live under providers/. The server uses fixed public profiles only.

## Projects and certificates

Projects.jsx contains the featured CompileX deployment, the interactive language examples and the four other projects. Add project entries to the projects array. The homepage count includes CompileX automatically.

The gallery at /#certificates uses completion or participation dates from certificates.js. A visitor can filter by year, open a preview, move with the arrow keys, or download the original. Coursera provides a direct credential link. Infosys uses the QR code on the original and the Wingspan scanner.

The February 19–21 Genesis X participation is listed separately from the February 2–4 RealityX bootcamp. To attach the handwritten certificate, place the original at `public/certificates/genesis-x.jpg` (or use .jpeg, .png, .webp or .pdf) and rebuild with `npm run build`. It will automatically become a gallery card.

For another credential, add a subject with id, title, issuer and date in certificates.js and put a matching file in public/certificates/. Use a single file per id and end the date with the four-digit year. Supply an optional verify URL for a public issuer verification page. For a PDF, add a matching first-page image at public/certificates/previews/ID.webp for a quick mobile-friendly preview. If no image is available, the browser's PDF viewer is used. Keep the preview in sync when replacing an original. After edits, run `npm run build` and redeploy. Every file in public/ will be accessible after deployment.

## Personalize the sports page

Open /#sports. Edit sports.js to add milestones and set strava.profile to your full public athlete URL. You can also add individual public activity links, dates, times and distances in strava.activities. These entries are curated manually. The Strava section stays hidden until you supply a profile or an activity. Only share routes that are safe to publish.

Place photos in public/sports/ and add an entry per image to photos in profile.js. For example, if your file is public/sports/finish.jpg, use the entry below inside the array.

    { src: "/sports/finish.jpg", caption: "At the finish line", alt: "Crossing the finish line" },

The gallery appears when populated. Strip private location metadata before publishing. Replace public/sports/hero.webp with your own wide image if desired. The current cover is a generated illustration of a runner. The homepage teaser uses the same image.

The home page content lives in main.jsx. The phone number is omitted from public/resume.pdf. Review the public details before publishing.

## Deployment

Deploy the whole source folder as one Node web service. Static hosting alone will display only saved data. For Render, use a GitHub repository containing these files and choose a Web Service with Node 24, build command `npm ci && npm run build` and start command `npm start`. Render supplies PORT. Check /api/stats and the expanded profile timestamps on the deployed site. Some platforms may restrict requests from a hosting provider.

To store messages, create a MongoDB Atlas database, grant a user readWrite only on the portfolio database, allow the service outbound IPs and set MONGODB_URI in the server's environment. Use an Atlas driver URI with /portfolio before the query string. Never put credentials in the frontend or repository. Messages appear under portfolio.messages in Atlas. Without MongoDB the form opens an email draft that the visitor must send. No admin interface or email notification service is configured. Rate limits default to six requests per IP per ten minutes. Configure Express trust proxy according to the host's verified proxy topology before relying on per-client limits.
