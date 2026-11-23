# DevConnect ⚡

> **A Full-Stack Developer Collaboration Platform for College Students, Hackathons & Software Engineers**  
> Discover projects, recruit teammates, manage applications, and ship production-grade software together.

[![Next.js](https://img.shields.io/badge/Next.js-15.1-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%26%20Auth-3ECF8E?style=flat&logo=supabase)](https://supabase.com/)
[![Zod](https://img.shields.io/badge/Validation-Zod-3068b7?style=flat&logo=zod)](https://zod.dev/)

---

## 🌟 Highlights & Key Capabilities

### 1. 🔐 Production Authentication & Route Protection
- **Email & Password Authentication:** Real Supabase registration with automatic profile provisioning via PostgreSQL triggers.
- **Session Persistence:** Configured using `@supabase/ssr` cookies across client, server components, and Next.js Edge Middleware.
- **Protected Routes:** Next.js Middleware (`src/middleware.ts`) automatically guards all `/dashboard/*` routes and preserves target redirects upon login.
- **GitHub OAuth:** One-click OAuth login and callback exchange (`/auth/callback`).
- **Password Recovery:** Dedicated `/forgot-password` and `/reset-password` flows with input validation.

### 2. 👤 Developer Profiles & Portfolio
- **Database Profiles (`profiles`):** Stores developer full name, college, graduation year, specialty/role, bio, core skills array, GitHub and LinkedIn links, and hackathon availability.
- **Profile Editor (`/dashboard/profile`):** Live editing with real-time feedback, preview mode, and Zod schema validation.
- **Public Profile View (`/dashboard/teammates/[id]`):** Dedicated developer portfolio pages displaying bio, skills badges, social links, connection controls, and authored projects.

### 3. 🚀 Project Management & Discovery
- **Project Publication (`/dashboard/create-project`):** Form with title, tagline, category, stage, tech tags, repository/demo URLs, and dynamic role positions.
- **Project Discovery (`/dashboard/projects`):** Live text search with category filtering (`AI & ML`, `Web Apps`, `Mobile & IoT`, `Open Source`, `Web3 / Crypto`, `Game Dev`) and development stages (`Idea`, `Prototyping`, `In Development`, `Beta Launch`, `Hackathon`).
- **Dynamic Project Details (`/dashboard/projects/[id]`):** Pitch breakdown, remaining slot counters, live tech stack tags, repo/demo links, and lead developer card.
- **Project Editing & Deletion (`/dashboard/projects/[id]/edit`):** Project authors can update roadmaps, synchronize squad positions, or delete projects with cascading cleanup.

### 4. 🤝 Team Collaboration & Application System
- **Role-Based Applications:** Developers apply for specific open roles with customized pitch messages.
- **Duplicate Prevention:** Enforced via database constraint `UNIQUE (project_id, applicant_id)` and client validation.
- **Owner Review Panel:** Project owners can review applicant profiles, credentials, and messages to **Accept** or **Reject** applicants with real-time slot decrementing.
- **Central Applications Hub (`/dashboard/applications`):**
  - *Applications Sent:* Track outgoing requests with status badges (`PENDING`, `ACCEPTED`, `REJECTED`).
  - *Applications Received:* Manage incoming requests for projects authored by the user.

### 5. 🌐 Developer Networking & Connections
- **Developer Directory (`/dashboard/teammates`):** Search by name, college, or technical skill with a filter for "Hackathon Ready only".
- **Three Directory Views:**
  - *Explore All:* Browse all registered student developers.
  - *Incoming Requests:* Review incoming connection requests with **Accept** and **Decline** actions.
  - *My Connections:* View all active connections.
- **Optimistic State Management:** Real-time toggling between `Connect`, `Pending Request`, `Accept Request`, and `Connected`.

### 6. 🔔 Automated Notifications System
- **Database Triggers:**
  - `on_application_created`: Notifies project leads when an applicant applies.
  - `on_application_status_changed`: Notifies applicants when accepted or rejected and automatically updates filled role slots.
  - `on_connection_created`: Notifies developers of incoming connection requests.
  - `on_connection_status_changed`: Notifies senders when their connection request is accepted.
- **Notification Center:** Header bell popover with unread badge counter, "Mark all as read" capability, and dashboard activity feed.

### 7. 📊 Real Database Metrics Dashboard (`/dashboard`)
- Replaces hardcoded mock data with live Supabase aggregation queries:
  - **My Projects:** Count of projects published by the current user.
  - **My Applications:** Outgoing applications sent across projects.
  - **Accepted Squads:** Number of accepted team collaborations.
  - **Pending Requests:** Incoming requests awaiting the user's review.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | [Next.js 15.1](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript 5.7](https://www.typescriptlang.org/) (Strict Mode) |
| **UI Library** | [React 19](https://react.dev/) |
| **Styling** | [Tailwind CSS 3.4](https://tailwindcss.com/) with Cyber Dark Palette |
| **Database & Auth** | [Supabase](https://supabase.com/) (PostgreSQL 15, Row Level Security, Triggers) |
| **SSR / Cookies** | `@supabase/ssr` & `@supabase/supabase-js` |
| **Form Validation** | [Zod 4](https://zod.dev/) |
| **Icons** | [Lucide React](https://lucide.dev/) |

---

## 🗄️ Database Architecture & Migrations

The complete production SQL migration is stored at:
[`supabase/migrations/20261106_init.sql`](supabase/migrations/20261106_init.sql)

### Tables Included:
1. `profiles`: User account details, university, skills array, bio, GitHub/LinkedIn links, hackathon availability.
2. `projects`: Project pitch, category, development stage, tags array, repo/demo URLs, stars count.
3. `project_roles`: Squad openings, open slot targets, filled slot counters, skills required.
4. `applications`: Role-based submissions, applicant cover messages, status (`pending`, `accepted`, `rejected`).
5. `developer_connections`: Networking connections with self-connection prevention and unique constraints.
6. `notifications`: Real-time notification records with unread indicators and deep links.

### Row Level Security (RLS) Policies:
- Public profiles and projects are readable by anyone.
- Only authenticated authors can modify or delete their own projects and roles.
- Applications can only be viewed by the applicant and the project author.
- Application status can only be updated by the project owner.
- Developer connections are viewable, updatable, and deletable by the participating users.
- Automated triggers operate under `SECURITY DEFINER` to safely log notifications and update slot counts.

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/<your-username>/devconnect.git
cd devconnect
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:
```bash
cp .env.example .env.local
```

Fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-public-key>
```

> **Note:** If environment variables are omitted, DevConnect runs with graceful fallback data so that you can preview the landing page and layout without errors.

### 3. Run Database Migrations in Supabase
1. Open the [Supabase Dashboard](https://app.supabase.com).
2. Go to **SQL Editor** &rarr; **New Query**.
3. Paste the contents of [`supabase/migrations/20261106_init.sql`](supabase/migrations/20261106_init.sql).
4. Click **Run**.

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Production Verification

To run the TypeScript and Next.js production build:
```bash
npm run build
```

Expected output:
```text
✓ Compiled successfully
Linting and checking validity of types ...
Collecting page data ...
✓ Generating static pages (15/15)
Finalizing page optimization ...

Route (app)                                 Size  First Load JS
┌ ○ /                                    15.4 kB         129 kB
├ ○ /_not-found                            995 B         104 kB
├ ƒ /auth/callback                         122 B         103 kB
├ ○ /dashboard                           7.88 kB         189 kB
├ ○ /dashboard/applications              3.83 kB         185 kB
├ ○ /dashboard/create-project            3.98 kB         215 kB
├ ○ /dashboard/profile                   5.63 kB         212 kB
├ ○ /dashboard/projects                   6.9 kB         188 kB
├ ƒ /dashboard/projects/[id]              4.9 kB         216 kB
├ ƒ /dashboard/projects/[id]/edit        4.33 kB         216 kB
├ ○ /dashboard/teammates                 6.97 kB         189 kB
├ ƒ /dashboard/teammates/[id]            8.55 kB         190 kB
├ ○ /forgot-password                     3.19 kB         185 kB
├ ○ /login                               3.99 kB         210 kB
├ ○ /reset-password                      3.13 kB         185 kB
└ ○ /signup                              4.53 kB         211 kB
+ First Load JS shared by all             103 kB

ƒ Middleware                             94.5 kB
```

---

## 🚢 Vercel Deployment Guide

1. Push your repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: complete DevConnect full-stack collaboration platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/devconnect.git
   git push -u origin main
   ```
2. Navigate to [Vercel](https://vercel.com) and click **Add New** &rarr; **Project**.
3. Import your `devconnect` repository.
4. In the **Environment Variables** section, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase Anon Public Key
5. Click **Deploy**.
6. In your Supabase Dashboard under **Authentication** &rarr; **URL Configuration**, add your Vercel deployment URL (e.g. `https://devconnect-yourname.vercel.app/auth/callback`) to the **Redirect URLs** list.

---

## 📄 License
This project is open-source under the MIT License.
