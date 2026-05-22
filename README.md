# 🌍 EcoTopia — Build a Sustainable Future

An interactive browser-based ecology idle/strategy game built with Next.js, TypeScript, Tailwind CSS, and PostgreSQL.

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+
- **PostgreSQL** running locally (default: `localhost:5432`)

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
# Edit .env and set DATABASE_URL if needed (default shown below)
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ecotopia?schema=public"

# 3. Push database schema (creates tables automatically)
npx prisma db push

# 4. Generate Prisma client
npx prisma generate

# 5. Start the dev server
npm run dev
```

Open **http://localhost:3000** — that's it! Everything runs through Next.js (frontend + API).

### Production Deployment

```bash
# Build for production
npm run build

# Start the production server
npm run start
```

The app binds to port 3000 by default. Use a reverse proxy (nginx, Caddy) to serve on port 80/443 with SSL.

### Database Config
The app expects PostgreSQL at `localhost:5432` with:
- **Database**: `ecotopia`
- **Username**: `postgres`
- **Password**: `postgres`

To change this, edit the `DATABASE_URL` in `.env`.

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | `postgresql://postgres:postgres@localhost:5432/ecotopia?schema=public` | PostgreSQL connection string |
| `JWT_SECRET` | No | Auto-generated | Secret key for signing JWT tokens. Set this in production! |

---

## 🎮 Game Features

- **5 Worlds** — Grasslands (Lv.1), Coral Seas (Lv.12), Arctic (Lv.22), Jungle (Lv.35), Volcanic (Lv.50)
- **28 Structures** — Solar panels, wind farms, coral nurseries, recycling centers, world-exclusive buildings and more
- **Building Upgrades** — Level 1–5 per structure with scaling costs and 80% production bonus per level
- **Prestige System** — Reset for permanent production multipliers (up to 5×)
- **Daily Challenges** — Seeded date-based challenges, enough pre-generated for 3+ months
- **Quiz Popups** — 110+ ecology questions with streak bonuses
- **3 Mini-Games** — Recycling sorter, pollution cleanup, tree planting (with early-end detection)
- **Interactive Tutorial** — 7-step animated walkthrough with auto-scroll (mobile-optimized)
- **Account System** — Register, login, auto-save (30s interval), user profiles with bios
- **Leaderboard** — Auto-submitted scores, clickable player profiles
- **Drag & Drop** — Place structures by dragging from the panel to the grid
- **Mobile-First** — Fully responsive design, 44px touch targets, compact HUDs
- **Legal Pages** — Terms of Service and Privacy Policy at `/terms` and `/privacy`

---

## 🏗 Architecture

### Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.1.6 |
| UI Library | React | 19.2.3 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| Animations | Framer Motion | 12.x |
| State Management | Zustand (with persist middleware) | 5.x |
| Database | PostgreSQL | Any |
| ORM | Prisma | 5.22 |
| Auth | JWT (httpOnly cookies) + bcryptjs | — |

### Project Structure

```
eco-game/
├── prisma/
│   ├── schema.prisma        # Database schema (User, LeaderboardEntry, GameSave)
│   └── seed.ts              # Optional DB seeder (admin account)
├── public/                  # Static assets
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── page.tsx         # Main game page (entry point)
│   │   ├── layout.tsx       # Root layout (viewport meta, fonts)
│   │   ├── globals.css      # Global styles + terrain CSS
│   │   ├── admin/
│   │   │   └── page.tsx     # Admin panel (user management dashboard)
│   │   ├── terms/
│   │   │   └── page.tsx     # Terms of Service page
│   │   ├── privacy/
│   │   │   └── page.tsx     # Privacy Policy page
│   │   └── api/             # API routes (see API Reference below)
│   ├── components/          # React UI components (see Component Map below)
│   ├── game/                # Core game logic
│   │   ├── data.ts          # Buildings, worlds, achievements, upgrades, quiz questions, events
│   │   ├── store.ts         # Zustand store (state + all game actions)
│   │   └── types.ts         # TypeScript interfaces (GameStateData, Tile, Building, etc.)
│   └── lib/                 # Server-side utilities
│       ├── prisma.ts        # Prisma client singleton
│       ├── auth.ts          # JWT sign/verify helpers
│       ├── admin.ts         # Admin account utilities (isAdmin, ensureAdminExists)
│       └── admin-auth.ts    # Admin middleware (requireAdmin)
├── .env                     # Environment variables
├── package.json
├── tsconfig.json
└── next.config.ts
```

### Data Flow

```
┌─────────────────┐      ┌──────────────┐      ┌────────────┐
│   Browser        │      │  Next.js API  │      │ PostgreSQL  │
│                  │      │   Routes      │      │             │
│  Zustand Store ◄─┼──────┤ /api/auth/me  ├──────► User table  │
│  (client state)  │      │ /api/auth/*   │      │ gameState   │
│        │         │      │ /api/admin/*  │      │ (JSON)      │
│        ▼         │      │ /api/leader.. │      │             │
│  localStorage    │      └──────────────┘      └────────────┘
│  (write-through  │
│   cache only)    │      Server DB is the source of truth.
└─────────────────┘      Client resets + loads from DB on every page load.
```

**State management strategy:**
- The **server database** is the single source of truth
- On every page load, `AuthGate` fetches `/api/auth/me` which returns the user's `gameState` from the DB
- `setUser()` resets the Zustand store to defaults, then applies the server state
- Zustand's `persist` middleware has `skipHydration: true` — localStorage is written to (for auto-save) but **never read on startup**
- Auto-save runs every 30 seconds via `AuthPanel`, writing the current state to the DB
- Admin changes via the admin panel take effect immediately on the user's next page load

---

## 📡 API Reference

All API routes use Next.js App Router route handlers. Auth is via httpOnly JWT cookies (`ecotopia-token`, 30-day expiry).

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register new user. Body: `{ username, password }`. Sets auth cookie. |
| `POST` | `/api/auth/login` | Login. Body: `{ username, password }`. Returns `{ userId, username, gameState }`. |
| `GET` | `/api/auth/me` | Get current session user + full gameState. Returns `{ user }` or `{ user: null }`. |
| `DELETE` | `/api/auth/me` | Logout — clears the auth cookie. |
| `POST` | `/api/auth/save-game` | Auto-save game state. Body: `{ gameState, ecoScore, level }`. |
| `GET` | `/api/auth/save-game` | Load game state from DB (alternative to `/me`). |
| `PATCH` | `/api/auth/profile` | Update user profile (bio). Body: `{ bio }`. |

### Admin (requires admin JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/users` | List all users (excludes admin). Returns stats extracted from gameState. |
| `GET` | `/api/admin/users/[userId]` | Get single user with full gameState. |
| `PATCH` | `/api/admin/users/[userId]` | Update user: username, password, bio, level, ecoScore, gameState (partial merge). |
| `DELETE` | `/api/admin/users/[userId]` | Delete user + their leaderboard entries and game saves. |

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET/POST` | `/api/leaderboard` | GET: top scores. POST: submit/update leaderboard entry. |
| `GET` | `/api/users/[username]` | Public user profile (username, bio, level, ecoScore, join date). |

---

## 🧩 Component Map

### Core Game Components

| Component | File | Description |
|-----------|------|-------------|
| `Grid` | `Grid.tsx` | The world grid — handles tile rendering, building placement (click + drag & drop), upgrade/remove modals with confirmation. |
| `BuildingPanel` | `BuildingPanel.tsx` | Sidebar panel showing available/locked structures. Supports drag-to-place. |
| `ResourceBar` | `ResourceBar.tsx` | Top bar displaying leaves, energy, research, eco score, XP bar. |
| `MetricsDashboard` | `MetricsDashboard.tsx` | Environmental metrics: CO₂, biodiversity, air, water, happiness. |
| `WorldSelector` | `WorldSelector.tsx` | Compact world tab bar for quick switching between unlocked worlds. |
| `WorldSelectionScreen` | `WorldSelectionScreen.tsx` | Full-screen world selection with terrain previews, sneak peeks, lock states. |
| `GameLoop` | `GameLoop.tsx` | Invisible component running the game tick (production, events, level-ups). |

### Feature Components

| Component | File | Description |
|-----------|------|-------------|
| `DailyChallenges` | `DailyChallenges.tsx` | Date-seeded daily challenges with reward claiming. |
| `QuizPopup` | `QuizPopup.tsx` | Random ecology quiz (110+ questions) with streak bonuses. |
| `MiniGames` | `MiniGames.tsx` | Container/launcher for the 3 mini-games with cooldown timers. |
| `RecyclingSorter` | `minigames/RecyclingSorter.tsx` | Drag recyclables into correct bins. |
| `PollutionCleanup` | `minigames/PollutionCleanup.tsx` | Click pollution particles to clean water. |
| `TreePlanting` | `minigames/TreePlanting.tsx` | Plant trees in a grid; ends early when all slots filled. |
| `UpgradesPanel` | `UpgradesPanel.tsx` | Purchase permanent upgrades (cost reduction, production boosts). |
| `PrestigePanel` | `PrestigePanel.tsx` | Prestige reset UI — sacrifice progress for permanent multiplier. |
| `Tutorial` | `Tutorial.tsx` | 7-step interactive tutorial with spotlight highlighting and auto-scroll. |

### System Components

| Component | File | Description |
|-----------|------|-------------|
| `AuthGate` | `AuthGate.tsx` | Login/signup form with password confirmation, terms checkbox, session check. |
| `AuthPanel` | `AuthPanel.tsx` | User dropdown menu, auto-save loop (30s), session validation. |
| `ProfileSettings` | `ProfileSettings.tsx` | User profile editor (bio, stats). |
| `LeaderboardPanel` | `LeaderboardPanel.tsx` | Leaderboard table with clickable player profiles. |
| `Notifications` | `Notifications.tsx` | Toast notification system for achievements, level-ups, events. |
| `ActiveEvents` | `ActiveEvents.tsx` | Displays active random events (storms, festivals, etc.). |
| `ProductionSummary` | `ProductionSummary.tsx` | Per-tick production breakdown by building type. |
| `StatsPanel` | `StatsPanel.tsx` | Detailed statistics (session stats, totals, achievements). |
| `AchievementsPanel` | `AchievementsPanel.tsx` | Achievement gallery with unlocked/locked states. |
| `InfoTooltip` | `InfoTooltip.tsx` | Reusable hover/click tooltip component. |

---

## 🗃 Database Schema

### User
The main user table. `gameState` is a JSON column storing the full client-side game state.

| Column | Type | Description |
|--------|------|-------------|
| `id` | `String` (CUID) | Primary key |
| `username` | `String` (unique) | 3–20 characters |
| `passwordHash` | `String` | bcrypt hash (cost 10) |
| `bio` | `String` | User bio (default: empty) |
| `ecoScore` | `Float` | Cached eco score for leaderboard queries |
| `level` | `Int` | Cached level for leaderboard queries |
| `gameState` | `Json?` | Full game state snapshot (see Game State below) |
| `createdAt` | `DateTime` | Account creation timestamp |
| `updatedAt` | `DateTime` | Last update timestamp |

### Game State (JSON)
The `gameState` JSON column stores:

```typescript
{
  worlds: Record<WorldId, Tile[][]>,  // Grid data for all 5 worlds
  currentWorld: WorldId,               // Active world
  resources: { leaves, energy, research, ecoScore },
  metrics: { co2Level, biodiversity, airQuality, waterPurity, happiness },
  level: number,                       // Player level (1–99)
  xp: number,                         // Current XP toward next level
  gridSize: number,                    // Current grid size (6, 8, 10, or 12)
  unlockedWorlds: string[],           // Explicitly unlocked worlds (from admin)
  prestigeLevel: number,              // Prestige tier (0–10)
  prestigeMultiplier: number,         // Production multiplier from prestige
  purchasedUpgrades: PurchasedUpgrade[],
  unlockedAchievements: string[],
  buildingCounts: Record<string, number>,
  totalBuildingsPlaced: number,
  totalLeavesEarned / totalEnergyEarned / totalResearchEarned: number,
  quizStreak / totalQuizCorrect / totalQuizAnswered: number,
  dailyChallengesCompleted: string[],
  showTutorial: boolean,
  tutorialStep: number,
  miniGameCooldowns: Record<string, number>,
}
```

### LeaderboardEntry
Auto-submitted scores. Multiple entries per player (historical).

### GameSave
Legacy save system (one save per player name). Kept for backward compatibility.

---

## 🔐 Admin Account

A hidden super-admin account is built into the system.

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `P4$$w0rd!Iv4n!` |

**Behavior:**
- **Auto-created** on first login attempt — no manual setup required
- **Invisible** — excluded from the leaderboard, user lists, and public profiles
- **Cannot be registered** — the signup endpoint rejects this username
- **Everything unlocked** — level 99, all worlds, 12×12 grid, max resources, prestige 10

### Admin Panel (`/admin`)

On login, the admin sees a choice: **"Admin Panel"** or **"Get into Game"**.

The admin panel provides:
- **User list** with search, sort, and key stats at a glance
- **Edit user** — change username, password, bio, level, resources, grid size, prestige, world access
- **Delete user** — removes user + all leaderboard entries and game saves (with confirmation)
- **Gift resources** — directly set leaves, energy, research, eco score
- **World access** — explicitly unlock worlds for users (independent of level)

All admin actions require confirmation ("Are you sure?") before execution.

To seed the admin account manually (optional):
```bash
npx prisma db seed
# or
npm run db:seed
```

---

## 🎮 Game Mechanics

### World Unlocking
Worlds unlock at specific levels OR can be explicitly unlocked by the admin via `unlockedWorlds`:

| World | Unlock Level | Theme |
|-------|-------------|-------|
| Grasslands | 1 (default) | Temperate meadows |
| Coral Seas | 12 | Underwater reefs |
| Arctic | 22 | Frozen tundra |
| Jungle | 35 | Dense canopy |
| Volcanic | 50 | Magma & crystals |

### Grid Expansion
The grid starts at 6×6 and can be expanded:

| Size | Level Required | Cost |
|------|---------------|------|
| 8×8 | Level 8 | 500 🍃, 200 ⚡, 100 🔬 |
| 10×10 | Level 15 | 2000 🍃, 1000 ⚡, 500 🔬 |
| 12×12 | Level 25 | 5000 🍃, 3000 ⚡, 1500 🔬 |

### Building System
- 28 building types, some exclusive to specific worlds
- Each building produces resources per tick and may have energy upkeep
- Buildings can be upgraded from level 1 to 5 (80% production increase per level)
- Adjacency bonuses apply for certain building combinations
- 30% resource refund on building removal (with confirmation dialog)

### Prestige System
- Reset all progress for a permanent production multiplier
- Each prestige level adds +0.5× to the multiplier
- Maximum prestige level: 10 (5× multiplier)

### Security
- All passwords hashed with bcrypt (cost factor 10)
- JWT tokens stored in httpOnly cookies (not accessible to JavaScript)
- All database queries use Prisma's parameterized queries (no raw SQL)
- Admin endpoints protected by `requireAdmin()` middleware
- Password confirmation required on signup
- Terms of Service agreement required on signup

---

## 📱 Mobile Compatibility

The game is fully responsive and mobile-optimized:
- Viewport meta tag with `interactive-widget=resizes-content`
- 44px minimum touch targets on all interactive elements
- Compact resource bars and HUDs on small screens
- Hidden decorative particles on mobile (performance)
- Auto-scrolling tutorial steps that keep content visible
- Responsive grid tiles with appropriate spacing
- Touch-friendly building placement (tap instead of drag)

---

## 🧪 Development

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Build for production (Turbopack) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:seed` | Seed admin account into database |

### Key Commands

```bash
# Reset database (drop all tables and recreate)
npx prisma db push --force-reset

# Open Prisma Studio (GUI database browser)
npx prisma studio

# Generate Prisma client after schema changes
npx prisma generate
```
