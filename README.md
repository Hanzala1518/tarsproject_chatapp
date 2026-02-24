# Tars Chat — Real-Time Messaging App

A full-featured real-time chat application built with **Next.js 14**, **Convex**, **Clerk**, and **Tailwind CSS**. Supports direct messaging, group chats, emoji reactions, link previews, pinned messages, typing indicators, and online presence — all powered by real-time subscriptions.

---

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Next.js | 14 (App Router) | React framework with server components |
| TypeScript | 5.x (strict) | Type safety across client & server |
| Tailwind CSS | v4 | Utility-first styling |
| shadcn/ui | latest | Accessible, composable UI components |
| Convex | 1.32+ | Real-time backend, database, and serverless functions |
| Clerk | @clerk/nextjs | Authentication, user management, webhooks |
| svix | latest | Clerk webhook signature verification |
| sonner | latest | Toast notifications |

---

## Features

### 14 Required Features
1. **User Authentication** — Clerk-powered sign-up/sign-in with email and Google
2. **User Profiles** — Auto-synced from Clerk with avatar, name, email
3. **Direct Messaging** — One-on-one conversations between any two users
4. **Group Chats** — Create named group conversations with multiple members
5. **Real-Time Messaging** — Messages appear instantly via Convex subscriptions
6. **Message Deletion** — Soft-delete own messages ("This message was deleted")
7. **Typing Indicators** — Real-time "X is typing…" with animated dots
8. **Online Presence** — Green dot indicator with heartbeat + visibility API
9. **Unread Message Counts** — Red badge per conversation in sidebar
10. **Conversation Search** — Filter sidebar conversations by name
11. **Message Search** — Full-text search within a conversation with highlighted matches
12. **Emoji Reactions** — 5-emoji reaction bar (👍 ❤️ 😂 😮 😢) with toggle and counts
13. **Responsive Design** — Mobile-first with sidebar/chat toggle
14. **Error Handling** — Error boundaries, toast notifications, retry on send failure

### 3 Bonus Features
15. **Link Previews** — Server-side OG meta extraction stored on message records
16. **Pinned Messages** — Pin a message per conversation, banner with jump-to
17. **UI Polish** — CSS animations, sticky header with backdrop blur, accessibility (aria-labels, focus rings)

---

## Project Structure

```
tars-chat/
├── app/
│   ├── globals.css                     # Tailwind imports, CSS variables, animations
│   ├── layout.tsx                      # Root layout: ClerkProvider + ConvexClientProvider + Toaster
│   ├── page.tsx                        # Next.js root page (redirects to main)
│   ├── (auth)/
│   │   ├── layout.tsx                  # Centered gradient layout for auth pages
│   │   ├── sign-in/[[...sign-in]]/
│   │   │   └── page.tsx               # Clerk SignIn component
│   │   └── sign-up/[[...sign-up]]/
│   │       └── page.tsx               # Clerk SignUp component
│   └── (main)/
│       ├── error.tsx                   # Error boundary for main route group
│       ├── layout.tsx                  # Sidebar + chat area layout with mobile toggle
│       ├── loading.tsx                 # Full skeleton loading state
│       ├── page.tsx                    # Welcome screen (no conversation selected)
│       └── conversation/[id]/
│           └── page.tsx               # Conversation page: header + ChatWindow + search
├── components/
│   ├── chat/
│   │   ├── ChatWindow.tsx             # Message list, pinned banner, scroll management
│   │   ├── LinkPreviewCard.tsx        # OG link preview card (image, title, description)
│   │   ├── MessageBubble.tsx          # Individual message: bubble, reactions, actions
│   │   ├── MessageInput.tsx           # Auto-resize textarea with typing hook
│   │   ├── MessageSearch.tsx          # Sheet with debounced search + highlighted results
│   │   ├── MessageSkeleton.tsx        # Loading skeleton for message list
│   │   ├── NewMessagesBanner.tsx      # "↓ New messages" scroll-to-bottom button
│   │   └── TypingIndicator.tsx        # Animated "X is typing…" indicator
│   ├── layout/
│   │   └── Sidebar.tsx                # Sidebar: header, search, conversation list
│   ├── providers/
│   │   ├── ConversationContext.tsx     # React context for active conversation + mobile toggle
│   │   └── ConvexClientProvider.tsx    # ConvexProviderWithClerk wrapper
│   ├── sidebar/
│   │   ├── ConversationItem.tsx       # Conversation row: avatar, preview, unread badge
│   │   ├── CreateGroupModal.tsx       # Sheet for creating group chats
│   │   └── UserSearchModal.tsx        # Sheet for finding users + starting DMs
│   ├── ui/                            # shadcn/ui components (avatar, button, input, etc.)
│   └── users/
│       ├── UserAvatar.tsx             # Avatar with initials fallback + online dot
│       └── UserCard.tsx               # User row for search modals
├── convex/
│   ├── auth.config.ts                 # Clerk JWT provider configuration
│   ├── conversations.ts               # CRUD: getOrCreate, list, getById, pin, createGroup
│   ├── http.ts                        # HTTP router for Clerk webhook endpoint
│   ├── messages.ts                    # CRUD: send, list, delete, markRead, search, link preview
│   ├── reactions.ts                   # toggleReaction mutation + getReactions query
│   ├── schema.ts                      # Database schema: 6 tables with indexes
│   ├── typing.ts                      # Typing indicator: upsert, clear stale, get
│   └── users.ts                       # User management: getMe, upsert, presence, webhook sync
├── hooks/
│   ├── useAutoScroll.ts               # Auto-scroll to bottom + new messages banner
│   ├── useCurrentUser.ts              # Hook wrapping api.users.getMe query
│   ├── useOnlinePresence.ts           # Heartbeat + visibility change + cleanup
│   └── useTyping.ts                   # Debounced typing indicator mutation
├── lib/
│   ├── constants.ts                   # EMOJI_SET, timing constants
│   └── utils.ts                       # cn(), formatTimestamp(), truncate(), extractUrls()
├── middleware.ts                       # Clerk auth middleware (protects all except public routes)
├── next.config.ts                     # Next.js config with Clerk image domains
├── .env.local                         # Environment variables (not committed)
├── .gitignore                         # Ignores node_modules, .next, .env*, convex/_generated
├── package.json                       # Dependencies and scripts
└── tsconfig.json                      # TypeScript strict mode config
```

---

## Prerequisites

- **Node.js 18+** (with npm)
- A **Clerk** account — free at [clerk.com](https://clerk.com)
- A **Convex** account — free at [convex.dev](https://convex.dev)
- A **Vercel** account for deployment — free at [vercel.com](https://vercel.com)

---

## Local Setup — Step by Step

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/tars-chat.git
cd tars-chat
npm install
```

### 2. Set up Convex

```bash
npx convex dev
```

- This will prompt you to log in to Convex and create a new project
- It will output your `NEXT_PUBLIC_CONVEX_URL` — copy it
- **Keep this terminal running** — it deploys schema changes automatically

### 3. Set up Clerk

1. Go to [clerk.com](https://clerk.com) → **Create application**
2. Enable **Email** and **Google** as sign-in methods
3. Go to **API Keys** → copy the **Publishable Key** and **Secret Key**
4. Go to **JWT Templates** → click **"New template"** → select **"Convex"**
5. Copy the **Issuer URL** — this is your `CLERK_JWT_ISSUER_DOMAIN`
6. Go to **Webhooks** → **Add Endpoint**
   - **URL:** `https://YOUR_CONVEX_DEPLOYMENT.convex.site/clerk-webhook`
     - Find your HTTP Actions URL in the Convex dashboard: **Settings → URL & Deploy Key → HTTP Actions URL**
     - It ends in `.convex.site` (NOT `.convex.cloud`)
   - **Subscribe to events:** `user.created`, `user.updated`
   - Copy the **Signing Secret** → this is your `CLERK_WEBHOOK_SECRET`

### 4. Fill in .env.local

Create a `.env.local` file in the project root:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=     # From Clerk Dashboard → API Keys
CLERK_SECRET_KEY=                       # From Clerk Dashboard → API Keys

# Clerk JWT for Convex
CLERK_JWT_ISSUER_DOMAIN=               # From Clerk Dashboard → JWT Templates → Convex → Issuer

# Clerk Webhook
CLERK_WEBHOOK_SECRET=                  # From Clerk Dashboard → Webhooks → Signing Secret

# Clerk Routes
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Convex
NEXT_PUBLIC_CONVEX_URL=                # Output from `npx convex dev`
```

### 5. Run the app

In one terminal (keep running):
```bash
npx convex dev
```

In a second terminal:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Test real-time features

1. Open two browser windows (or use an incognito window for the second)
2. Sign up as two different users
3. Start a conversation and test:
   - Sending messages (should appear instantly in both windows)
   - Typing indicators (type in one, see dots in the other)
   - Online presence (green dot appears when both are active)
   - Emoji reactions, message deletion, pinning

---

## Convex Database — Tables Reference

### `users`

Stores all app users, synchronized from Clerk.

| Field | Type | Purpose |
|-------|------|---------|
| `clerkId` | `string` | Clerk's user ID (subject) |
| `name` | `string` | Display name |
| `email` | `string` | Email address |
| `imageUrl` | `string?` | Profile picture URL |
| `isOnline` | `boolean` | Current online status |
| `lastSeen` | `number` | Timestamp of last activity |

**Indexes:** `by_clerkId` (auth lookup), `by_name` (search), `by_online` (presence queries)

**Used by:** Authentication, user search, online presence, message sender display

---

### `conversations`

Stores all conversations (direct and group).

| Field | Type | Purpose |
|-------|------|---------|
| `type` | `"direct" \| "group"` | Conversation type |
| `participantIds` | `Id<"users">[]` | All member user IDs |
| `groupName` | `string?` | Group chat display name |
| `groupCreatorId` | `Id<"users">?` | Who created the group |
| `lastMessageId` | `Id<"messages">?` | Latest message reference |
| `lastMessageAt` | `number?` | Timestamp for sorting |
| `pinnedMessageId` | `Id<"messages">?` | Currently pinned message |

**Indexes:** `by_lastMessageAt` (sort sidebar)

**Used by:** Sidebar listing, conversation page, pinned messages

---

### `conversationMembers`

Join table linking users to conversations with read tracking.

| Field | Type | Purpose |
|-------|------|---------|
| `conversationId` | `Id<"conversations">` | Which conversation |
| `userId` | `Id<"users">` | Which user |
| `lastReadMessageId` | `Id<"messages">?` | Last message the user has seen |
| `lastReadAt` | `number?` | When they last read |

**Indexes:** `by_conversation`, `by_user`, `by_user_conversation` (composite lookup)

**Used by:** Unread counts, conversation membership checks, markRead

---

### `messages`

All chat messages with optional link preview data.

| Field | Type | Purpose |
|-------|------|---------|
| `conversationId` | `Id<"conversations">` | Parent conversation |
| `senderId` | `Id<"users">` | Who sent it |
| `content` | `string` | Message text |
| `isDeleted` | `boolean` | Soft-delete flag |
| `deletedAt` | `number?` | Deletion timestamp |
| `linkPreview` | `object?` | OG metadata: url, title, description, image, domain |

**Indexes:** `by_conversation` (list messages, ordered by `_creationTime`)

**Used by:** Chat window, message search, link previews, pinned messages

---

### `reactions`

Emoji reactions on messages.

| Field | Type | Purpose |
|-------|------|---------|
| `messageId` | `Id<"messages">` | Which message |
| `userId` | `Id<"users">` | Who reacted |
| `emoji` | `string` | The emoji character |

**Indexes:** `by_message` (get all reactions for a message), `by_message_user` (toggle check)

**Used by:** Reaction display under message bubbles, toggle reaction

---

### `typingIndicators`

Ephemeral records for typing status.

| Field | Type | Purpose |
|-------|------|---------|
| `conversationId` | `Id<"conversations">` | Which conversation |
| `userId` | `Id<"users">` | Who is typing |
| `updatedAt` | `number` | Last keystroke timestamp |

**Indexes:** `by_conversation`, `by_conversation_user` (upsert)

**Used by:** Typing indicator component, stale cleanup

---

## Deployment to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "feat: complete tars-chat implementation"
git push origin main
```

### 2. Deploy Convex to production

```bash
npx convex deploy
```

Copy the production Convex URL that is output.

### 3. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → Import your GitHub repo
2. Vercel auto-detects Next.js — no build config changes needed
3. Add **all** environment variables from `.env.local` to Vercel's **Environment Variables** settings
4. Use the **production** Convex URL (from `npx convex deploy`) for `NEXT_PUBLIC_CONVEX_URL`
5. Click **Deploy**

### 4. Update Clerk settings for production

1. In Clerk Dashboard → go to your **production instance** (or create one)
2. Add your Vercel domain to **"Allowed redirect URLs"**
3. Update the **webhook URL** to your production Convex HTTP endpoint:
   - `https://YOUR_CONVEX_PROD_DEPLOYMENT.convex.site/clerk-webhook`
   - This is the Convex HTTP Actions URL (found in Convex Dashboard → Settings), NOT your Vercel URL
4. Re-copy the production webhook **signing secret** and update `CLERK_WEBHOOK_SECRET` in Vercel env vars

### 5. Verify deployment

1. Visit your Vercel URL
2. Sign up and test messaging between two accounts
3. Check Convex dashboard → **Data** tab to verify records are being created

---

## Environment Variables Reference

| Variable | Required | Where to find it | Notes |
|----------|----------|-------------------|-------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk Dashboard → API Keys | Starts with `pk_test_` or `pk_live_` |
| `CLERK_SECRET_KEY` | Yes | Clerk Dashboard → API Keys | Starts with `sk_test_` or `sk_live_` |
| `CLERK_JWT_ISSUER_DOMAIN` | Yes | Clerk Dashboard → JWT Templates → Convex | Format: `https://xxx.clerk.accounts.dev` |
| `CLERK_WEBHOOK_SECRET` | Yes | Clerk Dashboard → Webhooks → Signing Secret | Starts with `whsec_` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Yes | Static | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Yes | Static | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | Yes | Static | `/` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | Yes | Static | `/` |
| `NEXT_PUBLIC_CONVEX_URL` | Yes | Output of `npx convex dev` | Ends in `.convex.cloud` |

---

## Common Issues & Fixes

| Problem | Cause | Fix |
|---------|-------|-----|
| "Unauthenticated" errors | Clerk JWT template not configured for Convex | Create a JWT template with "Convex" preset in Clerk Dashboard |
| Users not syncing | Webhook not set up or secret is wrong | Verify webhook URL ends in `.convex.site/clerk-webhook` and `CLERK_WEBHOOK_SECRET` matches |
| Real-time not working | Wrong `NEXT_PUBLIC_CONVEX_URL` | Ensure it matches your Convex deployment (dev vs prod) |
| Build fails with TS errors | Type mismatch | Run `npx tsc --noEmit` locally first |
| Messages not appearing | Convex dev not running | Run `npx convex dev` in a separate terminal |
| Blank page after sign-in | User not in database | Ensure `upsertUser` is called or webhook is active |

---

## Scripts

```bash
npm run dev          # Start Next.js dev server (port 3000)
npx convex dev       # Start Convex dev server (run in parallel)
npx tsc --noEmit     # Type check without building
npm run build        # Production build
npm run lint         # ESLint check
npx convex deploy    # Deploy Convex to production
```

---

## License

MIT
