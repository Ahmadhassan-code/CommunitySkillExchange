#!/usr/bin/env node
/**
 * Seed script for Community Skills Exchange Platform
 * Usage: node seed.mjs <adminEmail> <adminPassword>
 * Or via env vars: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 *
 * Requires Node.js 18+ (uses native fetch)
 */

const BASE = (process.env.STRAPI_URL || 'http://localhost:1337') + '/api';
const DEMO_PASSWORD = 'Demo1234!';
console.log(BASE);
console.log(DEMO_PASSWORD);
// ─── HTTP helper ──────────────────────────────────────────────────────────────

async function api(path, { method = 'GET', data, jwt } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (jwt) headers['Authorization'] = `Bearer ${jwt}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || json?.message || res.statusText;
    const err = new Error(msg);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

// ─── Auth helpers ─────────────────────────────────────────────────────────────

async function login(identifier, password) {
  const r = await api('/auth/local', {
    method: 'POST',
    data: { identifier, password },
  });
  return { jwt: r.jwt, user: r.user };
}

async function registerOrLogin(username, email, password) {
  try {
    const r = await api('/auth/local/register', {
      method: 'POST',
      data: { username, email, password },
    });
    return { jwt: r.jwt, user: r.user };
  } catch (e) {
    if (e.status === 400 || e.status === 409) {
      log(`  ⚠  ${username} already exists — logging in`);
      return login(email, password);
    }
    throw e;
  }
}

// ─── Logging helpers ──────────────────────────────────────────────────────────

function log(msg) { console.log(msg); }
function ok(msg)  { console.log(`  ✓  ${msg}`); }
function warn(msg){ console.warn(`  ⚠  ${msg}`); }

async function tryRun(label, fn) {
  try {
    const result = await fn();
    ok(label);
    return result;
  } catch (e) {
    warn(`${label} — ${e.message}`);
    return null;
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const adminEmail    = process.argv[2] || process.env.SEED_ADMIN_EMAIL    || 'email.to.ahmadkhan+apiadmin@gmail.com';
  const adminPassword = process.argv[3] || process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';

  if (!adminEmail || !adminPassword) {
    console.error('Usage: node seed.mjs <adminEmail> <adminPassword>');
    console.error('Or set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD env vars.');
    process.exit(1);
  }

  // ── 1. Admin login ────────────────────────────────────────────────────────
  log('\n── Step 1: Admin login');
  let adminJwt;
  try {
    const { jwt } = await login(adminEmail, adminPassword);
    adminJwt = jwt;
    ok(`Logged in as ${adminEmail}`);
  } catch (e) {
    console.error(`✗ Admin login failed: ${e.message}`);
    process.exit(1);
  }

  // ── 2. Categories ─────────────────────────────────────────────────────────
  log('\n── Step 2: Categories');
  const CATEGORY_NAMES = ['IT', 'Arts', 'Education', 'Household', 'Language', 'Music', 'Sports', 'Other'];
  const categoryIds = {};

  for (const name of CATEGORY_NAMES) {
    const result = await tryRun(`Category: ${name}`, async () => {
      const r = await api('/categories', {
        method: 'POST',
        data: { data: { name } },
        jwt: adminJwt,
      });
      return r.data?.id;
    });
    if (result) categoryIds[name] = result;
  }

  // If creation failed (may already exist), try fetching
  try {
    const existing = await api('/categories?pagination[limit]=50', { jwt: adminJwt });
    for (const cat of existing.data ?? []) {
      categoryIds[cat.name] = cat.id;
    }
  } catch (_) {}

  // ── 3. Demo users ─────────────────────────────────────────────────────────
  log('\n── Step 3: Demo users');
  const USERS = [
    { username: 'ahmad_dev',   email: 'ahmad@demo.com',  bio: 'Passionate Python and JavaScript developer with 5 years of experience. Love teaching beginners!', location: 'Lahore, Pakistan' },
    { username: 'omar_chef',   email: 'omar@demo.com',   bio: 'Professional chef specialising in traditional Pakistani cuisine. Can teach everything from biryani to nihari.', location: 'Karachi, Pakistan' },
    { username: 'sara_design', email: 'sara@demo.com',   bio: 'Graphic designer and UI/UX enthusiast. I turn ideas into beautiful interfaces.', location: 'Islamabad, Pakistan' },
    { username: 'babar_fit',   email: 'babar@demo.com',  bio: 'Certified personal trainer with expertise in strength training, yoga and nutrition planning.', location: 'Lahore, Pakistan' },
    { username: 'nadia_lang',  email: 'nadia@demo.com',  bio: 'Language teacher with 8 years of experience teaching English and French to all age groups.', location: 'Rawalpindi, Pakistan' },
    { username: 'atif_music', email: 'atif@demo.com',  bio: 'Guitarist and music theory instructor. I have taught over 200 students from beginner to advanced level.', location: 'Faisalabad, Pakistan' },
  ];

  const users = {};

  for (const u of USERS) {
    const result = await tryRun(`User: ${u.username}`, async () => {
      const { jwt, user } = await registerOrLogin(u.username, u.email, DEMO_PASSWORD);
      // Update profile fields
      await api('/users/me', {
        method: 'PUT',
        data: { bio: u.bio, location: u.location },
        jwt,
      }).catch(() => {}); // non-fatal if /users/me doesn't allow all fields
      return { jwt, user };
    });
    if (result) users[u.username] = result;
  }

  // ── 4. Skill offers ───────────────────────────────────────────────────────
  log('\n── Step 4: Skill offers');

  const SKILL_OFFERS = [
    // 12 approved
    { username: 'ahmad_dev',   title: 'Python Programming for Beginners', description: 'Learn Python from scratch. Covers variables, loops, functions and basic OOP. Perfect for absolute beginners.', category: 'IT',         location: 'Lahore / Online', approve: true },
    { username: 'ahmad_dev',   title: 'JavaScript & React Web Development', description: 'Build modern web applications with React. Includes hooks, state management and REST API integration.', category: 'IT',         location: 'Online',           approve: true },
    { username: 'omar_chef',   title: 'Authentic Pakistani Cooking Classes', description: 'Learn to cook traditional Pakistani dishes including biryani, karahi and halwa puri from scratch.', category: 'Household',  location: 'Karachi',          approve: true },
    { username: 'omar_chef',   title: 'Biryani Masterclass', description: 'Master the art of making perfect chicken and beef biryani. Covers spice blending, rice technique and dum cooking.', category: 'Household',  location: 'Karachi',          approve: true },
    { username: 'sara_design', title: 'Logo & Brand Identity Design', description: 'I will teach you professional logo design using Figma and Adobe Illustrator. Includes colour theory and typography.', category: 'Arts',       location: 'Islamabad / Online',  approve: true },
    { username: 'sara_design', title: 'UI/UX Prototyping with Figma', description: 'Go from wireframes to high-fidelity prototypes in Figma. Learn user research basics and design systems.', category: 'Arts',       location: 'Online',           approve: true },
    { username: 'babar_fit',   title: 'Personal Fitness Training', description: 'Customised workout plans for weight loss, muscle gain or general fitness. All levels welcome.', category: 'Sports',     location: 'Lahore',           approve: true },
    { username: 'babar_fit',   title: 'Yoga & Mindfulness Sessions', description: 'Beginner-friendly yoga sessions focusing on flexibility, breathing and mental clarity.', category: 'Sports',     location: 'Lahore / Online',  approve: true },
    { username: 'nadia_lang',  title: 'English Language Lessons', description: 'Conversational and business English for intermediate to advanced learners. Focus on fluency and confidence.', category: 'Language',   location: 'Rawalpindi / Online', approve: true },
    { username: 'nadia_lang',  title: 'French for Beginners (A1–A2)', description: 'Start speaking French from day one. Covers greetings, everyday vocabulary and basic grammar.', category: 'Language',   location: 'Online',           approve: true },
    { username: 'atif_music', title: 'Acoustic Guitar Lessons', description: 'Learn to play guitar from scratch or improve your technique. Covers chords, scales and song playing.', category: 'Music',      location: 'Faisalabad / Online', approve: true },
    { username: 'atif_music', title: 'Music Theory Fundamentals', description: 'Understand scales, chords, intervals and harmony. Ideal for musicians who want to read and write music.', category: 'Music',      location: 'Online',           approve: true },
    // 2 pending
    { username: 'ahmad_dev',   title: 'Online Tutoring for School Students', description: 'Help with maths, physics and computer science for O-level and A-level students. Online sessions.', category: 'Education',  location: 'Online',           approve: false, reject: false },
    { username: 'babar_fit',   title: 'Nutrition Planning & Diet Coaching', description: 'Personalised meal plans and nutrition advice for your fitness goals. Includes macro tracking guidance.', category: 'Sports',     location: 'Lahore / Online',  approve: false, reject: false },
    // 1 rejected
    { username: 'nadia_lang',  title: 'Urdu Calligraphy Workshop', description: 'Traditional Nastaliq calligraphy for beginners. Learn to write beautiful Urdu script.', category: 'Arts',       location: 'Rawalpindi',       approve: false, reject: true  },
  ];

  const offerIds = {};

  for (const offer of SKILL_OFFERS) {
    const u = users[offer.username];
    if (!u) { warn(`Skipping offer "${offer.title}" — user ${offer.username} not seeded`); continue; }

    const offerId = await tryRun(`Offer: ${offer.title}`, async () => {
      const r = await api('/skill-offers', {
        method: 'POST',
        data: { data: { title: offer.title, description: offer.description, category: offer.category, location: offer.location } },
        jwt: u.jwt,
      });
      return r.data?.id;
    });

    if (!offerId) continue;

    if (offer.approve) {
      await tryRun(`  Approve: ${offer.title}`, () =>
        api(`/skill-offers/${offerId}/approve`, { method: 'PUT', jwt: adminJwt })
      );
      offerIds[offer.title] = offerId;
    } else if (offer.reject) {
      await tryRun(`  Reject: ${offer.title}`, () =>
        api(`/skill-offers/${offerId}/reject`, { method: 'PUT', jwt: adminJwt })
      );
    } else {
      offerIds[offer.title] = offerId; // pending — keep id in case
    }
  }

  // ── 5. Skill requests ─────────────────────────────────────────────────────
  log('\n── Step 5: Skill requests');

  const SKILL_REQUESTS = [
    { username: 'ahmad_dev',   title: 'Looking for a Guitar Teacher', description: 'I want to learn acoustic guitar from basics. Preferably online lessons twice a week.', category: 'Music' },
    { username: 'ahmad_dev',   title: 'Cooking Class for Pakistani Cuisine', description: 'Keen to learn authentic Pakistani cooking. Happy to attend in Lahore or online.', category: 'Household' },
    { username: 'omar_chef',   title: 'Python Programming Basics', description: 'Want to learn Python for data analysis and automation. Complete beginner, need patient teacher.', category: 'IT' },
    { username: 'sara_design', title: 'Fitness Coaching Needed', description: 'Looking for a fitness coach for 3× weekly workout sessions. Based in Islamabad.', category: 'Sports' },
    { username: 'babar_fit',   title: 'Graphic Design for My Business', description: 'Need help designing logo and social media graphics for my fitness brand.', category: 'Arts' },
    { username: 'nadia_lang',  title: 'Guitar Lessons — Complete Beginner', description: 'Always wanted to play guitar. Looking for a patient teacher for online lessons.', category: 'Music' },
    { username: 'nadia_lang',  title: 'Web Development Course', description: 'Want to build websites for my language school. Looking for HTML/CSS and React basics.', category: 'IT' },
    { username: 'atif_music', title: 'Conversational English Practice', description: 'I can speak basic English but want to improve fluency. Looking for a native-level teacher.', category: 'Language' },
  ];

  for (const req of SKILL_REQUESTS) {
    const u = users[req.username];
    if (!u) { warn(`Skipping request "${req.title}" — user ${req.username} not seeded`); continue; }

    await tryRun(`Request: ${req.title}`, () =>
      api('/skill-requests', {
        method: 'POST',
        data: { data: { title: req.title, description: req.description, category: req.category } },
        jwt: u.jwt,
      })
    );
  }

  // ── 6. Sessions ───────────────────────────────────────────────────────────
  log('\n── Step 6: Sessions');

  const ahmad  = users['ahmad_dev'];
  const omar   = users['omar_chef'];
  const sara   = users['sara_design'];
  const babar  = users['babar_fit'];
  const nadia  = users['nadia_lang'];
  const atif  = users['atif_music'];

  const guitarOfferId   = offerIds['Acoustic Guitar Lessons'];
  const englishOfferId  = offerIds['English Language Lessons'];
  const pythonOfferId   = offerIds['Python Programming for Beginners'];
  const trainingOfferId = offerIds['Personal Fitness Training'];
  const logoOfferId     = offerIds['Logo & Brand Identity Design'];

  // Session 1: reviewed — Ahmad (requester) books atif's guitar lessons
  log('  Session 1: Guitar lesson (→ reviewed)');
  const session1Id = await (async () => {
    if (!ahmad || !atif || !guitarOfferId) { warn('Skipping session 1 — missing users or offer'); return null; }
    try {
      const r = await api('/sessions', {
        method: 'POST',
        data: { data: { provider_id: atif.user.id, skill_offer_id: guitarOfferId, proposed_date: '2026-03-10T14:00:00.000Z' } },
        jwt: ahmad.jwt,
      });
      const id = r.data?.id;
      if (!id) throw new Error('No id in response');
      ok('Created (proposed)');
      await tryRun('Accepted by provider', () => api(`/sessions/${id}/accept`, { method: 'PUT', jwt: atif.jwt }));
      await tryRun('Marked complete',      () => api(`/sessions/${id}/complete`, { method: 'PUT', jwt: ahmad.jwt }));
      return id;
    } catch (e) { warn(`Session 1 create: ${e.message}`); return null; }
  })();

  // Session 2: completed — Babar (requester) books nadia's English lessons
  log('  Session 2: English lesson (→ completed)');
  const session2Id = await (async () => {
    if (!babar || !nadia || !englishOfferId) { warn('Skipping session 2 — missing users or offer'); return null; }
    try {
      const r = await api('/sessions', {
        method: 'POST',
        data: { data: { provider_id: nadia.user.id, skill_offer_id: englishOfferId, proposed_date: '2026-03-15T10:00:00.000Z' } },
        jwt: babar.jwt,
      });
      const id = r.data?.id;
      if (!id) throw new Error('No id in response');
      ok('Created (proposed)');
      await tryRun('Accepted by provider', () => api(`/sessions/${id}/accept`, { method: 'PUT', jwt: nadia.jwt }));
      await tryRun('Marked complete',      () => api(`/sessions/${id}/complete`, { method: 'PUT', jwt: nadia.jwt }));
      return id;
    } catch (e) { warn(`Session 2 create: ${e.message}`); return null; }
  })();

  // Session 3: confirmed — sara (requester) books Ahmad's Python course
  log('  Session 3: Python course (→ confirmed)');
  await (async () => {
    if (!sara || !ahmad || !pythonOfferId) { warn('Skipping session 3 — missing users or offer'); return; }
    try {
      const r = await api('/sessions', {
        method: 'POST',
        data: { data: { provider_id: ahmad.user.id, skill_offer_id: pythonOfferId, proposed_date: '2026-05-20T09:00:00.000Z' } },
        jwt: sara.jwt,
      });
      const id = r.data?.id;
      if (!id) throw new Error('No id in response');
      ok('Created (proposed)');
      await tryRun('Accepted by provider', () => api(`/sessions/${id}/accept`, { method: 'PUT', jwt: ahmad.jwt }));
    } catch (e) { warn(`Session 3 create: ${e.message}`); }
  })();

  // Session 4: proposed — omar (requester) wants sara's logo design
  log('  Session 4: Logo design (→ proposed)');
  await (async () => {
    if (!omar || !sara || !logoOfferId) { warn('Skipping session 4 — missing users or offer'); return; }
    try {
      const r = await api('/sessions', {
        method: 'POST',
        data: { data: { provider_id: sara.user.id, skill_offer_id: logoOfferId, proposed_date: '2026-05-25T11:00:00.000Z' } },
        jwt: omar.jwt,
      });
      if (!r.data?.id) throw new Error('No id in response');
      ok('Created (proposed)');
    } catch (e) { warn(`Session 4 create: ${e.message}`); }
  })();

  // Session 5: cancelled — atif (requester) books Babar's training, then cancels
  log('  Session 5: Personal training (→ cancelled)');
  await (async () => {
    if (!atif || !babar || !trainingOfferId) { warn('Skipping session 5 — missing users or offer'); return; }
    try {
      const r = await api('/sessions', {
        method: 'POST',
        data: { data: { provider_id: babar.user.id, skill_offer_id: trainingOfferId, proposed_date: '2026-04-05T08:00:00.000Z' } },
        jwt: atif.jwt,
      });
      const id = r.data?.id;
      if (!id) throw new Error('No id in response');
      ok('Created (proposed)');
      await tryRun('Cancelled by requester', () => api(`/sessions/${id}/cancel`, { method: 'PUT', jwt: atif.jwt }));
    } catch (e) { warn(`Session 5 create: ${e.message}`); }
  })();

  // ── 7. Reviews (for session 1 — completed, will become reviewed) ──────────
  log('\n── Step 7: Reviews');

  if (session1Id && ahmad && atif) {
    await tryRun('Review: ahmad → atif (5★)', () =>
      api('/reviews', {
        method: 'POST',
        data: { data: { session_id: session1Id, reviewed_user_id: atif.user.id, rating: 5, comment: 'Fantastic guitar teacher — patient, clear and really encouraging. Learnt so much in just one session!' } },
        jwt: ahmad.jwt,
      })
    );
    await tryRun('Review: atif → ahmad (5★)', () =>
      api('/reviews', {
        method: 'POST',
        data: { data: { session_id: session1Id, reviewed_user_id: ahmad.user.id, rating: 5, comment: 'Enthusiastic and dedicated student. Picked up chords very quickly. Would love to teach again!' } },
        jwt: atif.jwt,
      })
    );
  } else {
    warn('Skipping reviews — session 1 not available');
  }

  if (session2Id && babar && nadia) {
    await tryRun('Review: babar → nadia (4★)', () =>
      api('/reviews', {
        method: 'POST',
        data: { data: { session_id: session2Id, reviewed_user_id: nadia.user.id, rating: 4, comment: 'Very structured lessons. My conversational English improved noticeably. Highly recommended!' } },
        jwt: babar.jwt,
      })
    );
  }

  // ── 8. Messages ───────────────────────────────────────────────────────────
  log('\n── Step 8: Messages');

  const MSG_THREADS = [
    { from: 'ahmad_dev', to: 'atif_music', messages: [
      "Hi Atif! I saw your guitar lessons listing and I'm very interested. Do you offer online sessions?",
      "Hi Ahmad! Yes, absolutely — I do Zoom sessions twice a week. When works best for you?",
    ]},
    { from: 'sara_design', to: 'babar_fit', messages: [
      "Hey Babar, I need help designing a logo for my design studio. Could we do a skill swap — I design for you, you train me?",
      "That sounds perfect Sara! I was actually looking for someone to refresh my brand visuals. Let's set up a call to discuss.",
    ]},
    { from: 'omar_chef', to: 'ahmad_dev', messages: [
      "Hi Ahmad, I want to learn Python to build an app to share my recipes online. Are you free this weekend for an intro session?",
      "Hi Omar! That's a great idea. Saturday afternoon works for me — I can cover Python basics and we can sketch out your app idea together.",
    ]},
    { from: 'nadia_lang', to: 'atif_music', messages: [
      "atif, I loved your music theory listing. Does your course cover reading sheet music? I play a bit of piano.",
      "Hi Nadia! Yes, definitely — reading notation is covered in week 2. Piano background actually helps a lot with theory. Join us!",
    ]},
  ];

  for (const thread of MSG_THREADS) {
    const sender   = users[thread.from];
    const receiver = users[thread.to];
    if (!sender || !receiver) { warn(`Skipping thread ${thread.from} → ${thread.to}`); continue; }

    const parties = [
      { jwt: sender.jwt,   id: sender.user.id,   name: thread.from },
      { jwt: receiver.jwt, id: receiver.user.id, name: thread.to },
    ];

    for (let i = 0; i < thread.messages.length; i++) {
      const { jwt, id: senderId } = parties[i % 2];
      const { id: receiverId }    = parties[(i + 1) % 2];
      await tryRun(`Message ${i + 1}: ${parties[i % 2].name} → ${parties[(i + 1) % 2].name}`, () =>
        api('/messages', {
          method: 'POST',
          data: { data: { content: thread.messages[i], receiver: receiverId } },
          jwt,
        })
      );
    }
  }

  // ── 9. Site content (announcement) ───────────────────────────────────────
  log('\n── Step 9: Site content');

  await tryRun('Announcement (About / FAQ / Policies)', () =>
    api('/announcement', {
      method: 'PUT',
      jwt: adminJwt,
      data: {
        data: {
          about: `# About Community Skills Exchange

Community Skills Exchange is a peer-to-peer learning platform that connects people who want to teach with people who want to learn — all within their local community.

## Our Mission
We believe everyone has a skill worth sharing. Whether you can code, cook, play guitar or speak a foreign language, there is someone nearby who would love to learn from you. In return, you can learn from them.

## How It Works
1. **Create a skill offer** — describe what you can teach and where.
2. **Browse skill offers** — find something you want to learn.
3. **Propose a session** — pick a date and time that suits both parties.
4. **Meet and learn** — in person or online.
5. **Leave a review** — help the community grow with honest feedback.

## Why Community Skills Exchange?
- Free to use — no money changes hands
- Build your reputation with peer reviews
- Meet interesting people in your city
- Learn practical skills from real practitioners`,

          faq: `# Frequently Asked Questions

## Is this platform free to use?
Yes, completely free. The platform is built on the principle of skill exchange — no money changes hands.

## How do I create a skill offer?
Log in, go to **My Skills → Offer a Skill**, fill in the title, description, category and location, then submit. An admin will review and approve it within 24 hours.

## Can I offer more than one skill?
Yes! You can create as many skill offers as you like.

## How do I propose a session?
Browse skill offers, click on one that interests you, and click **Propose a Session**. Choose a date and time, then submit. The provider will accept or decline.

## What happens after a session is completed?
Both participants are prompted to leave a review. Reviews build your reputation score, which is visible on your profile.

## Can I cancel a session?
Yes. Either the requester or the provider can cancel a proposed or confirmed session.

## How are skill offers moderated?
All new skill offers are reviewed by an admin before they appear publicly. Offers that violate our policies will be rejected.

## What should I do if I have a problem with another user?
Use the **Report** button on any skill offer to flag it for admin review. You can also contact support via the feedback link.`,

          policies: `# Platform Policies

## Community Guidelines
- Be respectful and professional in all communications.
- Provide accurate information in your skill offers.
- Show up on time for confirmed sessions, or cancel in advance if necessary.
- Do not share personal contact details until a session is confirmed.

## Acceptable Use
- Skills Exchange is for educational and community purposes only.
- Commercial services, paid advertising or solicitation are not permitted.
- Do not create duplicate accounts or impersonate other users.

## Content Policy
- Skill offer descriptions must be accurate and relevant.
- Offensive, misleading or harmful content will be removed.
- Repeated policy violations will result in account suspension.

## Privacy
- Your email address is never shared with other users.
- Profile information you share (bio, location) is visible to all logged-in users.
- Message content is private between the two participants.

## Dispute Resolution
- If you have a dispute with another user, contact the admin team via the feedback form.
- The admin team will review reported content within 48 hours.
- Account suspensions are at the discretion of the admin team.

## Changes to Policies
These policies may be updated from time to time. Continued use of the platform constitutes acceptance of the current policies.`,
        },
      },
    })
  );

  // ── Done ──────────────────────────────────────────────────────────────────
  log('\n── Seeding complete ─────────────────────────────────────────────────────');
  log('');
  log('Demo users (password for all: Demo1234!):');
  log('  ahmad@demo.com   — Python / JS developer');
  log('  omar@demo.com    — Pakistani chef');
  log('  sara@demo.com    — Graphic / UX designer');
  log('  babar@demo.com   — Fitness trainer');
  log('  nadia@demo.com   — Language teacher');
  log('  atif@demo.com    — Guitar / music theory');
  log('');
}

main().catch(e => {
  console.error('\n✗ Seed failed:', e.message);
  process.exit(1);
});
