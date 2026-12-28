# Am I using AI right?

A free ten-minute check. People say what they do, work through 12 everyday situations, and get a score out of 100, a rating in four skills, three next steps, a badge to share and a place on a leaderboard.

It is multiple choice, so no AI is called and there are no per-use costs.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. This runs Cloudflare's own runtime and a local database on your computer. `npm test` runs the tests.

## Put it online

Runs on Cloudflare's free plan, as a Worker with a D1 database. In the Cloudflare dashboard, create a Worker by importing this repository, then set:

- Project name: `am-i-using-ai-right` (must match `name` in `wrangler.jsonc`)
- Root directory: `ai-check`
- Build command: empty
- Deploy command: `npx wrangler deploy`

The first deploy creates the database, and the first visit creates its tables. There are no keys to set. After that, every push to the production branch goes live.

## How it works

- `public/questions.js`: every question, answer, tip and scoring rule. Edit this to change the quiz. Write options best, partly right, wrong, wrong; the page shuffles them.
- `public/app.js`: the page.
- `src/worker.js`: the leaderboard. The server works out each score from the answers.
- `npm run preview:single`: packs the page into one `preview.html`, without a leaderboard.

Scoring: the best answer earns 1 point, a partly right one 0.4. How often someone uses AI, and for what, shapes their next steps but not their score.

Ranking: only the first try from a browser counts. Until 30 people have taken it, people see their place ("number 4 of 12") instead of a percentage. Ties count against you in "top X%".

Stored: a score, a time and a scrambled browser ID. A name and job are stored only if someone adds themselves to the leaderboard, and they can remove them. Answers are not stored.

## Known limits

- Clearing browser data allows another "first" try, so the leaderboard is for fun, not proof.
- Names are checked for links and length, not for rude words.
- The rate limit is per Cloudflare location, so it slows down abuse and doesn't fully stop it.
