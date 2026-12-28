# Am I using AI right?

A free ten-minute check. People say what they do, work through 12 everyday situations, and get a score out of 100, a rating in four skills, three next steps, a badge to share and a place on a leaderboard.

It is multiple choice, so no AI is called and there are no per-use costs.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The local leaderboard empties when you stop the server. `npm test` runs the tests.

## Put it online

Built for Netlify's free plan, which has monthly usage limits. Link the repository to a Netlify project and set its base directory to `ai-check`. Scores are kept in Netlify Blobs, which needs no setup or keys.

## How it works

- `public/questions.js`: every question, answer, tip and scoring rule. Edit this to change the quiz. Write options best, partly right, wrong, wrong; the page shuffles them.
- `public/app.js`: the page.
- `netlify/board.mjs`: the leaderboard. The server works out each score from the answers.
- `npm run preview:single`: packs the page into one `preview.html`, without a leaderboard.

Scoring: the best answer earns 1 point, a partly right one 0.4. How often someone uses AI, and for what, shapes their next steps but not their score.

Ranking: only the first try from a browser counts. Until 30 people have taken it, people see their place ("number 4 of 12") instead of a percentage. Ties count against you in "top X%".

Stored: a score, a time and a scrambled browser ID. A name and job are stored only if someone adds themselves to the leaderboard, and they can remove them. Answers are not stored.

## Known limits

- Clearing browser data allows another "first" try, so the leaderboard is for fun, not proof.
- Names are checked for links and length, not for rude words.
- Each finished check reads the list of all scores. That is fine for thousands of people; move to a database beyond that.
