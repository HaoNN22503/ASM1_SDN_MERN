# Copilot Instructions for AI Agents

## Project Overview

- This is a full-stack MERN (MongoDB, Express, React, Node.js) perfume management system, split into `backend/` (Node.js/Express/MongoDB) and `frontend/` (React + TypeScript, Vite, Tailwind CSS).
- The frontend is a modern React SPA using TypeScript, Tailwind CSS, DaisyUI, and React Router. The backend exposes a REST API with JWT authentication and role-based access.

## Key Architectural Patterns

- **Frontend**: Organized by feature (pages, components, layouts, types). Admin and user flows are separated in `src/pages/admin/` and `src/pages/`.
  - State is managed locally in components; API calls are made directly via `fetch`.
  - Type definitions are in `src/types/index.ts`.
  - UI uses Tailwind CSS and DaisyUI. Custom styles in `src/index.css`.
- **Backend**: RESTful API with clear separation:
  - `models/` (Mongoose schemas), `controllers/` (business logic), `routes/` (API endpoints), `middleware/` (auth, admin checks), `config/` (DB connection).
  - JWT-based authentication, role-based access (admin/member/public), and owner-only restrictions for profile/comment edits.
  - Data seeding via `scripts/seedData.js`.

## Developer Workflows

- **Frontend**:
  - Install: `npm install` in `frontend/`
  - Dev server: `npm run dev` (http://localhost:5173)
  - Build: `npm run build`
  - Lint: `npm run lint`
- **Backend**:
  - Install: `npm install` in `backend/`
  - Create `.env` (see `backend/README.md` for template)
  - Seed DB: `node scripts/seedData.js`
  - Start: `npm run dev` (http://localhost:5000)

## Project-Specific Conventions

- **Perfume images**: `uri` is an array of image URLs (frontend expects this for display).
- **Admin-only actions**: Creating/updating/deleting perfumes/brands and viewing all members.
- **Rating system**: 1-3 stars only (not 1-5).
- **One comment per perfume per member** (enforced in backend).
- **API endpoints**: See `backend/API_ENDPOINTS.md` and `backend/README.md` for full list and usage examples.
- **Authentication**: JWT tokens required for protected/admin routes. Store token in localStorage (frontend).
- **Mock data**: Some frontend pages may use mock data if backend is not running.

## Integration Points

- **Frontend-backend communication**: All API calls are to `http://localhost:5000/api/*`.
- **Type safety**: Use types from `src/types/index.ts` for API data.
- **Custom UI**: Use Tailwind utility classes and DaisyUI components for all new UI work.

## Examples

- To add a new admin page, create a file in `src/pages/admin/`, use local state for form data, and call the backend API as shown in `Perfumes.tsx`.
- To add a new API endpoint, define a Mongoose model, controller, and route in `backend/`, and update `API_ENDPOINTS.md`.

## References

- See `frontend/README.md` and `backend/README.md` for more details on setup, features, and conventions.
- For backend API schemas and rules, see the "Schemas" and "Authorization Rules" sections in `backend/README.md`.

---

If you are unsure about a workflow or convention, check the relevant `README.md` or existing code in the corresponding directory.
