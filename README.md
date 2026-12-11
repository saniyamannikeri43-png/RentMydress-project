# Rent My Dress — upgraded existing project

This is an enhancement of the supplied React + Vite frontend, Express backend and MongoDB/Mongoose application. It is still an **online dress rental** app; the admin catalogue is only one part of the customer rental journey.

## Project layout

- `Frontend/` — React, Vite, React Router and responsive CSS.
- `backend/` — Express API, JWT authentication, Mongoose models and routes.
- `backend/seed/seedDresses.js` — inserts 28 sample rental outfits across Party Wear, Traditional, Wedding, Casual, Western, Indo-Western, Gowns, Sarees and Kurtas.
- `backend/.env.example` and `Frontend/.env.example` — configuration templates.

The original `backend/.env` was deliberately not copied into this deliverable because it contains private connection credentials. Keep your existing `.env` locally and preserve its `MONGO_URI`; add the other variables shown below as needed.

## 1. Install

Use Node.js 20.19+ (Node 22 recommended).

Terminal 1:
```bash
cd backend
npm install
```

Terminal 2:
```bash
cd Frontend
npm install
```

## 2. Configure backend

Create or retain `backend/.env` (do not commit it):
```env
PORT=5000
MONGO_URI=your_existing_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret
CLIENT_URL=http://localhost:5173

# Razorpay online checkout (optional until supplied)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# SMTP password-reset emails
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

The MongoDB connection remains Mongoose and uses your existing `MONGO_URI`. The server now starts after MongoDB connects.

## 3. Add the 20 sample dresses

With MongoDB running and backend `.env` configured:
```bash
cd backend
npm run seed
```
The seed uses insert-if-missing semantics by dress name, so rerunning it will not overwrite edits to existing sample records. Product images use remote Unsplash image URLs; if a remote image fails, the UI uses `Frontend/public/dress-placeholder.svg`. Admins can provide multiple image URLs per dress.

## 4. Start the app

Backend:
```bash
cd backend
npm run dev
```
Frontend:
```bash
cd Frontend
npm run dev
```
Open the Vite URL (normally `http://localhost:5173`).

If your API runs elsewhere, set `Frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## 5. Create an administrator

1. Register a normal account through the website.
2. Add `ADMIN_EMAIL=the-registered-email@example.com` to `backend/.env`.
3. Run:
```bash
cd backend
npm run make-admin
```
4. Log out and back in. The Admin link appears for accounts with the `admin` role.

Never expose the admin promotion script or credentials to public users.

## 6. Payments

Razorpay checkout is wired to the booking flow. A booking is held for 15 minutes, and the backend checks overlapping dates before accepting a reservation. Payment is verified server-side using the Razorpay signature before the booking becomes `confirmed` and `paid`.

To enable live checkout, create a Razorpay account and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in backend `.env`. Use Razorpay test keys for development. Without credentials, the booking can be created but the payment endpoint intentionally reports that online payment is not configured; it does not pretend to charge a customer.

## 7. Password reset

Forgot-password and reset-password endpoints are implemented with hashed, expiring reset tokens. Configure SMTP values in backend `.env` to send reset emails. The link expires after 30 minutes.

## Separate admin workspace

- Dedicated admin interface at `http://localhost:5173/admin-panel` (separate sidebar and workspace; it does not use the customer storefront navigation).
- Overview cards for catalogue size, bookings, active reservations and paid booking value.
- Clothing collection grid with search, add/edit/delete controls, image URLs, categories, sizes, colours, stock, availability and homepage featured toggle.
- Booking management with status updates.
- Admin routes are protected by the backend JWT `admin` role. The admin link is only shown to promoted admin accounts.

To grant admin access, follow section 5 below.

## Implemented customer features

- Home page, fashion banner, popular dresses, responsive navigation and footer.
- MongoDB-backed catalogue, 20 seeded dresses, search, category, maximum-price filter and sorting.
- Dress detail view with image gallery support, sizes, colours, rental rate, availability and reviews.
- Date-based rental price calculation and overlap protection.
- My Bookings, Razorpay checkout integration and payment confirmation.
- Registration/login validation, password visibility, confirm password and reset flow.
- Wishlist and editable profile.
- Admin catalogue CRUD and rental booking status management.

## Verification notes

- Backend JavaScript files were checked with `node --check`.
- Frontend JSX/JavaScript source files were parsed with the Babel JSX parser.
- A production Vite build could not be completed in this environment because the uploaded `node_modules` directory is missing the platform-specific Rolldown native binding. Run `npm install` in `Frontend/` on your machine, then `npm run build`.
- Live MongoDB, SMTP and Razorpay flows require your own connection string and service credentials, so they must be tested in your environment.
