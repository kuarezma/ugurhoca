# Uğur Hoca Mathematics Platform

[Türkçe](README.md) | English

Uğur Hoca Mathematics Platform is a completely free, modern online learning space designed to help students learn mathematics with joy, reinforce concepts through interactive live lessons, overcome difficulties, and step steadily toward their academic goals.

With its clean and distraction-free design, the platform keeps the focus entirely on learning, practice, and personal growth.

![Uğur Hoca homepage desktop view](docs/screenshots/homepage-desktop.jpg)

---

## What Does the Platform Offer?

- 🎓 **Interactive Live Classes:** Real-time live classes with the teacher, student question desk, digital whiteboard for drawing and geometry, and timestamped replay recordings.
- 🗓️ **2026–2027 Curriculum & Weekly Study Plan:** Grade 5–8 curriculum aligned with the official MEB Maarif annual plan, personalized weekly plans, exit tickets, and a Pomodoro focus timer.
- ⏱️ **Mock Exam Hall & Pacing Coach:** Real-time pacing indicators for high school and university entrance exams (LGS & YKS) that build optimal test timing habits and question-skipping strategies.
- 🧮 **Free Math Tools:** Publicly accessible LGS & YKS score calculators, GCD/LCM (EBOB-EKOK) calculator, and Pythagorean theorem calculator.
- 💡 **Step-by-Step Hint Ladder:** Intelligent pedagogical hints that guide students through problem-solving steps without spoiling the answer.
- 🗂️ **Spaced Repetition & Formula Flashcards:** A smart review system that systematically reinforces math formulas and concepts into long-term memory.
- 📊 **Monthly Growth Report & Certificate of Achievement:** Monthly progress reports highlighting study time and topic mastery, accompanied by a printable official Certificate of Achievement.
- 🎮 **27 Educational Math Games:** Engaging games designed to build mental math speed, coordinate geometry, fractions, equations, and factor recognition, paired with a pseudonym-based leaderboard.
- 📝 **Homework Tracking & Printable Worksheets:** Easy submission and tracking of assignments, alongside 1-click printable A4 worksheets with answer keys.
- 💬 **Enhanced Chat Bubble & 1-on-1 Teacher Messaging:** Real-time typing indicators, read receipts (✓✓), formula and question quote/reply support, question photo uploads (JPG, PNG, WebP), in-chat search, and student quick question templates.
- 📱 **PWA & Fast Cross-Device Experience:** Optimized for desktop, tablet, and mobile with offline support, smart Service Worker caching, and 1-tap installation to home screens.

---

## Tech Stack

- **Frontend & Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security), Upstash Redis (rate limiting)
- **Live Classes & Math Rendering:** LiveKit, KaTeX, Recharts
- **Testing & Quality Gates:** Vitest 5, PGlite (local RLS database tests), Playwright (E2E & WCAG contrast gate), Lighthouse CI, Gitleaks

---

## Installation & Development

The application source code resides inside `matematik-platform/`.

```bash
# Install dependencies
npm --prefix matematik-platform install

# Start development server
npm --prefix matematik-platform run dev

# Run typecheck, lint, unit tests, database RLS tests, and production build
npm --prefix matematik-platform run typecheck
npm --prefix matematik-platform run lint
npm --prefix matematik-platform run test:fast
npm --prefix matematik-platform run test:db
npm --prefix matematik-platform run build

# Run Playwright contrast gate and E2E tests
npm --prefix matematik-platform run test:contrast
npm --prefix matematik-platform run test:e2e
```

---

## Student Privacy & Security

Student privacy and well-being are paramount on the platform:
- The platform is completely free for all students.
- All study statistics, test scores, weekly plans, and homework submissions are strictly isolated at the database level (RLS) to each individual student.
- Leaderboards and games display student-chosen pseudonyms instead of real names.
- Students never see each other's test results, profiles, notes, or private communication.

---

## Contact

- **Website:** [www.ugurhoca.com](https://www.ugurhoca.com)
