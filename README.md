<div align="center">

# Rawiya · راوية

**Learn together. Act together. Unlock good you can trace.**

A story game in Arabic and English that turns Islamic learning into real community action, funded by sponsors and traced to delivery.

[Play it](#play-it) · [How to play](#how-to-play) · [3-minute demo](#the-3-minute-demo) · [For sponsors](#for-sponsors) · [For developers](#for-developers)

</div>

![The Rawiya home screen: two young people look out over a lantern-lit riverside neighbourhood at sunset](docs/images/home.jpg)

> **This is a working prototype.** All sponsors, charities and funding in it are simulated. No real money moves.

## What is Rawiya?

Most learning apps end with a score. Rawiya ends with a neighbour being helped.

You explore a living neighbourhood, meet its people, and solve story missions about kindness, honesty, knowledge and caring for the earth. Then you and up to four friends or family members, your **Circle**, turn that week's lesson into a good deed in real life.

When an independent organiser confirms what you did, a sponsor's contribution unlocks. A charity then records the delivery with a receipt.

```mermaid
flowchart LR
    A["1 · Learn<br/>Play missions"] --> B["2 · Apply<br/>Suggest an action"]
    B --> C["3 · Share<br/>Vote as a Circle"]
    C --> D["4 · Collaborate<br/>Do it and send evidence"]
    D --> E["5 · Documented impact<br/>Confirmed, funded, delivered"]
```

### What makes it different

- **Answers alone don't release sponsor money.** In a campaign, funding stays locked until someone outside the Circle confirms a real activity.
- **You can follow the contribution.** Each one shows who confirmed it, when it was released, when it was delivered, and its receipt.
- **Learners become teachers.** In the Legacy Challenge, Circles write stories and questions for other Circles to review and play.
- **Sponsors get evidence, not names.** Reports contain totals, photos and receipts, never player names.

## Play it

You need [Node.js 24](https://nodejs.org).

```bash
git clone https://github.com/nooraalmuhaya/Rawia.git
cd Rawia
npm install
npm run dev
```

Open the address shown in the terminal, usually **http://localhost:5173**.

| I want to… | Do this |
|---|---|
| Start my own adventure | Press **New Journey** |
| See the whole system with sample data | Open **http://localhost:5173/#showcase** |
| Play without internet | Run `npm run standalone`, then double-click `Rawiya-Phaser.html` in the folder above the project |

The game starts in Arabic. Use the language button at the top to switch to English.

## How to play

### Your first five minutes

1. Press **New Journey** and choose to play alone or with a Circle.
2. Pick your character and enter a name.
3. Walk to the **gold quest marker** and press **E**.
4. Listen to your neighbour, then solve the challenge.
5. Collect your rewards and follow the marker to the next story.

Progress saves automatically in your browser.

### Controls

| Action | Keyboard | Touch or mouse |
|---|---|---|
| Walk | **WASD** or arrow keys | Tap a path |
| Run | Hold **Shift** | |
| Talk or interact | **E** or **Enter** | Tap the on-screen prompt |

### Three worlds to explore

![The Journey screen, with Al-Jar unlocked and Al-Ilm and Al-Ard still locked](docs/images/journey.jpg)

| World | What it's about | Missions | How to open it |
|---|---|---|---|
| **Al-Jar**, the Neighbourhood of Kindness | Neighbours, adab (good manners) and community care | 10 | Open from the start |
| **Al-Ilm**, the City of Knowledge | Seerah (the Prophet's ﷺ life), heritage and careful thinking | 4 | 2 chapters, 60 progress points, and *The Hammer After Midnight* |
| **Al-Ard**, the Living Oasis | Water, planting and caring for the earth | 5 | 3 chapters, 100 progress points, and *The Hammer After Midnight* |

Missions mix dialogue, questions and puzzles: sort, match, share fairly, put in order, or turn the pipes until the water runs. The main story also has 6 chapters and 12 side jobs.

### What you earn

| Reward | What it does |
|---|---|
| **XP** | Raises your level and helps open new worlds. It is never spent. |
| **Circle points** | Move your whole Circle towards a **Harvest**. |
| **Diamonds** | Mark your best work, such as hard challenges. |
| **Hearts** | Are your energy. A wrong answer in a neighbourhood challenge costs one, and solving a challenge gives one back. |

### From playing to giving

![The My Impact screen, with projects open for votes and a funding bar for each](docs/images/impact.jpg)

There are two ways your Circle creates impact. Find both under **My Impact**.

**Harvests: play together, then choose a cause.** When your Circle has enough points, a Harvest opens. Everyone has 48 hours to vote for clean water wells, food packs, flood relief, community support or green spaces.

| Circle size | Points needed | Simulated funding released |
|---|---|---|
| 1 | 120 | RM 60 |
| 2 | 220 | RM 90 |
| 3 | 320 | RM 120 |
| 4 | 420 | RM 150 |
| 5 | 500 | RM 180 |

**Weekly Impact: take the lesson outside.** A new theme starts every Monday, such as kindness to neighbours or honesty in trade. Your Circle follows the five steps above, and the sponsor's contribution unlocks once an organiser confirms your activity.

### Playing as a Circle

- **On one device:** share the screen and take turns. No setup needed.
- **Online:** each person joins from their own device with a six-character code, with no email or password. This needs a one-time [Supabase setup](supabase/README.md).

## The 3-minute demo

### Before you present

1. Open **http://localhost:5173/#showcase** and press **English**.
2. Press **Start the demo again**. This resets the demo and switches the names to English.
3. Press **Amal → Choose a mission → Al-Ard → Bring the Water Home**, and start it.
4. Solve the pipe puzzle, then stop at the jars puzzle. Leave that screen open.

The demo has a RM 5,000 campaign with 500 seats, three Circles, and activities with receipts. Your own saved games are not touched.

### On stage

| Time | Who | Do this | What it shows |
|---|---|---|---|
| 0:00 | **Amal**, player | Share the jars: clinic **5**, school **3**, bakery **2**. Press **Check**. | Learning through play |
| 0:30 | | Point to **Sponsor funding added**, then press **See this week's theme**. Answer one challenge. | Funding is earned, but still locked |
| 0:55 | | Press **Next: Apply**, type an idea, then **Share my idea**. | A lesson becomes an action |
| 1:07 | | Vote for Badr's idea, then press **Start the top idea**. | The Circle decides together |
| 1:17 | | Press **Use a sample picture**, fill in the report, then **Mark as done and send**. | Evidence of a real activity |
| 1:40 | **Huda**, organiser | Press **Switch user**, then **Huda**. | She can't approve her own Circle |
| 1:52 | **Faris**, organiser | Switch to **Faris**, then press **Confirm activity**. | Independent approval unlocks RM 180 |
| 2:03 | **Mariam**, charity | Switch to **Mariam**. On the **RM 180** row, press **Add the receipt**, **Use a sample picture**, then **Save receipt and mark as delivered**. | The delivery is recorded |
| 2:20 | **Daniel**, sponsor | Switch to **Daniel**. Scroll through the results, then press **Download monthly report**. | Impact a company can measure |

**Tips**

- The RM 180 row is the **last** one. The row above it belongs to another Circle.
- The weekly theme and its challenge change every Monday, so practise on the day.
- If the venue's internet is unreliable, open the offline file and add `#showcase` to the end of its address.

There is also a 9-slide [pitch deck](pitch/index.html) with its own [script](pitch/SCRIPT.md).

## For sponsors

Companies don't fund quiz questions. They fund communities that learn, act and can show the result.

| A CSR manager asks | Rawiya answers with |
|---|---|
| What problem am I helping to solve? | A campaign with a clear goal and theme |
| Who will I reach? | Participants, grouped as families, youth, students and community groups |
| How much will I spend? | A hard cap that bonuses cannot pass |
| Did it make a difference? | Challenges completed, retention, confirmed activities and people who benefited |
| How do I prove it? | A ledger of confirmations, deliveries and receipts, with a downloadable monthly report |

**How contributions grow.** The sponsor sets an amount for each step. In the demo campaign, that is RM 5 for each learning challenge, RM 40 when the Circle shares its ideas, and RM 120 for the activity. Bonuses open as more people take part.

### Who does what

| Role | What they do |
|---|---|
| **Players** | Learn, choose an action and carry it out together |
| **Organisers**, such as mosques and universities | Confirm activities, but never for their own Circle |
| **Charities** | Deliver the support and attach the receipt |
| **Sponsors** | Create campaigns and follow the results |

### Planned business model

Rawiya would earn from campaign management fees and from subscriptions for institutions such as universities and mosques. Charity money would always stay separate from that income.

## What is real and what is simulated

| Part | Status |
|---|---|
| Game, missions, Circles and voting on one device | Working |
| Evidence, confirmation, receipts and sponsor report | Working, with demo data |
| Online Circles | Built, but need your own Supabase project |
| Sponsors, charities and money | Simulated |
| Demo sign-in | Shows each role. It has no passwords and is not secure. |
| Learning content | References are cited in the game. Weekly lessons are still marked **Content under review** until a qualified reviewer approves them. |

## For developers

Built with [Phaser 3](https://phaser.io), plain JavaScript and TypeScript, [Vite](https://vite.dev), and optional [Supabase](https://supabase.com) for online Circles.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local web version |
| `npm run build` | Builds the website into `web-build/` |
| `npm run standalone` | Builds the single offline file, `../Rawiya-Phaser.html` |
| `npm test` | Runs the rule and page tests |
| `npm run test:browser` | Plays the game in a real browser. Run `npm run standalone` first. |

Browser tests need Chromium: `npx playwright install chromium`. To use an installed Edge instead, set the environment variable `CHROME_CHANNEL=msedge`.

```
dist/        Game source: worlds, missions, Circles, impact and sponsor console
  art/       Illustrations and sprites
  voice/     Character voices in Arabic and English
src/         Movement, map and offline drawing, in TypeScript
supabase/    Online Circles: database, privacy rules and tests
pitch/       Pitch deck and script
tools/       Voice recording tools
legacy/      Earlier versions
```

> `dist/` is the game's source code, so don't delete it. The one exception is `dist/engine.js`, which is built from `src/`.

## AI-assisted development

This project was developed with AI assistance. OpenAI Codex was used to help write and review code. All AI-generated output was reviewed and edited by the project author.

---

<div align="center">

**We don't just gamify Islamic learning. We turn collective learning into measurable community impact.**

</div>
