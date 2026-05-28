# GEC Sheohar College ERP System

A comprehensive web-based ERP (Enterprise Resource Planning) system for Government Engineering College, Sheohar. This full-stack application manages academic, administrative, and operational activities including student records, faculty management, attendance tracking, hostel management, library services, and more.

## Features

### User Roles & Dashboards
- **Student Dashboard**: View attendance, marks, subjects, queries, notices
- **Faculty Dashboard**: Manage attendance, marks, leave requests, student queries
- **HOD Dashboard**: Department management, faculty oversight, reports, notices
- **Academic Incharge Dashboard**: Academic calendar, timetables
- **Hostel Dashboard**: Room management, student accommodations
- **Library Dashboard**: Book issuing, returns, inventory
- **Principal Dashboard**: Overall college administration, department oversight

### Core Modules
- **Authentication & Authorization**: Secure login with role-based access
- **Student Management**: Enrollment, profiles, academic records
- **Faculty Management**: Staff details, assignments, performance
- **Attendance System**: Daily attendance tracking and reporting
- **Academic Management**: Subjects, marks, timetables, calendars
- **Hostel Management**: Room allocation, maintenance
- **Library Management**: Book catalog, issue/return system
- **Notices & Communication**: College announcements, queries
- **Reports & Analytics**: Department-wise and overall statistics

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** for database
- **JWT** for authentication
- **bcrypt** for password hashing

### Frontend
- **React.js** with modern hooks
- **React Router** for navigation
- **CSS** for styling
- **Context API** for state management

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

## Installation & Setup

### Clone the Repository
```bash
git clone https://github.com/your-username/gec-sheohar-erp.git
cd gec-sheohar-erp
```

### Backend Setup
```bash
cd gec-backend
npm install

# Create .env file with your configuration
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, etc.

# Seed the database (optional)
node seed.js

# Start the server
npm start
# Server runs on http://localhost:5000
```

### Frontend Setup
```bash
cd ../gec-frontend
npm install

# Start the development server
npm start
# Frontend runs on http://localhost:3000
```

## Environment Variables

Create a `.env` file in the `gec-backend` directory with:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gec_erp
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

## Usage

1. Start the backend server first
2. Start the frontend development server
3. Access the application at `http://localhost:3000`
4. Login with appropriate credentials based on your role

### Default Credentials (after seeding)
- **Principal**: username: principal, password: password
- **HOD**: username: hod_cse, password: password
- **Faculty**: username: faculty1, password: password
- **Student**: username: student1, password: password

## Project Structure

```
gec-sheohar-erp/
├── gec-backend/          # Node.js/Express backend
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Authentication middleware
│   ├── server.js        # Main server file
│   └── package.json
├── gec-frontend/         # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── dashboards/  # Role-specific dashboards
│   │   ├── layouts/     # Layout components
│   │   └── context/     # React context for auth
│   ├── public/          # Static assets
│   └── package.json
└── README.md
```

## API Documentation

The backend provides RESTful APIs for all operations. Key endpoints:

- `POST /api/auth/login` - User authentication
- `GET /api/students` - Get student data
- `POST /api/attendance` - Mark attendance
- `GET /api/faculty` - Get faculty information
- And many more...

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Developed as a Final Year Project
- Government Engineering College, Sheohar
- Built with modern web technologies for educational institutions

## Contact

For questions or support, please contact the development team.