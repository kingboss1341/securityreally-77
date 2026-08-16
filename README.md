# /77 SECURITY — All-in-One Discord Security & Moderation Platform

**/77 SECURITY** is an enterprise-grade Discord Security, Anti-Nuke, Anti-Raid, Anti-Spam, AutoMod, and Moderation Bot powered by a modern 24/7 Web Dashboard.

Designed for maximum uptime, crash recovery, and multi-server management.

---

## 🛠️ Stack & Architecture

- **Runtime:** Node.js 20+ / TypeScript
- **Bot Engine:** Discord.js v14
- **Web Framework:** Next.js (App Router) / React 19
- **Database & ORM:** PostgreSQL + Drizzle ORM
- **Security & OAuth:** Discord OAuth2, JWT HTTP-only Cookies
- **Styling:** Tailwind CSS + Dark Cyberpunk Theme
- **Process Management & Containerization:** Docker, Docker Compose, PM2
- **Real-Time Monitoring:** Health check endpoints (`/api/health`, `/api/status`)

---

## 🚀 Quick Start (Local Development)

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and configure your credentials:
```bash
cp .env.example .env
```

### 3. Push Database Schema
```bash
npx drizzle-kit push
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the /77 SECURITY Dashboard.

---

## 🤖 Discord Developer Portal Setup

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Click **New Application** and name it `/77 SECURITY`.
3. In the **Bot** section:
   - Click **Add Bot**.
   - Enable **Privileged Gateway Intents**:
     - ✅ **PRESENCE INTENT**
     - ✅ **SERVER MEMBERS INTENT**
     - ✅ **MESSAGE CONTENT INTENT**
   - Click **Reset Token** and copy the token into `DISCORD_BOT_TOKEN` in `.env`.
4. In the **OAuth2** section:
   - Copy **Client ID** into `DISCORD_CLIENT_ID` in `.env`.
   - Copy **Client Secret** into `DISCORD_CLIENT_SECRET` in `.env`.
   - Add Redirect URI: `http://localhost:3000/api/auth/callback` (or your domain URL in production).

### Bot Invite Link Generator
Construct your bot invite link using your `CLIENT_ID`:
```
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

---

## 🐳 Production VPS Deployment (Docker Compose)

To run /77 SECURITY 24/7 on a VPS (Ubuntu, Debian, DigitalOcean, Hetzner, AWS, etc.):

```bash
# 1. Clone repository
git clone https://github.com/your-repo/77-security.git
cd 77-security

# 2. Configure .env file
cp .env.example .env
nano .env # Edit secrets

# 3. Spin up Docker containers in detached mode
docker-compose up -d --build

# 4. View live logs
docker-compose logs -f app
```

---

## 🔄 Production VPS Deployment (PM2 without Docker)

```bash
# 1. Install PM2 globally
npm install -g pm2

# 2. Build Next.js application
npm run build

# 3. Start process with PM2
pm2 start ecosystem.config.js

# 4. Enable auto-start on VPS boot
pm2 startup
pm2 save
```

---

## 📊 Health Checks & 24/7 Monitoring

- Health Check Endpoint: `GET /api/health`
- Live System Metrics Endpoint: `GET /api/status`

Use automated monitoring services like UptimeRobot or Better Stack pointing to `https://your-domain.com/api/health`.

---

## 🛡️ Security System Features

- **Anti-Nuke:** Sliding window rate limiters for mass channel delete/create, role delete/create, webhook creation, bans, and kicks.
- **Anti-Raid:** High join velocity detection, account age verification, and automatic temporary lockdown.
- **Anti-Spam:** Flood protection, mention spam filters, caps percentage caps, and invite/external link blocking.
- **AutoMod:** Custom profanity keyword filter and domain white-listing.
- **Verification System:** Interactive Discord button verification component with minimum account age enforcement.
- **Whitelist System:** User, Role, and Bot exemptions.
- **Emergency Server Lockdown:** Large emergency lockdown button with administrator confirmation modal.
