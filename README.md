# Bulk Pantry Manager (v0)

## Requirements
- Node.js 20+

## Setup
```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
```

## Run
```bash
npm run dev
```
Open http://localhost:3000

Demo login:
- email: `demo@pantry.local`
- password: `demo1234`

## Test
```bash
npm run test
```
