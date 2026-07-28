# PROJECT MAP — DTR Souss Massa Football

## [TECH_STACK]

| Layer | Technology | Version |
|-------|-----------|---------|
| **Runtime** | Node.js | >= 18 |
| **Backend Framework** | NestJS | ^10.3 |
| **ORM** | Prisma | ^6.19 |
| **Database** | SQLite (dev) / PostgreSQL 16 (prod) | — |
| **Auth** | Passport + JWT + bcrypt | — |
| **Web** | Next.js 14 (App Router) | ^14.1 |
| **i18n** | next-intl | ^3.5 |
| **CSS** | Tailwind CSS | ^3.4 |
| **Mobile** | Expo / React Native | ~50.0 |
| **Mobile DB** | expo-sqlite | ~13.2 |
| **Testing** | Jest + Supertest | ^29.7 |

## [ARCHITECTURE]

```
dtr-souss-massa-football/
├── backend/                    # NestJS API (port 3000)
│   ├── prisma/
│   │   ├── schema.prisma       # 21 models
│   │   ├── seed.ts             # Seed data
│   │   └── dev.db              # SQLite DB (auto-created)
│   ├── uploads/                # File uploads (local storage)
│   └── src/
│       ├── prisma/             # PrismaModule (global)
│       ├── roles/              # GET /api/roles
│       ├── auth/               # JWT + RBAC + Scope guards
│       ├── users/              # User CRUD (admin)
│       ├── seasons/            # Season CRUD (admin)
│       ├── regions/            # Region CRUD
│       ├── clubs/              # Club CRUD
│       ├── competitions/       # Comp + Groups + Matches + Results + Standings
│       ├── activities/         # Parallel activities + participants
│       ├── players/            # Player scouting + evaluations + media
│       ├── national-teams/     # Teams + Staff + Events + Programs
│       ├── documents/          # Administrative documents
│       ├── media/              # Polymorphic media + file upload
│       ├── sync/               # Offline-first sync (pull/push)
│       ├── calendar/           # Aggregated calendar
│       └── public/             # Public read-only endpoints
│
├── web/                        # Next.js 14 (port 3001)
│   └── src/
│       ├── components/         # Modal, FormField, Badge
│       ├── lib/                # api.ts (all endpoints), auth-context, roles
│       ├── messages/           # ar.json, fr.json
│       └── app/[locale]/
│           ├── login/          # Login form
│           ├── public/         # Standings, matches, calendar (no auth)
│           └── dashboard/      # Protected CRUD pages
│               ├── page.tsx            # Stats + quick links
│               ├── layout.tsx          # Role-based sidebar
│               ├── seasons/            # CRUD
│               ├── competitions/       # CRUD + groups + matches + standings
│               ├── activities/         # CRUD + participants
│               ├── players/            # CRUD + evaluations + detail view
│               ├── national-teams/     # CRUD + roster + staff + events + programs
│               ├── documents/          # CRUD
│               ├── calendar/           # Calendar list
│               ├── users/              # User management
│               └── regions-clubs/      # Region/club management
│
├── mobile/                     # Expo React Native
│   └── src/
│       ├── screens/            # Login, Matches+Result, Competitions, Players, Activities, NationalTeams
│       └── lib/                # api, auth, database, sync-manager
│
└── data-import/                # (placeholder)
```

## [ORPHANS & PENDING] — جميعها مكتملة ✅
- [x] **Seed data** — roles, regions, clubs, users
- [x] **Web: Shared components** — Modal, FormField
- [x] **Web: Competitions CRUD** — Full CRUD with groups, teams, matches, results, standings
- [x] **Web: Activities CRUD** — Full CRUD with participants
- [x] **Web: Players CRUD** — Full CRUD with evaluations, detail view, filters
- [x] **Web: National Teams CRUD** — Full CRUD with roster, staff, events, programs
- [x] **Web: Documents CRUD** — Full CRUD
- [x] **Web: Seasons CRUD** — Full CRUD
- [x] **Web: Dashboard homepage** — Stats + quick links
- [x] **Web: Admin: Users management** — CRUD
- [x] **Web: Admin: Regions & Clubs** — CRUD
- [x] **Web: Dashboard sidebar** — Role-based links
- [x] **Backend: Roles endpoint** — `GET /api/roles`
- [x] **Backend: Seasons module** — CRUD
- [x] **Backend: File upload** — Local storage + `POST /api/media/upload-file`
- [x] **Backend: Static files** — `/uploads/*` served by NestJS
- [x] **Mobile: Competitions/Players/Activities/NationalTeams screens** — Added
- [x] **Mobile: Tab navigation** — Bottom tabs for all sections
