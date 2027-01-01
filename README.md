# Moneystack

Expense tracker web app. Add expenses, add categories as you go, and see what you've spent so far.

Built with Next.js, TypeScript, Postgres (Neon), Drizzle and Tailwind with shadcn/ui.

## Run it locally

You need Node.js 22 or later and a Postgres database, such as a free one from [Neon](https://neon.com).

1. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
2. Run `npm install`.
3. Run `npm run db:migrate` to create the tables and the starter categories.
4. Run `npm run dev` and open http://localhost:3000.

## Before you put it online

The app has no sign-in. Anyone who can open its address can read and add expenses, so put it behind access protection before you deploy it.

## Scripts

- `npm test` runs the unit tests.
- `npm run typecheck` and `npm run lint` check the code.
- `npm run db:generate` writes a migration after you change `src/db/schema.ts`.
