# ReuseHub — Smart Student Resource Sharing Marketplace

**Tagline:** *Give Resources a Second Life.*

ReuseHub is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) student-to-student resource sharing marketplace where students can **sell, rent, exchange, or lend** unused academic and technical resources within their campus community.

---

## Problem Statement

Students frequently purchase expensive textbooks, scientific calculators, laboratory equipment, and project kits for a single semester, leaving them unused afterward. Meanwhile, other students struggle to afford or source these same items. ReuseHub solves this by providing a dedicated, peer-to-peer campus marketplace with zero administrative middlemen.

---

## Key Features

- **Student-Only Marketplace (No Admin):** Every registered user has the same Student role with strict backend ownership checks.
- **4 Resource Sharing Modes:** Sell, Rent (per day/week with overlap prevention), Exchange, and Lend (free or paid).
- **Cloudinary Image Management:** Multi-image upload (up to 5 images), primary image selection, format/size validation, and automatic cleanup on deletion.
- **Server-Side Search & Filtering:** Search by item name, category, brand, or college; filter by listing type, category, price range, condition, and availability; sort and paginate.
- **Real-Time Chat (Socket.IO):** Authenticated WebSocket connections, persistent MongoDB message history, online/offline status, unread counts, and auto-scroll.
- **Request Management:** Complete workflows for Rental, Exchange, and Lending requests (`pending`, `accepted`, `rejected`, `cancelled`, `completed`).
- **Wishlist & Notifications:** Save items for later and receive real-time + persistent notifications.
- **Ratings, Reviews & Reporting:** 1–5 star peer reviews after completed transactions and listing reporting.

---

## Technology Stack

- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, React Hook Form, Zod, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, Socket.IO, Multer, Zod
- **Media Storage:** Cloudinary
- **Security:** Helmet, CORS, Express Rate Limit, dotenv

---

## Folder Structure

```text
reusehub/
├── backend/
│   ├── config/         # MongoDB & Cloudinary configuration
│   ├── controllers/    # Route handlers
│   ├── middleware/     # JWT auth, Multer upload, error handling
│   ├── models/         # 9 Mongoose schemas
│   ├── routes/         # Express REST API routes
│   ├── services/       # Cloudinary & notification services
│   ├── sockets/        # Socket.IO authentication & room handlers
│   ├── utils/          # ApiError, ApiResponse, asyncHandler
│   ├── validators/     # Zod request validation schemas
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/        # Axios instance with JWT interceptors
    │   ├── components/ # Reusable UI, listing, and notification components
    │   ├── context/    # AuthContext & SocketContext
    │   ├── pages/      # Home, Explore, ListItem, ListingDetails, MyListings, MyRequests, Messages, Wishlist, Notifications, Profile, Login, Register
    │   ├── routes/     # ProtectedRoute
    │   └── utils/      # Constants & helpers
    ├── .env.example
    └── vite.config.js
```

---

## Database Collections

1. `users` — Student accounts, academic details, ratings, completed transactions
2. `listings` — Resource details, conditional pricing/terms, Cloudinary images, pickup details
3. `conversations` — Listing-scoped 1-to-1 chat threads with unread counts
4. `messages` — Persistent chat messages
5. `requests` — Rental, exchange, and lending requests with status tracking
6. `wishlists` — Saved listings per user
7. `notifications` — Persistent & real-time user notifications
8. `reviews` — Post-transaction 1–5 star ratings and comments
9. `reports` — User-submitted listing reports

---

## API Overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/users/:id/profile`, `PUT /api/users/profile`, `PUT /api/users/change-password`
- `GET /api/listings`, `GET /api/listings/my`, `GET /api/listings/:id`, `POST /api/listings`, `PUT /api/listings/:id`, `PATCH /api/listings/:id/status`, `DELETE /api/listings/:id`
- `POST /api/upload/images`, `DELETE /api/upload/images/:publicId`
- `POST /api/requests`, `GET /api/requests/sent`, `GET /api/requests/received`, `PATCH /api/requests/:id/accept|reject|cancel|complete`
- `POST /api/conversations`, `GET /api/conversations`, `GET /api/conversations/:id/messages`, `POST /api/conversations/:id/messages`
- `GET /api/wishlist`, `POST /api/wishlist/:listingId`, `DELETE /api/wishlist/:listingId`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- `POST /api/reviews`, `GET /api/reviews/user/:userId`
- `POST /api/reports`

---

## Setup & Installation

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI, JWT secret, and Cloudinary credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/reusehub
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## Testing Checklist

1. Register two student accounts and verify login, logout, and browser refresh persistence.
2. Create **Sell**, **Rent**, **Exchange**, and **Lend** listings with multiple Cloudinary images.
3. Search, filter, sort, and paginate listings on `/explore`.
4. Send rental, exchange, and lending requests; test accept, reject, cancel, and complete flows.
5. Chat in real time between two accounts and verify message persistence across reloads.
6. Test wishlist add/remove, notifications, post-transaction reviews, and listing reports.

---

## Screenshots

### Home Page
![Home Page](docs/home.png)

### Explore Marketplace
![Explore Marketplace](docs/explore.png)

### Listing Details
![Listing Details](docs/listing-details.png)

### My Listings
![My Listings](docs/my-listing.png)

---

## AI Development Experience (Code0)

I used the **Code0 VS Code extension** as a pair-programming assistant while building ReuseHub. Below are 5 specific development activities where Code0 accelerated delivery, along with what I independently verified:

1. **Layered Backend Scaffolding & Error Handling**
   - *How Code0 helped:* Generated the boilerplate for `ApiError`, `ApiResponse`, `asyncHandler`, and the centralized `errorHandler` middleware (`CastError`, duplicate key `11000`, `ValidationError`, and JWT errors).
   - *Independently verified:* Tested invalid ObjectIds, duplicate email registration, and missing JWT tokens against `/api/auth` and `/api/listings` to confirm consistent JSON error responses and HTTP status codes.
   - *Outcome:* Clean, uniform error handling across all 9 Express route modules without repetitive `try/catch` blocks.

2. **Dynamic Listing Form & Conditional Zod Validation**
   - *How Code0 helped:* Drafted the conditional Zod `superRefine` rules in `backend/validators/listingValidator.js` and the dynamic form sections in `frontend/src/pages/ListItem.jsx` for Sell, Rent, Exchange, and Lend modes.
   - *Independently verified:* Checked edge cases such as `maxDuration < minDuration` on rentals and switching listing types in the UI before previewing.
   - *Outcome:* Type-safe, validated multi-mode listing creation with a pre-publish preview step.

3. **Cloudinary Multi-Image Upload & Orphan Cleanup**
   - *How Code0 helped:* Structured `uploadMiddleware.js` (Multer memory storage + 5MB/5-file limits) and `cloudinaryService.js` (`uploadImageBuffer` stream + `deleteMultipleImages`).
   - *Independently verified:* Verified MIME-type rejection, file-size limits, and cleanup logic when deleting a listing or removing an uploaded image.
   - *Outcome:* Secure server-side image uploads with zero Cloudinary API secrets exposed to the frontend.

4. **Socket.IO Real-Time Chat & Room Authorization**
   - *How Code0 helped:* Implemented the JWT handshake middleware and `join_conversation` / `receive_message` event flow in `backend/sockets/socketHandler.js` and `frontend/src/pages/Messages.jsx`.
   - *Independently verified:* Checked that unauthenticated socket connections are rejected and that users can only join `conv:<id>` rooms if they are in `Conversation.participants`.
   - *Outcome:* Real-time, persistent 1-to-1 messaging with online status indicators and unread counts.

5. **Debugging Mongoose 9 `pre('save')` Hook Issue**
   - *How Code0 helped:* Diagnosed the `500 Internal Server Error: next is not a function` during user registration by identifying that Mongoose 9 `async` pre-save hooks no longer accept a `next` callback.
   - *Independently verified:* Updated `backend/models/User.js`, re-tested `User` model loading, and confirmed registration succeeded.
   - *Outcome:* Resolved the registration blocker cleanly.

---

## Known Limitations

- Online payment gateway integration is intentionally omitted in this initial version.
- Chat currently supports text messaging (schema is extensible for future attachments).
#   r e u s e H u b  
 