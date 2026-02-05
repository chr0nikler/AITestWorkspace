# Pantry SaaS (single-user prototype)

This is a minimal SaaS-style prototype for managing a pantry and linking it to your real recipes.

## Features

- Define pantry items and mark them as **essential**, **nice to have**, **luxury**, or **unsure**.
- Capture your recipes and classify them as **go-to**, **regular**, **occasional**, or **once in a blue moon**.
- Simple planner view that surfaces your essentials next to your go-to recipes.
- Single-user, no authentication. Data is stored in a local SQLite database.

## Tech stack

- Next.js (App Router) + TypeScript
- Prisma + SQLite
- Tailwind CSS

## Getting started

```bash
cd pantry-sass
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev
```
