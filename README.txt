# CForma — Training Center Management System

A full-stack web application for managing training centers, courses,
classrooms, instructors and student enrollments.

Built with Node.js, Express and MariaDB following the MVC
architectural pattern, with a focus on data consistency,
role-based access control and accessibility.

## Features

- User registration and authentication.
- Role-based access control (administrator and student).
- Course, classroom and instructor management.
- Student enrollment, cancellation and reactivation.
- Transactional enrollment management to prevent overbooking.
- Image upload and server-side input validation.
- Administration dashboard and statistics.
- Light mode, dark mode and high-contrast mode.
- Configurable font size and persistent accessibility preferences.

## Tech Stack

| Frontend : HTML, CSS, JavaScript, Bootstrap, EJS |
| Backend : Node.js, Express.js |
| Database : MariaDB, MySQL2 |
| Authentication : bcrypt, express-session |
| Validation : express-validator |
| File uploads : Multer |

## Architecture

The application follows the Model-View-Controller (MVC) pattern.

- **Models:** Database access and data consistency.
- **Views:** Server-side rendering with EJS.
- **Controllers:** Request handling and application logic.
- **Routes:** HTTP endpoint definitions.
- **Middlewares:** Authentication, authorization and validation.

## Getting Started

### Prerequisites

- Node.js 22 or later
- npm
- MariaDB

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/rubenercio/cforma.git
   cd cforma
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Import `cforma.sql` using MariaDB or phpMyAdmin.

4. Copy `.env.example` to `.env` and configure your database
   connection if necessary.

5. Start the application:

   ```bash
   node --env-file=.env app.js
   ```

6. Open http://localhost:3000 in your browser.

## Technical Highlights

- Parameterized SQL queries.
- Password hashing with bcrypt.
- Database transactions and row-level locking to prevent
  concurrent enrollment conflicts.
- Server-side validation and centralized error handling.
- Session-based authentication and authorization.
- Accessibility preferences stored on the client side.

## Documentation

Additional usage information is available in the
[User Manual](Manual.pdf).
