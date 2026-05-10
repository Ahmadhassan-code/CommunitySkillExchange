# Community Skills Exchange — Frontend

Final Year Project  
**Student:** Ahmad Hassan  
**ID:** BC210401443  
Virtual University of Pakistan

---

## Overview

Web application built with Next.js 15 (App Router). Allows users to offer and request skills, book learning sessions, exchange messages, and leave reviews.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Cloudinary (image uploads)

## Setup

See `SETUP.md` in the project root for full instructions.

```bash
npm install
cp .env.example .env.local   # fill in Strapi URL and Cloudinary keys
npm run dev
```

App runs at `http://localhost:3000`

## Project Structure

```
app/
  (auth)/             # login, register, forgot/reset password
  (main)/             # main app pages (dashboard, skills, sessions, etc.)
  (admin)/            # admin panel (moderation, user management)
components/
  shared/             # Navbar, AuthGuard, RoleGuard, ImageUpload
  skills/             # SkillCard, FilterPanel, RequestCard
  sessions/           # SessionCard
  reviews/            # StarRating, ReviewCard
  notifications/      # NotificationBell, NotificationItem
  ui/                 # shadcn base components
lib/
  api.ts              # Axios instance with auth headers
  auth.ts             # JWT helpers and user utilities
types/
  index.ts            # shared TypeScript interfaces
```

## Key Features

- JWT-based authentication with role separation (user / admin)
- Skill offer and request marketplace with search and filtering
- Session booking with accept / reject / complete lifecycle
- Star rating and reputation scoring system
- Real-time-style inbox messaging
- In-app notification centre
- Admin dashboard with skill moderation and user management
