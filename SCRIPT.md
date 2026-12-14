# TOONES final presentation: script and timing

Order follows the course guidelines. Target about **13 minutes**: 40 s trailer, 6 min demo video, the rest split across the other slides. The timer in the deck (`T`) turns red at 12 minutes; change `TALK_MINUTES` at the top of `deck.js`.

Controls: → / click next · ← back · **Space plays and pauses the demo** · `P` plays/pauses the video on any slide · `F` fullscreen · `T` timer · `B` blank · `H` help.

## Before you present
- [ ] Record the demo and save it as `video/demo.mp4` (shot list below). Without it, slide 5 shows a "not here yet" card.
- [ ] Open the deck in the browser you will use, press `F`, and click once on the page so sound is allowed. The trailer then plays on its own.
- [ ] Have `video/toones-trailer.mp4` and `video/demo.mp4` on the presenting laptop, not only online.
- [ ] Fill the one remaining placeholder on slide 17 (sprint length and planning tool).
- [ ] Check roles on slide 3 are what each person wants said.

## Slide by slide

| # | Slide | Time | Say |
|---|---|---|---|
| 1 | Trailer | 0:40 | Nothing. Let it play. It moves on to slide 2 by itself. |
| 2 | Title + QR | 0:20 | "We're Team Toones. Toones is an audio-first social map. Scan to open it while we talk." |
| 3 | Team | 0:30 | One line each: who built what. Point at the QR. |
| 4 | Problem | 0:30 | Maps for traffic, food, friends, weather, but nobody maps what a place *sounds* like. Click: Record. Pin. Listen. |
| 5 | **Demo video** | **6:00** | Play it, narrate over it (see below). |
| 6 | AI tagging | 0:40 | YAMNet runs in your browser through TensorFlow.js, so the audio never leaves your device. It suggests one of 521 sound types. |
| 7 | Games + XP | 0:40 | XP for dropping and listening; three games, a daily streak, leaderboards, and challenges where both players get the same five rounds. |
| 8 | Design choices | 0:50 | Globe first. Characters instead of icons. One radius and border system, day and night from the same tokens. Bell is what happened, inbox is what's asked of you. |
| 9 | Built with + hosting | 0:35 | React/Vite on Vercel, Express on Render, MongoDB Atlas. TypeScript end to end. |
| 10 | Architecture | 1:10 | Click through: browser, the wire (HTTPS + JSON + JWT), API (every request passes CORS, JSON, session check, rate limit, auth), database, then Google, email, and CI around it. |
| 11 | Code map | 0:40 | Two repos. Frontend by feature, backend by layer: routes, models, middleware, lib. |
| 12 | Database | 0:55 | Click twice. Eleven collections. `sounds` has a 2dsphere index for map queries; likes, listens, follows and daily scores are unique; notifications and reset links expire on their own. |
| 13 | Safe by design | 0:40 | Your account (Google sign-in checked on our server), your Toones (only you can delete them), your password (bcrypt hash only). Click: rate limits and audio links that expire after an hour. Also mention JWT sessions and that a password reset signs out old sessions. |
| 14 | Testing | 0:50 | 149 tests (124 API, 25 app), 51 documented cases. Five gates in CI. Tests start the real routes with a mocked database. |
| 15 | Deployment + code management | 0:40 | Branch, pull request, CI, live. Merging to main is the deploy. 188 commits, 49 pull requests, 82 issues, four people. |
| 16 | Documentation | 0:30 | READMEs, the backend test plan, issues and PRs as the decision log, this site. |
| 17 | Progress | 0:50 | Twelve weeks, 188 commits. Walk the bars: kick-off, tests + CI, AI + password reset, likes, comments, games + UI revamp. Then the way you ran sprints. |
| 18 | Lessons | 0:50 | One source of truth; silent failures; test what you ship (the unclosed brace that blanked the live site); don't ignore red CI. |
| 19 | What's next | 0:25 | Phones, Guess Where, profiles. |
| 20 | Thank you + QR | 0:15 | Leave the QR up for questions. |

That is about 13 minutes of talking plus the 40 s trailer. If you run long, cut slide 11 or 16 first.

## Demo video: shot list (6 minutes)

Record the live site at 1920x1080 on a laptop-size window (the product is built for big screens; phones get a "coming soon" note). Use a real account with a few drops and a friend or two so the screens are not empty. Talk over it live, or record the voice-over.

| Time | Show | Point to make |
|---|---|---|
| 0:00 | Landing page, then sign in | Email or Google sign-in. |
| 0:25 | Home: the globe, search, zoom, layers | The map is home. Spin it, zoom to a city, switch a layer. |
| 1:00 | Tap a pin, play a Toone | Audio plays, shows who, where, when, category. |
| 1:30 | Record: mic button, record ~10 s, the AI suggests a tag, add title and photo, pin it | Up to 60 s and 3 photos. Tagging happens on-device. Show the XP gain. |
| 2:30 | Like and comment on a Toone | Updates for everyone. |
| 3:00 | Feed: Nearby, New, Saved | Three views of the same data. |
| 3:30 | Friends: search, follow | Following feeds the leaderboards and notifications. |
| 4:00 | Bell and Inbox | Bell: likes, comments, listens, follows. Inbox: challenges waiting for you. |
| 4:30 | Games: play 2-3 rounds of one game, then the results screen | Five rounds, fifteen seconds each; sounds and streak. |
| 5:15 | Leaderboard Friends/Everyone, challenge a friend | Same seed, so same five rounds. |
| 5:40 | Settings: day / night | Both themes from one set of tokens. |
| 5:55 | End on the globe | |

Tips: do one dry run first; keep the cursor slow; turn off notifications on the laptop; record in one take per segment and join them.
