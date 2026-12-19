# Rawiya

Rawiya is a bilingual (Arabic and English) neighbourhood adventure game. Players learn through short missions, then carry out a good deed with their Circle. Sponsors fund that work, and a charity shows what was delivered.

All funding in this version is simulated. No real money moves, and the demo sign-in has no passwords.

## Run it

You need Node 24.

```
npm install
npm run dev          # local web version
npm run standalone   # builds one offline file, ../Rawiya-Phaser.html
npm test             # all rule and page tests
```

The offline file opens in any modern browser with a double-click. Use it for the demo if the venue's internet is unreliable.

Browser tests: `npx playwright install chromium`, then `npm run test:browser`. To use an installed Edge instead, set `CHROME_CHANNEL=msedge`.

## How to demo in 3 minutes

**Before you go on stage.** On the main menu, choose your language with the button at the top. Press **Demo sign-in**, then **Load demo**. You get the campaign *Knowledge for Good* (RM 5,000, 500 seats), three Circles, and confirmed activities with receipts. Your own saved games are not touched. Practise step 1 once, then press **Start the demo again** to reset everything.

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

### Puzzle answers

- **Pipes:** turn each dry pipe until the blue water reaches the basin.
- **Jars:** clinic 5, school 3, bakery 2.
- The theme challenge changes every Monday, so check it on the day.

### If you are short of time

Finish the mission before you go on stage and start at **Answer the challenge** (**My Impact**, then **Open Weekly Impact**).

### Questions you may get

- **Is the money real?** No. Every funding screen says "Simulated, no real money".
- **Can a campaign overspend?** No. Milestone bonuses also stop at the campaign's limit.
- **When do milestone bonuses open?** When enough people have taken part in confirmed activities. *Knowledge for Good* opens its first bonus at 250 of 500 people, so you will not see it open in this demo.
- **Is the sign-in secure?** No. It shows what each role can do on one device. A live version needs real accounts.

## AI-assisted development

This project was developed with AI assistance. OpenAI Codex was used to help write and review code. All AI-generated output was reviewed and edited by the project author.
