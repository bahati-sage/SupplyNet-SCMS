# Supply Chain Management System (SCMS)

A full-stack web application for **SupplyNet Ltd**, a logistics company in Musanze District, Northern Province, Rwanda. The system digitizes supplier, shipment, and delivery management processes.

## Tech Stack

- **Frontend:** React 18, React Router DOM v6, Axios, Tailwind CSS, Recharts
- **Backend:** Node.js, Express.js, MongoDB, Mongoose ODM
- **Authentication:** JWT, bcryptjs
- **Validation:** express-validator (backend), custom validation (frontend)

## Project Structure

```
bahati_National_Practical_Exam_2025/
├── backend-project/          # Express.js API server
│   ├── config/               # Database configuration
│   ├── controllers/          # Route handlers
│   ├── middleware/           # Auth & error middleware
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API route definitions
│   ├── utils/                # Validation rules
│   ├── .env                  # Environment variables
│   ├── package.json
│   └── server.js             # Entry point
├── frontend-project/         # React SPA
│   ├── public/
│   ├── src/
│   │   ├── components/       # Layout, common, charts, forms
│   │   ├── context/          # Auth context provider
│   │   ├── pages/            # All route pages
│   │   ├── services/         # Axios API service
│   │   ├── App.jsx           # Router configuration
│   │   └── index.jsx         # Entry point
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── ERD_Diagram.html          # Visual entity relationship diagram
└── README.md
```

## Prerequisites

- Node.js v16+
- MongoDB (local or Atlas)
- npm or yarn

## Installation & Setup

### 1. Clone the project

```bash
cd bahati_National_Practical_Exam_2025
```

### 2. Backend Setup

```bash
cd backend-project
npm install
```

Create a `.env` file (already provided) and update the values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/SCMS
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
RESET_TOKEN_EXPIRE=15
```

Start the backend server:

```bash
npm run dev
# or
npm start
```

The API runs on `http://localhost:5000`.

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend-project
npm install
```

Create a `.env` file in the frontend root:

```
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

The app runs on `http://localhost:3000`.

## API Endpoints

### Authentication

| Method | Endpoint                        | Description        | Auth |
|--------|---------------------------------|--------------------|------|
| POST   | /api/auth/register              | Register user      | No   |
| POST   | /api/auth/login                 | Login user         | No   |
| POST   | /api/auth/forgot-password       | Request reset      | No   |
| PUT    | /api/auth/reset-password/:token | Reset password     | No   |
| GET    | /api/auth/me                    | Get current user   | Yes  |

### Suppliers

| Method | Endpoint             | Description      | Auth |
|--------|----------------------|------------------|------|
| POST   | /api/suppliers       | Create supplier  | Yes  |
| GET    | /api/suppliers       | List suppliers   | Yes  |
| GET    | /api/suppliers/:id   | Get supplier     | Yes  |

### Shipments

| Method | Endpoint             | Description        | Auth |
|--------|----------------------|--------------------|------|
| POST   | /api/shipments       | Create shipment    | Yes  |
| GET    | /api/shipments       | List shipments     | Yes  |
| GET    | /api/shipments/:id   | Get shipment       | Yes  |
| PUT    | /api/shipments/:id   | Update shipment    | Yes  |
| DELETE | /api/shipments/:id   | Delete shipment    | Yes  |

### Deliveries

| Method | Endpoint             | Description        | Auth |
|--------|----------------------|--------------------|------|
| POST   | /api/deliveries       | Create delivery    | Yes  |
| GET    | /api/deliveries       | List deliveries    | Yes  |
| GET    | /api/deliveries/:id   | Get delivery       | Yes  |
| PUT    | /api/deliveries/:id   | Update delivery    | Yes  |
| DELETE | /api/deliveries/:id   | Delete delivery    | Yes  |

## Database Schema

### Collections

- **User** — Authentication and password reset
- **Supplier** — Supplier information
- **Shipment** — Shipment records (references Supplier)
- **Delivery** — Delivery records (references Shipment)

### Relationships

- Supplier 1 ──> N Shipment (one supplier has many shipments)
- Shipment 1 ──> N Delivery (one shipment has many deliveries)

Open `ERD_Diagram.html` for a visual representation.

## Features

- JWT-based authentication (register, login, logout)
- Forgot/reset password with secure tokens
- Full CRUD for suppliers, shipments, and deliveries
- Rwanda phone number validation
- Date conflict prevention (shipment/delivery chronology)
- Automatic shipment status updates
- Dashboard with analytics cards and charts
- Daily, weekly, and monthly reports with CSV export
- Responsive design (mobile, tablet, desktop)
- Search and filter functionality
- Loading, empty, and error states
- Toast notifications and confirmation modals
