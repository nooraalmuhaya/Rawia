# Online Circles: setup

The game works without this. Online Circles appear once a Supabase project is connected.

1. Create a project at supabase.com.
2. In **Authentication > Sign In / Providers**, turn on **Allow anonymous sign-ins**.
3. In the **SQL Editor**, run `migrations/20261217000000_online_circles.sql` once,
   then `migrations/20261219000000_world_presence.sql` once. The second one lets Circle
   members see each other walk in the shared Al-Jar world.
   (`impact.sql` is separate and optional. It is not needed for Circles.)
4. In **Realtime > Settings**, turn off **Allow public access**. The game only uses private channels.
5. Copy `.env.example` to `.env` and fill in the project URL and the **publishable** key.
   Set the same two variables in your hosting. Never use the service-role or secret key here.
6. Run `npm run build` and deploy `web-build`. `Rawiya-Phaser.html` has no Supabase client, so it stays offline.

Anonymous sign-ins are limited per hour for each IP address. If a whole room joins from one
network, raise the limit in **Authentication > Rate Limits** first. Supabase also recommends
turning on CAPTCHA for public launches; the game does not support that yet.

## Tests

```
cd supabase/test
npm install
npm test
```

`circle.sql.test.mjs` runs the migration on a real local Postgres. `circle.browser.test.mjs`
plays with five browsers against a small stand-in for Supabase's sign-in and Realtime.
Neither one replaces a check on your own project.

When a mission is added or a reward changes, run `node rewards.mjs` and update the
`circle_rewards` rows in a new migration.
