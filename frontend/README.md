# Araluxe - Premium Perfumes (React TypeScript Version)

This is a React TypeScript conversion of the original EJS-based Araluxe perfume e-commerce website, built with Vite and Tailwind CSS.

## Features

- 🎨 Beautiful UI with Tailwind CSS and DaisyUI
- ⚡ Fast development with Vite
- 🔒 TypeScript for type safety
- 🛣️ React Router for navigation
- 📱 Fully responsive design
- 🎭 Smooth animations and transitions
- 🔐 Mock authentication system
- 👑 Admin dashboard
- 🛍️ Product catalog with filtering
- ⭐ Product reviews and ratings

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **DaisyUI** - Tailwind CSS component library
- **React Router** - Client-side routing
- **Font Awesome** - Icons

## Project Structure

```
asm-mern/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Profile.tsx
│   │   ├── PerfumeDetail.tsx
│   │   └── admin/
│   │       └── Dashboard.tsx
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Steps

1. Navigate to the project directory:

```bash
cd "c:\FPT university\SDN302\ASM_EJS\asm-mern"
```

2. Install dependencies:

```bash
npm install
```

or if you prefer yarn:

```bash
yarn install
```

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

Create an optimized production build:

```bash
npm run build
```

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Pages

### Public Pages

- **Home** (`/`) - Product listing with search and filters
- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user registration
- **Perfume Detail** (`/perfume/:id`) - Detailed product view with reviews

### Protected Pages

- **Profile** (`/profile`) - User profile management
- **Admin Dashboard** (`/admin/dashboard`) - Admin panel (requires admin privileges)

## Mock Data

The application currently uses mock data for demonstration purposes. In a production environment, you would replace these with actual API calls to your backend.

### Mock Users

- **Regular User**: Any email with any password
- **Admin User**: `admin@araluxe.com` with any password

## Features Comparison with EJS Version

This React version maintains feature parity with the original EJS version:

✅ Responsive header with navigation
✅ Hero section with search filters
✅ Product catalog with grid layout
✅ Brand showcase
✅ Collection galleries
✅ Product detail pages
✅ User authentication (login/register)
✅ User profile management
✅ Admin dashboard
✅ Review and rating system
✅ Premium product badges (Extrait)
✅ Footer with links

## Styling

The project uses Tailwind CSS with DaisyUI for components. Custom animations and styles are defined in `src/index.css`.

### Color Scheme

- Primary: Black
- Accent: Amber/Yellow (for premium products)
- Background: Gradient (gray-50 to gray-100)

## Future Enhancements

- [ ] Connect to real backend API
- [ ] Implement real authentication with JWT
- [ ] Add shopping cart functionality
- [ ] Implement payment integration
- [ ] Add wishlist feature
- [ ] Implement search with debouncing
- [ ] Add loading states
- [ ] Error boundary components
- [ ] Unit and integration tests
- [ ] Accessibility improvements

## License

This project is for educational purposes.

## Credits

Original EJS version design and concept by the ASM_EJS project team.
React TypeScript conversion with modern best practices.
