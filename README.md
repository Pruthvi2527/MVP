# MindCare Clinic Management MVP

A demonstration Psychiatrist Clinic Management application built with React, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui components
- **Routing:** React Router v7
- **Forms:** React Hook Form + Zod
- **Data:** TanStack Query
- **Backend:** Supabase (Auth, PostgreSQL, Storage)

## Features

| Module | Admin | Doctor | Patient |
|--------|-------|--------|---------|
| Dashboard | ✅ | ✅ | ✅ |
| Login / Register | ✅ | ✅ | ✅ (register) |
| List Doctors | ✅ | — | ✅ |
| Doctor Profile & Availability | — | ✅ (own) | view |
| Book / View / Cancel Appointments | view all | manage | ✅ |
| Consultation Notes & Prescriptions | — | ✅ | view |
| Manage Doctors / Patients | ✅ | — | — |

## Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn-style primitives
│   ├── layout/       # App shell, sidebar
│   └── shared/       # Reusable UI blocks
├── pages/            # Route-level pages by module
├── hooks/            # Custom React hooks
├── services/         # Supabase data layer (no direct DB calls in components)
├── types/            # TypeScript types
├── utils/            # Helpers, validation schemas
├── providers/        # Auth & Query providers
├── lib/              # Supabase client, query client
└── routes/           # Router config & guards
```

## Getting Started

### 1. Clone and install

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy `.env.example` to `.env` and add your credentials:

```bash
cp .env.example .env
```

### 3. Create demo users

1. **Admin:** Sign up via Supabase Auth dashboard, then run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'admin@mindcare.com';
   ```
2. **Doctor:** Use Admin → Manage Doctors in the app, or create via Supabase Auth with role `doctor`
3. **Patient:** Use the Register page (patient-only registration)

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Architecture Notes

- All Supabase queries live in `src/services/` — components use TanStack Query hooks that call services
- Role-based routing via `ProtectedRoute` and `RoleRoute` guards
- Healthcare-inspired UI: white/blue/green palette, rounded cards, responsive layouts

## Build

```bash
npm run build
npm run preview
```

## License

Demo project — for educational purposes only.
