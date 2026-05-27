# Finstein

An AI-assisted personal finance Telegram bot for helping families understand spending, track financial habits, and get practical finance guidance.

## Overview

Finstein is a TypeScript Telegram bot built with `grammy`, Prisma, and AI model SDKs. The project is aimed at turning day-to-day finance data into conversational insights and lightweight recommendations.

The repository is structured as a backend bot application rather than a web UI. It includes database tooling, TypeScript build scripts, and tests.

## Features

- Telegram bot interface powered by `grammy`
- AI-assisted finance guidance workflow
- Prisma-based database layer
- Scheduled jobs support through `node-cron`
- Spreadsheet processing support through `xlsx`
- Type-safe validation with `zod`
- Vitest test setup

## Tech Stack

- Node.js 22+
- TypeScript
- grammy
- Prisma
- OpenAI SDK
- Anthropic SDK
- Vitest

## Getting Started

Install dependencies:

```bash
npm install
```

Generate Prisma client:

```bash
npm run db:generate
```

Run database migrations or push the schema, depending on your local setup:

```bash
npm run db:migrate
# or
npm run db:push
```

Start development mode:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## Configuration

This project expects environment variables for the Telegram bot, database, and AI providers. Keep real tokens in a local `.env` file and do not commit secrets.

Typical configuration includes:

```text
DATABASE_URL=
TELEGRAM_BOT_TOKEN=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

## Status

Work in progress. The project is suitable as a portfolio item after adding a sanitized `.env.example`, a clearer architecture section, and a short demo flow.

## License

No license has been selected yet.