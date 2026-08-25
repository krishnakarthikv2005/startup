# InnovateGov — Startup Public Procurement & Pilot Orchestrator

## Overview

A production-ready MVP platform connecting Government Departments posting municipal challenges with DPIIT-registered startups. The platform covers the full lifecycle: AI-powered matching → sandbox pilot with milestone tracking → escrow-simulated fund release → pre-vetted scale catalog.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router), TypeScript |
| Styling | Tailwind CSS + Shadcn/UI |
| Icons | Lucide React |
| ORM | Prisma |
| Database | PostgreSQL + pgvector |
| Auth | NextAuth.js (Credentials + JWT) |
| AI | Google Gemini API (gemini-1.5-flash) |
| State | React hooks + Server Actions |
| Charts | Recharts |

---

## Project File Structure

```
innovategov/
├── prisma/
│   └── schema.prisma                  # Full data model
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                   # Landing page
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/
│   │   │   ├── layout.tsx             # Shared dashboard shell
│   │   │   ├── page.tsx               # Role-routed home
│   │   │   ├── challenges/
│   │   │   │   ├── page.tsx           # Challenge feed (startup view)
│   │   │   │   ├── new/page.tsx       # Challenge creation wizard (govt)
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx       # Challenge detail
│   │   │   │       └── apply/page.tsx # Application form
│   │   │   ├── pilots/
│   │   │   │   ├── page.tsx           # Pilot list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx       # Pilot + milestone timeline
│   │   │   ├── matcher/page.tsx       # AI matcher (govt officer)
│   │   │   ├── catalog/page.tsx       # Pre-vetted scale catalog
│   │   │   └── escrow/page.tsx        # Fund ledger view
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── challenges/
│   │       │   ├── route.ts           # GET list, POST create
│   │       │   └── [id]/route.ts      # GET, PATCH, DELETE
│   │       ├── proposals/
│   │       │   └── route.ts           # POST apply
│   │       ├── pilots/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── milestones/route.ts    # GET, POST milestone
│   │       │       └── milestones/[mid]/route.ts # PATCH (approve/reject)
│   │       └── ai/
│   │           └── match/route.ts     # Gemini embedding + cosine match
│   ├── components/
│   │   ├── ui/                        # Shadcn primitives
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TopBar.tsx
│   │   │   └── RoleBadge.tsx
│   │   ├── challenges/
│   │   │   ├── ChallengeCard.tsx
│   │   │   ├── ChallengeWizard.tsx
│   │   │   └── ChallengeDetail.tsx
│   │   ├── pilots/
│   │   │   ├── MilestoneTimeline.tsx
│   │   │   ├── MilestoneSubmitForm.tsx
│   │   │   └── MilestoneApprovalCard.tsx
│   │   ├── matcher/
│   │   │   └── StartupMatchCard.tsx
│   │   ├── catalog/
│   │   │   └── CatalogGrid.tsx
│   │   └── dashboard/
│   │       ├── StatCard.tsx
│   │       └── ActivityFeed.tsx
│   ├── lib/
│   │   ├── prisma.ts                  # Prisma client singleton
│   │   ├── auth.ts                    # NextAuth config
│   │   ├── gemini.ts                  # Gemini API wrapper
│   │   ├── embeddings.ts              # Vector embedding + cosine similarity
│   │   └── escrow.ts                  # Ledger logic
│   └── types/
│       └── index.ts                   # Shared TypeScript types
├── tailwind.config.ts
├── next.config.ts
└── .env.example
```

---

## Proposed Changes

### 1. Project Bootstrap

#### [NEW] Next.js app with TypeScript + Tailwind + Shadcn
- Run `create-next-app` with TS, Tailwind, App Router
- Install Shadcn, Prisma, NextAuth, Gemini SDK, Recharts, Lucide

---

### 2. Database Layer

#### [NEW] [`schema.prisma`](file:///c:/Users/Krish/Desktop/startup/prisma/schema.prisma)

Full Prisma schema with:
- `User` (role enum: GOVT_OFFICER, STARTUP_FOUNDER, ADMIN_AUDITOR)
- `DeptProfile` (department name, ministry, jurisdiction)
- `StartupProfile` (DPIIT ID, TRL level, domain tags, verification status)
- `Challenge` (RFP text, budget cap, pilot duration, vector embedding stored as Float[])
- `Proposal` (startup → challenge application, AI match score)
- `Pilot` (lifecycle status, total budget, links to proposal)
- `Milestone` (name, due date, amount, status, proof URL, feedback)
- `EscrowLedger` (transaction log per milestone payout)

---

### 3. Auth & Roles

#### [NEW] `src/lib/auth.ts` — NextAuth with credentials, JWT strategy, role in token

---

### 4. AI Matching Layer

#### [NEW] `src/lib/gemini.ts` — Gemini `text-embedding-004` model for vector generation

#### [NEW] `src/lib/embeddings.ts` — Cosine similarity ranking function

#### [NEW] `src/app/api/ai/match/route.ts` — Endpoint accepting challengeId, returns top-3 startup matches with scores

---

### 5. API Routes

#### [NEW] `src/app/api/challenges/route.ts` — CRUD + semantic search

#### [NEW] `src/app/api/pilots/[id]/milestones/route.ts` — Submit milestone proof

#### [NEW] `src/app/api/pilots/[id]/milestones/[mid]/route.ts` — Approve/Reject + trigger escrow release

---

### 6. Dashboard UI

#### [NEW] `src/components/layout/Sidebar.tsx` — Role-aware navigation

#### [NEW] `src/app/dashboard/page.tsx` — Role-routed stat cards + activity feed

#### [NEW] `src/app/dashboard/challenges/new/page.tsx` — Multi-step challenge wizard

#### [NEW] `src/app/dashboard/matcher/page.tsx` — AI matcher with startup compatibility score cards

#### [NEW] `src/app/dashboard/pilots/[id]/page.tsx` — Milestone timeline with submission + approval workflow

#### [NEW] `src/app/dashboard/catalog/page.tsx` — Searchable pre-vetted innovation catalog grid

#### [NEW] Landing page `src/app/page.tsx` — Hero + feature highlights

---

## Verification Plan

### Automated
- `prisma db push` to validate schema
- `npm run build` to ensure zero TypeScript errors

### Manual
- Login as GOVT_OFFICER → Create challenge → Run AI matcher → See top-3 startups
- Login as STARTUP_FOUNDER → Browse challenges → Apply with DPIIT ID → View pilot timeline
- Approve milestone → Verify escrow ledger entry created
- Completed pilot appears in Scale Catalog

---

## Open Questions

> [!IMPORTANT]
> **API Keys**: The Gemini API key will need to be provided via `.env`. A placeholder is used in `.env.example`. Should a mock fallback be used when no key is present?

> [!IMPORTANT]
> **Database**: Since this is a local MVP, should we use a local PostgreSQL instance or a Supabase cloud project? pgvector must be enabled.

> [!NOTE]
> **Auth Provider**: Using Credentials-based auth with hashed passwords (bcrypt) for the MVP. OAuth (Google) can be added later.

> [!NOTE]
> **Escrow**: Implementing as an idempotent backend ledger (not actual smart contracts) for MVP. Each approved milestone creates a signed EscrowLedger entry.
