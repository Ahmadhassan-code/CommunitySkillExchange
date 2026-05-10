# Community Skills Exchange — Setup Guide

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 20 – 24 | `node -v` |
| npm | 6+ | `npm -v` |
| Docker Desktop | any recent | `docker -v` |

> **Important:** Node.js 18 or higher is required for the seed script (uses native fetch).

---

## 1. Clone / Open the Project

The project has two sub-packages:

```
CommunitySkillsExchange/
├── backend/           # Strapi v5 (API + CMS)
├── frontend/          # Next.js 15 (UI)
├── docker-compose.yml
└── SETUP.md
```

---

## 2. Start the Database

Docker Compose provides a local PostgreSQL instance with credentials already wired in.

```bash
# From the project root
docker compose up -d
```

Verify it is running:

```bash
docker compose ps
# skills_exchange_db   Up   0.0.0.0:5432->5432/tcp
```

> Data is persisted in a Docker volume and survives container restarts.

To stop without losing data:
```bash
docker compose down
```

To wipe all data and start completely fresh:
```bash
docker compose down -v
docker compose up -d
```

---

## 3. Backend Setup

### 3.1 Install dependencies

```bash
cd backend
npm install
```

### 3.2 Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in the required values.

#### Strapi secrets — run this command once per secret (6 times total):

```bash
node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"
```

```env
APP_KEYS="<run_twice_separated_by_comma>"
API_TOKEN_SALT=<run_once>
ADMIN_JWT_SECRET=<run_once>
TRANSFER_TOKEN_SALT=<run_once>
JWT_SECRET=<run_once>
ENCRYPTION_KEY=<run_once>
```

#### Database — matches Docker Compose defaults, no changes needed:

```env
DATABASE_HOST=127.0.0.1
DATABASE_PORT=5432
DATABASE_NAME=skills_exchange
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_SSL=false
```

#### Email (Gmail SMTP)

1. Go to Google Account → **Security → 2-Step Verification → App passwords**
2. Create an app password (select "Mail" / "Other")
3. Copy the 16-character password

```env
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

##### Forgot password setting:
 go to Strapi → Settings → Users & Permissions plugin → Advanced settings → set Reset password page to http://localhost:3000/reset-password and save. Both sending and receiving the link will now work end-to-end.


#### CORS

```env
FRONTEND_URL=http://localhost:3000
```

### 3.3 Start the backend

```bash
npm run develop
```

Wait until you see `Server started` in the terminal output. Strapi will:
- Compile TypeScript
- Connect to PostgreSQL and create all tables automatically
- Start at **http://localhost:1337**

### 3.4 Create the Strapi CMS admin account

Open **http://localhost:1337/admin** and complete the registration form.

> This account is only for the CMS panel — it is **completely separate** from the app's API users. You cannot log into the frontend app with this account.

---

## 4. Frontend Setup

### 4.1 Install dependencies

```bash
cd ../frontend
npm install
```

### 4.2 Configure environment

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

#### Cloudinary (profile photo uploads)

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Settings → Upload → Upload presets → Add upload preset**
3. Set **Signing mode** to **Unsigned**
4. Copy the **Cloud name** (top of dashboard) and the **Upload preset name**

### 4.3 Start the frontend

```bash
npm run dev
```

Frontend runs at **http://localhost:3000**

---

## 5. Configure API Permissions

> **Critical step — the app will return 403 errors on every page until this is done.**

Navigate to:
**http://localhost:1337/admin → Settings → Users & Permissions plugin → Roles**

> ⚠️ Use **"Users & Permissions plugin → Roles"** at the bottom of the sidebar — NOT "Administration panel → Roles" at the top. These are two completely different systems.

### 5.1 Public role

These endpoints are accessible without logging in (browse skills, read announcements, register/login).

| Section | Actions to enable |
|---|---|
| **Announcement** | `find`, `findOne` |
| **Category** | `find`, `findOne` |
| **Review** | `find`, `findOne` |
| **Skill-offer** | `find`, `findOne` |
| **Skill-request** | `find`, `findOne` |
| **Users-permissions → Auth** | `callback`, `connect`, `forgotPassword`, `register`, `resetPassword` |
| **Users-permissions → User** | `me` |

Click **Save**.

### 5.2 Authenticated role

These endpoints require a logged-in user (everything a regular member can do).

| Section | Actions to enable |
|---|---|
| **Announcement** | `find`,`update`  |
| **Category** | `find`, `findOne` |
| **Message** | `create`, `find`, `findOne` + custom: `inbox`, `conversation` |
| **Notification** | custom: `findMine`, `find`, `update`, `findOne` `markRead`, `markAllRead` |
| **Review** | `find`, `findOne`, `create`, `update` |
| **Session** | `find`, `findOne`, `create` + custom: `pending`, `upcoming`, `past`, `accept`, `reject`, `update`, `cancel`, `complete` |
| **Skill-offer** | `find`, `findOne`, `create`, `update`, `delete` + custom: `report` |
| **Skill-request** | `find`, `findOne`, `create`, `update`, `delete` |
| **Users-permissions → User** | `me`, `update`, `find`, `findOne` |

Click **Save**.

---

## 6. Create the App Admin Role and User

The frontend admin panel (`/admin/*`) requires an API user whose Users & Permissions role has `type === "admin"`. This is **not** the Strapi CMS panel account.

### 6.1 Create the Admin role

In **Settings → Users & Permissions plugin → Roles**, click **Add new role**:
- **Name:** `Admin`
- **Description:** `App administrator`

The Admin role needs **all Authenticated permissions plus the admin-only ones below**. Enable every row from section 5.2, then also enable:

| Section | Additional actions to enable |
|---|---|
| **Category** | `create`, `delete` (on top of `find`, `findOne`) |
| **Skill-offer** | `update`, `delete` + custom: `approve`, `reject` (for moderation & reported post removal) |
| **Admin-stats** | custom: `stats` |
| **Admin-users** | custom: `list`, `suspend`, `unsuspend` |

**Complete Admin role checklist** (everything in one place):

| Section | Actions |
|---|---|
| **Announcement** | `find`, `update` |
| **Category** | `find`, `findOne`, `create`, `delete` |
| **Message** | `create`, `find`, `findOne` + custom: `inbox`, `conversation` |
| **Notification** | custom: `findMine`, `find`, `update`, `findOne`, `markRead`, `markAllRead` |
| **Review** | `find`, `findOne`, `create` |
| **Session** | `find`, `findOne`, `create` + custom: `pending`, `upcoming`, `past`, `accept`, `reject`, `update`, `cancel`, `complete` |
| **Skill-offer** | `find`, `findOne`, `create`, `update`, `delete` + custom: `approve`, `reject`, `report` |
| **Skill-request** | `find`, `findOne`, `create`, `update`, `delete` |
| **Admin-stats** | custom: `stats` |
| **Admin-users** | custom: `list`, `suspend`, `unsuspend` |
| **Users-permissions → User** | `me`, `update`, `find`, `findOne` |

Click **Save**.

### 6.2 Create the API admin user

Go to **Content Manager → User → Create new entry**:

| Field | Value |
|---|---|
| Username | `Ahmad` |
| Email | `email.to.ahmadkhan+apiadmin@gmail.com` |
| Password | `Admin1234` |
| Confirmed | ✓ toggled ON |
| Blocked | toggled OFF |
| Role | `Admin` (select the role you just created) |

Click **Save**.

### 6.3 Verify the admin user works

```bash
curl -X POST http://localhost:1337/api/auth/local \
  -H "Content-Type: application/json" \
  -d '{"identifier":"email.to.ahmadkhan+apiadmin@gmail.com","password":"Admin1234"}'
```

You should receive a response containing a `jwt` token. If you see `Invalid identifier or password`, the user was not saved correctly — check that Confirmed is ON and the role is set.

---

## 7. Run Both Servers

Open two terminal tabs from the project root:

```bash
# Terminal 1 — Backend
cd backend && npm run develop

# Terminal 2 — Frontend
cd frontend && npm run dev
```

| Service | URL |
|---|---|
| Frontend app | http://localhost:3000 |
| Strapi REST API | http://localhost:1337/api |
| Strapi CMS panel | http://localhost:1337/admin |

---

## 8. Seed Demo Data

After completing steps 1–7 and with the backend running, seed the database with realistic demo data.

```bash
cd backend
node seed.mjs
```

The seed script creates:

| Data | Count | Details |
|---|---|---|
| Categories | 8 | IT, Arts, Education, Household, Language, Music, Sports, Other |
| Demo users | 6 | See table below |
| Skill offers | 15 | 12 approved, 2 pending, 1 rejected |
| Skill requests | 8 | Across various categories |
| Sessions | 5 | reviewed, completed, confirmed, proposed, cancelled |
| Reviews | 3 | For completed sessions |
| Messages | 8 | 4 conversations between users |
| Site content | 1 | About, FAQ and Policies text |

**Demo users** (password `Demo1234!` for all):

| Email | Username | Skills |
|---|---|---|
| ahmad@demo.com | ahmad_dev | Python, JavaScript |
| omar@demo.com | omar_chef | Pakistani cooking |
| sara@demo.com | sara_design | Logo & UI/UX design |
| babar@demo.com | babar_fit | Fitness & yoga |
| nadia@demo.com | nadia_lang | English & French |
| atif@demo.com | atif_music | Guitar & music theory |

The script is **idempotent** — re-running it skips existing records and only creates missing ones.


## 9. Resetting the Database

To wipe all data and start fresh:

```bash
docker compose down -v   # removes the postgres_data volume
docker compose up -d     # recreates a clean database
```

Then repeat steps 3.3, 3.4, 5, 6, and 8 (backend already has its `.env` so skip 3.2).
