# Community Skills Exchange — Backend

Final Year Project  
**Student:** Ahmad Hassan  
**ID:** BC210401443  
Virtual University of Pakistan

---

## Overview

REST API built with Strapi v5 (Node.js) and PostgreSQL. Handles authentication, skill offers, sessions, messaging, reviews, and notifications.

## Tech Stack

- Strapi v5 (headless CMS / API framework)
- PostgreSQL
- Node.js 20+
- TypeScript
- Nodemailer (Gmail SMTP)

## Setup

See `SETUP.md` in the project root for full instructions.

```bash
npm install
cp .env.example .env   # fill in secrets and DB credentials
npm run develop
```

API runs at `http://localhost:1337`  
Admin panel at `http://localhost:1337/admin`

## Project Structure

```
src/
  api/
    category/         # skill categories
    skill-offer/      # skill listings with moderation
    skill-request/    # requests for skills with matching
    session/          # booking, accept/reject, complete flow
    message/          # direct messaging with inbox
    review/           # ratings and reputation scoring
    notification/     # in-app notifications
    admin-stats/      # platform statistics for admin
    admin-users/      # user suspend/unsuspend for admin
  extensions/
    users-permissions/  # extended user schema (bio, location, etc.)
config/
  database.ts         # PostgreSQL connection
  plugins.ts          # email plugin
  cron-tasks.ts       # session reminders
```
