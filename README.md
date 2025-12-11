# Tailor Shop Management System

A comprehensive tailor shop management application built with Node.js, Express, React, and SQLite. This application helps tailor shops manage customers, measurements, and orders efficiently.

## Features

### Customer Management
- Add, edit, delete, and view customers
- Search customers by name, phone, or email
- Store customer contact information and notes
- View customer history (measurements and orders)

### Measurement Management
- Record detailed body measurements for different garment types
- Support for various measurements:
  - Body: Chest, Waist, Hips, Shoulder Width, Neck Size, Bicep, Forearm
  - Shirt: Sleeve Length, Shirt Length
  - Pant: Pant Length, Inseam, Outseam, Thigh, Knee, Ankle
- Link measurements to customers
- Track measurement dates
- Add custom notes for each measurement

### Order Management
- Create and manage orders
- Link orders to customers and measurements
- Track order status (Pending, In Progress, Completed, Cancelled)
- Set order dates and delivery dates
- Record pricing and advance payments
- Filter orders by status
- View order statistics on dashboard
- Currency shown in PKR with rupee symbol (₨)

### Dashboard
- Overview of total orders, pending orders, completed orders
- Revenue tracking (total and pending)
- Quick action buttons for common tasks
- Animated cards and gradients

### UI/UX
- Dark mode toggle (persists across visits)
- Splash/loading screen on startup
- Animated page transitions and buttons
- Custom alert/notification boxes (info/success/warning/error)

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database (offline-capable)
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Icons** - Icon library
- **date-fns** - Date formatting
- Custom alert stack component for inline notifications

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Instructions

1. **Clone or navigate to the project directory**
   ```bash
   cd tailor
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   
   Or install manually:
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   cd ..
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Start the development servers**
   ```bash
   npm run dev
   ```
   
   This will start both the backend server (port 5000) and frontend development server (port 3000).
   
   Or start them separately:
   ```bash
   # Terminal 1 - Start backend
   npm run server
   
   # Terminal 2 - Start frontend
   npm run client
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
tailor/
├── server/
│   ├── index.js              # Express server entry point
│   ├── database.js           # SQLite database setup
│   ├── routes/
│   │   ├── customers.js      # Customer API routes
│   │   ├── measurements.js   # Measurement API routes
│   │   └── orders.js         # Order API routes
│   └── tailor_shop.db        # SQLite database (created automatically)
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API service functions
│   │   ├── App.js            # Main app component
│   │   └── index.js         # React entry point
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers (with optional search query)
- `GET /api/customers/:id` - Get customer by ID
- `GET /api/customers/:id/details` - Get customer with measurements and orders
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Measurements
- `GET /api/measurements` - Get all measurements (with optional customer_id filter)
- `GET /api/measurements/:id` - Get measurement by ID
- `POST /api/measurements` - Create new measurement
- `PUT /api/measurements/:id` - Update measurement
- `DELETE /api/measurements/:id` - Delete measurement

### Orders
- `GET /api/orders` - Get all orders (with optional status filter)
- `GET /api/orders/:id` - Get order by ID
- `GET /api/orders/stats/summary` - Get order statistics
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

## Database Schema

### Customers Table
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- phone (TEXT)
- email (TEXT)
- address (TEXT)
- notes (TEXT)
- created_at (DATETIME)
- updated_at (DATETIME)

### Measurements Table
- id (INTEGER PRIMARY KEY)
- customer_id (INTEGER, FOREIGN KEY)
- garment_type (TEXT)
- Various measurement fields (REAL)
- custom_fields (TEXT, JSON)
- notes (TEXT)
- measurement_date (DATETIME)
- created_at (DATETIME)

### Orders Table
- id (INTEGER PRIMARY KEY)
- customer_id (INTEGER, FOREIGN KEY)
- measurement_id (INTEGER, FOREIGN KEY)
- garment_type (TEXT)
- quantity (INTEGER)
- order_date (DATETIME)
- delivery_date (DATETIME)
- status (TEXT)
- price (REAL)
- advance_payment (REAL)
- notes (TEXT)
- created_at (DATETIME)
- updated_at (DATETIME)

## Usage Guide

### Auth
- Admin: `shahroz` / `123`
- User: `user` / `123`
- Admin can access `/admin`; user cannot.
- Use the logout button in the sidebar.

### Adding a Customer
1. Navigate to "Customers" from the sidebar
2. Click "Add Customer"
3. Fill in customer details (name is required)
4. Click "Save Customer"

### Recording Measurements
1. Go to "Measurements" or open a customer's detail page
2. Click "Add Measurement"
3. Select the customer and garment type
4. Enter measurements (all fields are optional except customer and garment type)
5. Add any notes if needed
6. Click "Save Measurement"

### Creating an Order
1. Navigate to "Orders" or open a customer's detail page
2. Click "New Order" or "Add" in the orders section
3. Select customer and garment type
4. Optionally link to an existing measurement
5. Set order date, delivery date, status, and pricing
6. Click "Create Order"

### Viewing Customer History
1. Click on any customer from the customers list
2. View all measurements and orders associated with that customer
3. Click on any measurement or order to edit it

### Custom Alerts
- The app uses a built-in alert stack (top-right) for errors/success/warnings.
- Alerts auto-dismiss; you can close them manually via the “X”.

## Building for Production

To build the frontend for production:

```bash
cd client
npm run build
```

The built files will be in the `client/build` directory.

## Offline Capability

The application uses SQLite database, which means:
- All data is stored locally on your machine
- The application works offline (once the frontend is built and served)
- No internet connection required for normal operations
- Database file is located at `server/tailor_shop.db`

## Future Enhancements

Potential features to add:
- Print measurement sheets
- Export data to CSV/Excel
- Backup and restore functionality
- Multi-user support with authentication
- Photo storage for customers/garments
- Email/SMS notifications
- Advanced reporting and analytics
- Mobile app version

## Troubleshooting

### Port already in use
If port 5000 or 3000 is already in use, you can:
- Change the port in `server/index.js` (for backend)
- Set `PORT` environment variable for React (for frontend)

### Database errors
If you encounter database errors:
- Delete `server/tailor_shop.db` and restart the server (this will recreate the database)
- Make sure you have write permissions in the server directory

### Dependencies issues
If you have issues installing dependencies:
- Make sure you have the latest Node.js and npm
- Try deleting `node_modules` folders and `package-lock.json` files, then reinstall
- Use `npm cache clean --force` if needed

## License

This project is open source and available for personal and commercial use.

## Support

For issues or questions, please check the code comments or create an issue in the repository.

