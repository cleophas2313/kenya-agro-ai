# Kenya Agro AI

Kenya Agro AI is a production-ready web app built with Vite + React + Tailwind CSS + Gemini API integration.

It includes:

- AI farm chat in English and Kiswahili with caching and feedback learning
- Crop disease detection from image upload
- Marketplace with dummy products covering all 47 counties
- M-Pesa manual payment verification flow
- Farmer dashboard with login, listings, sales, AI history, payments, and profile settings
- Buyer dashboard with saved preferences and purchase history
- Admin dashboard with login, approval flows, stats, product CRUD, transaction log, AI feedback, reports, and settings
- Admin AI model control (latest Gemini models)
- Admin-managed ad spaces (home, chat, marketplace placements)
- WhatsApp integration (floating button + send chat query to WhatsApp)
- Pricing and monetization pages

## Stack

- React 19 + Vite 8
- Tailwind CSS 3
- Framer Motion
- React Router
- Gemini API (via `VITE_GEMINI_API_KEY`)
- Browser localStorage (demo persistence)

## LocalStorage Keys

The app stores demo data under these keys:

- `farmers`
- `products`
- `transactions`
- `ai_history`
- `premium_users`

Additional app state is stored under `buyers`, `ads`, `ai_settings`, `system_settings`, `chat_cache`, and `auth_session`.

## Local Setup

1. Clone and install:

```bash
git clone https://github.com/cleophas2313/kenya-agro-ai.git
cd kenya-agro-ai
npm install
```

2. Create your env file:

```bash
cp .env.example .env.local
```

3. Add Gemini key in `.env.local`:

```bash
VITE_GEMINI_API_KEY=your_real_key_here
```

4. Start dev server:

```bash
npm run dev
```

## How To Get Gemini API Key

1. Open Google AI Studio: https://aistudio.google.com/
2. Sign in with a Google account.
3. Go to API keys and create a new key.
4. Copy the key into `.env.local` as `VITE_GEMINI_API_KEY`.
5. Restart `npm run dev` after updating env values.

If key is missing, the app falls back to safe simulated AI responses so demos still run.

## Default Admin Login

- Email: `admin@kenyaagro.ai`
- Password: `admin123`

## Farmer Login

- Any email containing `farmer` with password `123456` can log in for the demo.
- Farmers can also register a new account on the Farmer Dashboard, and the record is stored in localStorage.

## Dashboard Features

### Farmer Dashboard

- Dashboard home with sales, listings, AI query count, and premium status
- My Listings with add/edit/delete
- My AI History with expandable conversations and feedback buttons
- My Payments with premium/payment history
- Profile and settings for name, phone, county, farm size, main crops, and language

### Admin Dashboard

- Overview with farmer, buyer, sales, product, and withdrawal stats
- Farmers management with search, county filter, premium toggle, and detail view
- Products management with farmer ownership selection and featured toggle
- Transactions log with verification actions
- AI queries and feedback review
- Reports with simple trend bars
- System settings for M-Pesa number and pricing

## Features Overview

### 1. AI Chat

- Bilingual switch: English/Kiswahili
- Prompt/response caching in localStorage
- Feedback buttons (Helpful / Needs Work)
- Feedback learning memory reused in future prompts
- Send any query to WhatsApp via prefilled message link

### 2. Disease Detection

- Upload crop image
- Gemini multimodal analysis returns disease estimate + actions
- Graceful fallback output when API is unavailable

### 3. Marketplace

- Dummy county product data for all 47 counties
- Filters: county, category, keyword
- Product cards with seller and stock
- M-Pesa Pay Now button on each listing

### 4. Monetization

- Pricing plans:
	- Free: basic AI
	- Premium: KES 200/month
	- Featured Listing: KES 500/week
	- Agrovet Directory: KES 1000/month
- M-Pesa modal:
	- Shows payment number `+254 115006904`
	- Accepts user transaction code
	- Stores transaction in localStorage
	- Shows success toast

### 5. Admin Dashboard

- Login gate
- KPIs: products, transactions, premium users, revenue
- AI model selector (switch between latest/stable Gemini models)
- Product CRUD
- Transaction log
- Manual premium activation toggle by email
- Ads space CRUD (create/edit/toggle/delete sponsored blocks)

### 6. WhatsApp Business Integration

- Floating button opens: `https://wa.me/254115006904`
- Chat page includes "Send to WhatsApp" simulation
- Ready to connect to WhatsApp Business workflows manually

## Deploy To Vercel (Free) With GitHub Free

1. Push repository to GitHub.
2. Create free account on https://vercel.com/.
3. Click "Add New Project" and import `kenya-agro-ai` repo.
4. Framework preset: Vite (auto-detected).
5. Add environment variable:
	 - `VITE_GEMINI_API_KEY` = your key
6. Click Deploy.
7. Future pushes to `main` auto-deploy on free Vercel tier.

## WhatsApp Business Setup Guide

1. Create/upgrade WhatsApp Business account for your number.
2. Keep customer-facing number: `+254 115006904`.
3. Set business profile details (location, catalog, hours).
4. Add quick replies for common farm questions.
5. Optionally connect Meta Cloud API later for automated message routing.

Current app integration uses `wa.me` deep links for lightweight launch.

## Monetization Step-by-Step (Manual M-Pesa Collection)

1. User selects paid plan or marketplace checkout.
2. App opens M-Pesa modal with number `+254 115006904`.
3. User sends payment from phone and enters transaction code.
4. App logs payment in localStorage transaction log as `pending_manual_verification`.
5. Admin checks code and manually confirms outside app operations.
6. Admin toggles user premium access in dashboard.
7. Premium user now receives upgraded access policy.

For production-scale launch, replace manual verification with backend/API validation and role-based auth.

## GitHub Project Management and Collaboration (Free)

1. Use Issues for tasks: bugs, feature requests, county-specific improvements.
2. Use Labels such as `feature`, `bug`, `priority-high`, `ui`, `ai`.
3. Use Projects (free) with columns: Backlog, In Progress, Review, Done.
4. Create branches per feature:
	 - `feature/marketplace-filters`
	 - `feature/gemini-disease-parser`
5. Open pull requests and use code review before merging.
6. Protect `main` branch with PR requirement.
7. Use Actions optionally for lint/build checks.

## Production Notes

- Current persistence is localStorage for zero-cost launch simplicity.
- Farmer, buyer, transaction, and AI data all persist locally for the mock backend experience.
- Add backend (Supabase/Firebase/Node API) for multi-user real data.
- Move admin auth to secure server authentication before large-scale rollout.
- Consider storing transaction proofs and premium plans in database.

## Available Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## License

MIT
