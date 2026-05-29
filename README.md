# NeonStream IPTV

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/DallasVirem/NeoStream-iptv)

A modern full-stack application template built with React, Vite, Tailwind CSS, and Cloudflare Workers. It features Durable Objects for scalable state management, a REST API powered by Hono, and a polished frontend with shadcn/ui components.

## Key Features

- Full-stack architecture with React frontend and Cloudflare Workers backend
- Durable Object entities for Users and Chat Boards with indexed storage
- Type-safe API with Hono and shared TypeScript types
- Responsive UI built with Tailwind CSS and shadcn components
- Dark mode support and theme toggling
- Real-time demo interactions and error handling
- Ready for deployment on Cloudflare's global network

## Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Router
- **Backend**: Cloudflare Workers, Hono, Durable Objects
- **Tooling**: Bun, Wrangler, ESLint, PostCSS
- **Other**: Immer, Zod, Sonner for toasts, Lucide icons

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (recommended package manager)
- Cloudflare account (for deployment)

### Installation

```bash
bun install
```

### Development

Start the local development server:

```bash
bun dev
```

The app will be available at `http://localhost:3000`. The API runs alongside the frontend via the Cloudflare Vite plugin.

### Building

```bash
bun run build
```

Preview the production build:

```bash
bun run preview
```

## API Endpoints

The worker exposes the following routes (extend in `worker/user-routes.ts`):

- `GET /api/health` — Health check
- `GET /api/users` — List users (with pagination)
- `POST /api/users` — Create user
- `DELETE /api/users/:id` — Delete user
- `GET /api/chats` — List chats
- `POST /api/chats` — Create chat
- `GET /api/chats/:chatId/messages` — List messages
- `POST /api/chats/:chatId/messages` — Send message
- Additional delete-many endpoints for bulk operations

## Deployment

Deploy to Cloudflare Workers with a single command:

```bash
bun run deploy
```

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/DallasVirem/NeoStream-iptv)

This uses Wrangler to deploy both the static assets and the Worker. Make sure your `wrangler.jsonc` configuration is correct before deploying.

## Project Structure

- `src/` — React application source
- `worker/` — Cloudflare Worker code, entities, and routes
- `shared/` — Shared types and mock data
- Configuration files for Vite, TypeScript, Tailwind, and ESLint

## Contributing

Contributions are welcome. Please open an issue first to discuss changes. Follow the existing code style and ensure all TypeScript checks pass.

## License

This project is licensed under the MIT License. See the LICENSE file for details.