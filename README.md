# Moneystack

Expense tracker web app. Add expenses, add categories as you go, and see what you've spent so far.

Built with Next.js, TypeScript, Postgres (Neon), Drizzle and Tailwind with shadcn/ui.

## Run it locally

You need Node.js 22 or later and a [Neon](https://neon.com) project.

1. Run `npm install`.
2. Run `npx neon@latest login` and sign in to Neon.
3. Run `npx neon@latest link --project-id <your-project-id> -y`. It links this folder to your project and saves the database connection string to `.env`. Git ignores both files it writes, so the connection string stays out of the repository.
4. Run `npm run db:migrate`. It creates any tables that are missing.
5. Run `npm run dev` and open http://localhost:3000.

The `production` branch in Neon holds your real data. To try something out on a separate copy, run `npx neon@latest checkout <name> --create`. To use a different Postgres database, copy `.env.example` to `.env.local` and set `DATABASE_URL`.

## Before you put it online

The app has no sign-in. Anyone who can open its address can read, add, change and delete expenses, so put it behind access protection before you deploy it.

## Scripts

- `npm test` runs the unit tests.
- `npm run typecheck` and `npm run lint` check the code.
- `npm run db:generate` writes a migration after you change `src/db/schema.ts`.
