# EventHub

EventHub is a full-stack event management and reservation platform built with the MEAN stack. It provides dedicated interfaces for visitors, event organizers, and administrators, covering the event lifecycle from creation and approval to ticket reservations and reporting.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular, TypeScript, HTML, CSS, RxJS, Angular Signals |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| Development tools | Postman, MongoDB Compass, Git |

## Features

### Visitor

- User registration and login.
- Browse approved events.
- Search, filter, and sort events.
- View event details and available seats.
- Reserve tickets.
- View reservation history.
- Cancel eligible reservations.

### Organizer

- Create, edit, and delete eligible events.
- Track event approval status.
- View customer reservations.
- Filter reservations by event and status.
- Monitor reserved seats and the value of active reservations.

### Administrator

- View, search, and filter registered users.
- Manage user roles.
- Block and unblock user accounts.
- Review, approve, and reject events.
- View platform-wide statistics through an administrative dashboard.

## Architecture

```text
Angular Frontend
  Components / Reactive Forms / Signals
                |
         Angular Services
                |
          REST API / HTTP
                |
         Express Routers
                |
           Controllers
                |
         Mongoose Models
                |
             MongoDB
```

The application separates presentation, HTTP communication, business logic, and data access.

MongoDB documents use ObjectId references, and Mongoose population retrieves related user and event information.

## REST API

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/users/login` | User login |
| POST | `/users/register` | Register a visitor |
| GET | `/users` | Retrieve all users |
| PATCH | `/users/:id/role` | Update user role |
| PATCH | `/users/:id/blocked` | Block or unblock a user |

### Events

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/events` | List, filter, and sort events |
| POST | `/events` | Create an event |
| GET | `/events/:id` | Retrieve event details |
| PUT | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an eligible event |
| PATCH | `/events/:id/status` | Approve or reject an event |
| GET | `/events/:id/availability` | Retrieve available seats |

### Reservations

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/reservations` | List and filter reservations |
| POST | `/reservations` | Create a reservation |
| PATCH | `/reservations/:id/cancel` | Cancel a reservation |

### Administration

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/statistics` | Retrieve platform statistics |

## Business Rules

- New events require administrator approval before appearing in the visitor catalog.
- Editing an event returns its status to pending approval.
- Reservations are limited to approved, upcoming events with sufficient available seats.
- Reservation prices are calculated on the server.
- Cancelled reservations no longer count toward occupied seats.
- Event capacity cannot be reduced below the number of actively reserved seats.
- Events with reservation history cannot be deleted.
- Blocked users cannot log in.

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ognjen-mirosavljevic/EventHub.git
cd EventHub
```

### 2. Start MongoDB

Ensure MongoDB is running locally at:

```text
mongodb://127.0.0.1:27017/eventhub
```

The application uses the `eventhub` database with the following collections:

- `users`
- `events`
- `reservations`

### 3. Start the backend

Navigate to the backend directory and run:

```bash
npm ci
npm run build
npm start
```

The backend API runs at:

```text
http://localhost:4000
```

### 4. Start the frontend

Open a separate terminal, navigate to the frontend directory, and run:

```bash
npm ci
npm start
```

Open the application in your browser:

```text
http://localhost:4200
```

### 5. Create test accounts

Register a visitor through the application.

For local development, use MongoDB Compass to create or assign organizer and administrator roles to dedicated test accounts.

Do not use real passwords or personal data in the demo database.

## Learning Objectives

This project was developed to practice full-stack web application development, with a focus on:

- REST API design and implementation.
- HTTP methods, status codes, and error handling.
- MongoDB schemas and data validation.
- Document references and Mongoose population.
- Angular component-based architecture.
- Angular services and dependency injection.
- Angular Signals and computed state.
- RxJS Observables.
- Reactive Forms and form validation.
- Dynamic routing.
- Reusable create and edit forms.
- Client-side and server-side filtering.
- Data aggregation and statistical dashboards.
- Business logic implementation.
- Frontend and backend integration.

## Current Limitations

EventHub is an educational project designed for practicing the MEAN stack rather than production deployment.

Authentication is intentionally simplified. Passwords are not hashed, login state is stored in browser localStorage, and token-based authentication and comprehensive server-side authorization are not implemented.

Concurrent reservation requests are not protected by an atomic booking mechanism. Revenue statistics represent the value of active reservations rather than actual processed payments.

These limitations should be addressed before deploying the application publicly or handling real user data.

## Author

**Ognjen Mirosavljević**

[GitHub Profile](https://github.com/ognjen-mirosavljevic)
