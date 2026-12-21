# HelpDesk Lite: Frontend

Web interface for the HelpDesk Lite IT ticketing API. Employees raise tickets, agents and admins work on them, and admins see an SLA report.

## Tech stack

- React 19 and TypeScript, built with Vite
- React Router for pages
- TanStack Query for server data (loading, error and cache states)
- React Hook Form and Zod for forms and validation
- Tailwind CSS for styling
- Sonner for toast messages
- Vitest and Testing Library for tests

## Features

- Log in and register (new accounts are always employees)
- Ticket list with server-side status and priority filters and pagination, kept in the URL
- Ticket detail page with comments
- Create ticket and add comment forms, with `422` errors shown under the fields
- Agents and admins can assign tickets and change their status
- Admin-only SLA report page
- Protected routes, automatic redirect to login on `401`, and logout

## Roles

| Role | Can do |
|---|---|
| Employee | Create tickets, view and comment on their own tickets |
| Agent | Everything an employee can, plus assign tickets and change status |
| Admin | Everything an agent can, plus view the SLA report |

The interface hides actions a user can't use, but the backend enforces every permission.

## Getting started

You need Node.js 20.19 or newer and the HelpDesk Lite backend running.

```bash
cd frontend
npm install
cp .env.example .env.development
npm run dev
```

The app runs at `http://localhost:5173`. The backend must allow this address in its CORS settings.

## Environment variables

| Variable | Meaning |
|---|---|
| `VITE_API_URL` | Base URL of the API, without a trailing slash |

Values are embedded in the built files and visible in the browser, so never put secrets in them. The app stops with an error if `VITE_API_URL` is missing.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm test` | Runs the tests once |
| `npm run lint` | Checks the code with ESLint |
| `npm run build` | Type-checks and creates the production build in `dist` |
| `npm run preview` | Serves the production build locally |

## Project structure

```
src/
  api.ts          all calls to the backend, token handling, error parsing
  errors.ts       turns errors into messages for the screen
  types.ts        TypeScript versions of the backend schemas
  constants.ts    statuses, priorities and safe URL parsing
  auth/           login state (context, provider, useAuth hook)
  components/     reusable pieces (TicketCard, Pagination, CommentForm, ...)
  pages/          one component per screen
```

## Deploying

1. Set `VITE_API_URL` in `.env.production` to the real API address.
2. Add the website's address to `allow_origins` in the backend's CORS settings.
3. Run `npm run build` and upload the `dist` folder.
4. Configure the host to answer every path with `index.html`, because this is a single-page app.

## Known limitations

- The login token is stored in `localStorage`. An `httpOnly` cookie would be safer, but it needs backend changes.
- The API has no endpoint that lists agents, so tickets are assigned by entering a user id.
- Tickets and comments show user ids, not names, because the API schemas only return ids.
- Test coverage is small: URL parsing and pagination.