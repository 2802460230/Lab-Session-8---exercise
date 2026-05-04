# Todo App — Full-Stack Web App with AI Tools

A full-stack Todo List application built with Next.js 14 (App Router), TypeScript, Auth.js v5, Prisma, and SQLite.

Built for **WADS Lab Session 8 — Full-Stack Web App Using AI Tools**.

## Features

- **CRUD operations** — view, add, update, delete todos
- **Authentication** — email/password (Auth.js Credentials provider with bcrypt) **and** Google OAuth
- **Per-user data isolation** — every todo is scoped to its owner; users cannot access each other's data
- **Server-side input validation** — Zod schemas on every API route
- **Error handling** — try/catch on every endpoint, user-facing toast notifications, optimistic UI with rollback on failure
- **Responsive UI** — Tailwind + shadcn-style components, works on mobile and desktop
- **Protected routes** — middleware enforces auth on `/dashboard`

## Tech stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui primitives + React Hook Form
- **Backend**: Next.js API routes (REST) + Auth.js v5
- **Database**: SQLite via Prisma ORM (zero-config, file-based)
- **Validation**: Zod
- **Notifications**: Sonner
- **Icons**: Lucide React

## Setup (Windows / PowerShell)

### 1. Install dependencies

```powershell
npm install
```

### 2. Configure environment variables

A working `.env` file is already included with sane defaults. To enable Google OAuth, edit `.env` and set:

```
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"
```

Generate a stronger `AUTH_SECRET` for production:

```powershell
# Option 1: Auth.js helper
npx auth secret

# Option 2: openssl (if installed)
openssl rand -base64 32
```

#### Getting Google OAuth credentials (optional but required for OAuth login)

1. Go to https://console.cloud.google.com/apis/credentials
2. Create OAuth 2.0 Client ID (type: Web application)
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID and Client Secret into `.env`

Without these, only the email/password flow will work — the Google button will fail.

### 3. Initialize the database

```powershell
npx prisma db push
```

This creates `prisma/dev.db` (SQLite file) and generates the Prisma Client.

### 4. Run the dev server

```powershell
npm run dev
```

Open http://localhost:3000.

## Usage

1. Visit http://localhost:3000 → redirects to `/login`
2. Click "Register" to create an account, or use Google OAuth
3. After signing in, you land on `/dashboard`
4. Add, check off, edit, or delete todos

## Project structure

```
todo-app/
├── prisma/
│   └── schema.prisma          # User, Account, Session, Todo models
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts   # Auth.js handler
│   │   │   ├── register/route.ts             # POST: create account
│   │   │   └── todos/
│   │   │       ├── route.ts                  # GET (list) / POST (create)
│   │   │       └── [id]/route.ts             # PATCH (update) / DELETE
│   │   ├── dashboard/page.tsx                # Protected todo dashboard
│   │   ├── login/page.tsx                    # Login page
│   │   ├── register/page.tsx                 # Register page
│   │   ├── layout.tsx                        # Root layout + providers
│   │   ├── page.tsx                          # Root redirect
│   │   └── globals.css                       # Tailwind + theme vars
│   ├── components/
│   │   ├── ui/                               # shadcn primitives
│   │   ├── add-todo-form.tsx
│   │   ├── edit-todo-dialog.tsx
│   │   ├── login-form.tsx
│   │   ├── register-form.tsx
│   │   ├── sign-out-button.tsx
│   │   ├── todo-list.tsx
│   │   └── providers.tsx
│   ├── lib/
│   │   ├── auth.ts                           # Auth.js config
│   │   ├── prisma.ts                         # Prisma singleton
│   │   ├── utils.ts                          # cn() helper
│   │   └── validations.ts                    # Zod schemas
│   ├── types/
│   │   └── next-auth.d.ts                    # Session type augmentation
│   └── middleware.ts                         # Route protection
├── .env                                      # Local secrets (already filled)
├── .env.example                              # Template for production
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
└── next.config.js
```

## REST API

All endpoints under `/api/todos/*` require authentication.

| Method | Endpoint           | Body                                   | Description           |
| ------ | ------------------ | -------------------------------------- | --------------------- |
| POST   | `/api/register`    | `{ name, email, password }`            | Create new account    |
| GET    | `/api/todos`       | —                                      | List user's todos     |
| POST   | `/api/todos`       | `{ title, description? }`              | Create todo           |
| PATCH  | `/api/todos/[id]`  | `{ title?, description?, completed? }` | Update todo           |
| DELETE | `/api/todos/[id]`  | —                                      | Delete todo           |

All responses are JSON. Errors return `{ error: string }` with appropriate HTTP status (400/401/403/404/500).

## Common issues

- **`PrismaClient is unable to be run in the browser`** → run `npx prisma generate`
- **`Module not found` errors** → re-run `npm install`
- **Google OAuth `redirect_uri_mismatch`** → confirm `http://localhost:3000/api/auth/callback/google` is in the Google Console authorized redirect URIs (exact match)
- **`AUTH_SECRET` warnings in production** → replace the dev secret with one generated by `npx auth secret`
