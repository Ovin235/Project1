# Online Store Frontend

A production-ready single-page online convenience store built with React 18, Vite, and TypeScript.

## Features

- Responsive design with TailwindCSS
- Client-side search and filtering
- Shopping cart with localStorage persistence
- User profiles and order history
- Simulated checkout process
- Product categorization and tagging

## Tech Stack

- React 18 with TypeScript
- Vite for build tooling
- React Router for navigation
- Zustand for state management
- TailwindCSS for styling
- Zod for form validation
- Vitest + React Testing Library for testing

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone the repository (or create a new one, see Share on GitHub below)
```bash
git clone https://github.com/yourusername/online-store-frontend.git
cd online-store-frontend
```

2. Install dependencies
```bash
npm install
```

3. Start development server
```bash
npm run dev
```

4. Build for production
```bash
npm run build
```

5. Preview production build
```bash
npm run preview
```

## Project Structure

```
/online-store-frontend/
  public/
    data/           # Static JSON data files
    images/         # Product images (optional; dynamic images resolve online)
    favicon.svg
    robots.txt
  src/
    pages/          # Route components
    components/     # Reusable UI components
    store/          # Zustand state management
    lib/           # Utilities and helpers
    styles/        # Global CSS and Tailwind
```

## Updating Product Data

The store's product catalog is managed through static JSON files in `/public/data/`:

- `products.json`: Product catalog with details and inventory
- `categories.json`: Available product categories
- `tags.json`: Product tags for filtering

To update the catalog:

1. Edit the relevant JSON file in `/public/data/`
2. Follow the existing schema format
3. (Optional) If you want fixed images, add them to `/public/images/` and point `image_url` there. By default, images resolve dynamically online.
4. Rebuild and deploy

## Local Storage Structure

The application uses the following localStorage keys:

- `ls_user_v1`: User profile information
- `ls_cart_v1`: Shopping cart state
- `ls_orders_v1`: Order history
- `ls_saved_v1`: Saved items for later

Each key uses a versioned schema for future compatibility.

## Limitations of Frontend-Only Design

1. No real authentication or authorization
2. Limited inventory management (static data)
3. No real payment processing
4. Simulated order tracking
5. Data persistence limited to browser storage
6. No real-time inventory updates

## Testing

Run tests with:
```bash
npm test
```

Key test coverage areas:
- Search and filter logic
- Shopping cart operations
- Local storage operations
- Checkout flow

## License

MIT

---

## Share on GitHub

Follow these steps to push this project to GitHub and optionally host it with GitHub Pages.

### 1) Initialize git and commit locally (Windows PowerShell)

```powershell
cd D:\SWE30003\online-store-frontend
git init
git add .
git commit -m "Initial commit"
```

If you haven't set your git identity yet:

```powershell
git config user.name "Your Name"
git config user.email "you@example.com"
```

### 2) Create a new repo on GitHub

1. Go to https://github.com/new
2. Name it (e.g., `online-store-frontend`), keep it Public, and create the repo
3. Copy the remote URL (HTTPS is easiest)

### 3) Add the remote and push

```powershell
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

That’s it—share the repo URL with friends so they can view the code and run it locally.

## Optional: Deploy to GitHub Pages (hosted link)

This repo includes an Actions workflow at `.github/workflows/deploy-pages.yml` to deploy to GitHub Pages on every push to `main`.

Steps to enable:
1. In GitHub repo Settings → Pages:
  - Source: “GitHub Actions”
2. Push to `main` and wait for the “Deploy to GitHub Pages” workflow to finish.
3. Your site will be at: `https://<your-username>.github.io/<your-repo>/`

Notes:
- The workflow builds with a `--base=/<repo-name>/` flag so Vite asset paths work on project pages.
- If you use a custom domain, you can remove the base flag and configure DNS accordingly.

## How friends can run it locally

```powershell
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
npm run dev
```