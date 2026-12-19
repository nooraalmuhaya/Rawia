# Rawiya (راوية)

Rawiya is a bilingual (Arabic/English) educational neighbourhood game that turns learning into real-world community action.

![Rawiya — Al-Jar world](docs/screenshots/aljar-world.png)

| My Impact | Documented delivery |
|---|---|
| ![My Impact](docs/screenshots/my-impact.png) | ![Report and delivery](docs/screenshots/report-delivery.png) |

## What it is

Players explore Al-Jar, complete short story-driven missions, and learn practical values (water stewardship, fairness, care for community). Each completed mission feeds a **weekly community theme**. Players then turn what they learned into an idea, vote as a Circle, do the activity, and submit proof. Organisers confirm the work, charities document delivery, and sponsors see transparent impact reports.

**The loop:** Learn → Apply → Share → Collaborate → Documented Impact.

## Why it matters

- Makes learning actionable: lessons end with a real community deed, not just a score.
- Builds teamwork: Circles propose, vote, and act together (max 5 members).
- Creates trust: evidence, organiser confirmation, and charity receipts before funding is counted.
- Protects privacy: sponsor reports show impact totals/evidence, not people’s names.

## How the demo works (3 minutes)

All funding in this version is **simulated (no real money moves)**. Demo sign-in has no passwords.

### Before you go on stage
On the main menu, choose language. Press **Demo sign-in**, then **Load demo**. This loads the campaign *Knowledge for Good* (RM 5,000, 500 seats), three Circles, and confirmed activities with receipts. Your own saved games are not touched. Press **Start the demo again** to reset.

| Time | Step | Who | Do this | Say this |
|---|---|---|---|---|
| 0:00 | **1. Learn** | Amal, player | Press **Amal**, then **Choose a mission**. Open Al-Ard and start *Bring the Water Home*. | "A mission in the game counts toward this week's real theme." |
| 0:45 | | | On the result, point to the sponsor funding it added. Press **See this week's theme**, then **Answer the challenge** once. | "Learning adds to sponsor funding. It waits until an organiser confirms the Circle's activity." |
| 1:00 | **2. Apply** | Amal | Press **Next: Apply**, type an idea, and press **Share my idea**. | "Each person turns the lesson into an action." |
| 1:10 | **3. Share** | Amal | Vote for Badr's idea, the shared pot of food. Press **Start the top idea**. | "The Circle decides together." |
| 1:20 | **4. Collaborate** | Amal | Press **Use a sample picture**. Fill in what you did, how many helped, how many benefited, and a note. Press **Mark as done and send**. | "They did it, and this is their evidence." |
| 1:45 | **5. Documented impact** | Huda, organiser | Press **Switch user**, then **Huda**. Show the locked report. | "Huda belongs to this Circle, so she cannot approve it." |
| 1:55 | | Faris, organiser | Press **Switch user**, then **Faris**, then **Confirm activity**. | "Someone independent confirms, and that unlocks the funding." |
| 2:10 | | Mariam, charity | Switch to **Mariam**. Press **Add the receipt** on the top row, then **Use a sample picture**, then **Save receipt and mark as delivered**. | "The charity shows what was delivered, with the amount and date." |
| 2:30 | **6. Sponsor report** | Daniel, sponsor | Switch to **Daniel**. Scroll through people reached, photos and receipts. Press **Download monthly report**. | "The sponsor sees evidence, never people's names." |

Finish on the report. **Leave the demo** brings your own saved games back.

## Roles

- **Player (Circle member):** learns, proposes ideas, votes, completes activities, uploads proof.
- **Organiser:** confirms activity reports (cannot confirm their own Circle).
- **Charity:** records delivery/receipt evidence.
- **Sponsor:** funds campaigns and views aggregated impact reports.

## What is real vs. simulated

- Real: gameplay, missions, Circle decisions, evidence flow, role permissions, bilingual UI.
- Simulated: money/funding amounts, demo accounts, receipts in demo mode.
- No real money moves. A live version needs real authentication and payment/verification integrations.

## Tech

- Phaser 3 + Vite web app (Arabic/English), offline standalone build supported.
- Supabase (optional/live mode): Auth, Postgres/RLS, RPCs for Circle actions, Realtime channels for online Circles/shared world.
- Local/demo mode works without backend.

## Run it

You need Node 24.

```bash
npm install
npm run dev          # local web version
npm run build        # production web build (web-build/)
npm run standalone   # builds one offline file, ../Rawiya-Phaser.html
npm test             # rule and page tests
```

The offline file opens in any modern browser with a double-click (useful when venue internet is unreliable).

Browser tests: `npx playwright install chromium`, then `npm run test:browser`. To use installed Chrome instead, set `CHROME_CHANNEL=chrome`.

## Puzzle answers (demo)

- **Pipes:** turn each dry pipe until the blue water reaches the basin.
- **Jars:** clinic 5, school 3, bakery 2.
- The theme challenge changes every Monday, so check it on the day.

## Short on time

Finish the mission before going on stage and start at **Answer the challenge** (**My Impact**, then **Open Weekly Impact**).
