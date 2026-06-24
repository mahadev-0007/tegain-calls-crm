# Tegain CRM

Lead management and follow-up dashboard for Tegain AI Calls. Built with Next.js and Supabase.

## Features

- **Today's Follow-ups** — See overdue, due today, and upcoming activities at a glance
- **Lead Management** — Track 300+ leads with stages, packages, and assignment
- **Activity Tracking** — Schedule follow-ups, demos, quotes; complete with outcomes
- **Sheet Import** — Upload Meta Ads exports (.xlsx/.csv) with column mapping
- **Pipeline Kanban** — Drag leads between stages; auto-creates follow-up activities
- **Automation Rules** — System creates activities on new leads, quote sent, no response

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run the database migration

In the Supabase SQL Editor, run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

### 3. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase → Project Settings → API.

### 4. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign up, and start importing leads.

## Packages (pre-seeded)

| Package       | Price   |
|---------------|---------|
| Starter Pack  | ₹4,999  |
| Growth Pack   | ₹12,499 |
| Business Pack | ₹27,999 |

## Workflow

1. **Import leads** from Meta Ads spreadsheet → each gets an "initial contact" activity for today
2. **Open dashboard** → see who to follow up (overdue first, then today)
3. **Complete activity** → log outcome, change stage, schedule next follow-up
4. **Lead says "call Monday"** → add activity with due date Monday
5. **Quote sent** → move to "Quote Sent" stage → system auto-creates check-in after 3 days

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/     # Main CRM pages
│   └── login/           # Auth
├── components/          # UI components
├── lib/
│   ├── actions/         # Server actions
│   ├── queries/         # Data fetching
│   └── import/          # Spreadsheet parser
└── types/               # TypeScript types
```