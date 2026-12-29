Markdown
# SalonEase – Salon Booking System

## 1. Project Overview

SalonEase is a web-based salon booking management system designed to make appointment scheduling easier and more convenient for customers, salon staff, and administrators.

The system allows customers to browse salon services, select their preferred staff, book appointments, and manage their reservations. Administrators can manage services, staff members, customers, and appointments, while staff can view and manage their assigned schedules.

### Main Features
- Customer registration and login
- Role-based authentication (Admin, Staff, Customer)
- Salon service management
- Online appointment booking
- Staff selection and availability checking
- Appointment scheduling and management
- Customer profile management
- Admin dashboard
- Staff dashboard
- Appointment cancellation and rescheduling

## 2. Technology Stack

| Technology | Description |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Web page styling |
| JavaScript | Frontend functionality |
| React.js | Frontend framework |
| Bootstrap 5 | Responsive user interface |
| PHP | Backend programming language |
| Laravel | Backend API framework |
| MySQL | Database management system |
| Laravel Sanctum | API authentication |
| REST API | Communication between frontend and backend |

## 3. Project Requirements

Before installing the project, make sure you have the following:
- Node.js and npm
- PHP 8 or compatible Laravel version
- Composer
- MySQL Server
- XAMPP or another local PHP/MySQL environment
- Visual Studio Code (recommended)

## 4. Database Setup

### Step 1: Create the Database
1. Open **phpMyAdmin**.
2. Click the **New** button.
3. Create a database named:
   ```text
   salonease

```

### Step 2: Import the Database

1. Select the `salonease` database.
2. Click the **Import** tab.
3. Choose the SQL file located at:
```text
database/salonease.sql

```


4. Click **Import** or **Go**.
5. Wait until the database tables are successfully imported.

## 5. Environment Configuration

### Backend Configuration

1. Navigate to the Laravel API folder:
```bash
cd api

```


2. Install backend dependencies:
```bash
composer install

```


3. Create an environment file:
```bash
cp .env.example .env

```


4. Update the `.env` file with your database configuration:
```env
APP_NAME=SalonEase
APP_ENV=local
APP_DEBUG=true
APP_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=salonease
DB_USERNAME=root
DB_PASSWORD=

```


5. Generate the application key:
```bash
php artisan key:generate

```



## 6. Local Installation and Setup

### Backend Setup

1. Open a terminal and navigate to the API directory:
```bash
cd api

```


2. Run the Laravel development server:
```bash
php artisan serve

```


* **Backend API URL:** `http://127.0.0.1:8000`
* **API Base URL:** `http://127.0.0.1:8000/api/v1`



### Frontend Setup

1. Open another terminal and navigate to the frontend directory:
```bash
cd frontend

```


2. Install the required dependencies:
```bash
npm install

```


3. Start the React development server:
```bash
npm run dev

```


4. Open your browser and access the frontend using the URL displayed in the terminal, typically:
```text
http://localhost:5173

```



## 7. System Access

The system provides three user roles:

| User Role | Access |
| --- | --- |
| Customer | Browse services, book appointments, manage profile and reservations |
| Staff | View assigned appointments and manage appointment status |
| Administrator | Manage services, staff, customers, appointments, and schedules |

*Users must log in to access features according to their assigned roles.*

## 8. API Configuration

The frontend communicates with the Laravel backend through REST API endpoints.

```javascript
const API_URL = "[http://127.0.0.1:8000/api/v1](http://127.0.0.1:8000/api/v1)";

```

Authentication is handled using **Laravel Sanctum** tokens.

## 9. Deployment / Cloud Setup

For cloud deployment:

1. Upload the Laravel backend to a PHP-compatible hosting provider.
2. Upload the React frontend to a supported hosting platform.
3. Create a MySQL database on the hosting server.
4. Import `database/salonease.sql`.
5. Configure the production `.env` file.
6. Update the frontend API URL to the deployed backend URL.
7. Configure CORS and HTTPS.
8. Test authentication, appointment booking, and database connectivity.

## 10. Troubleshooting

| Problem | Possible Solution |
| --- | --- |
| Database connection failed | Check MySQL credentials in `.env` |
| API connection error | Make sure the Laravel server is running (`php artisan serve`) |
| Page not loading | Check the React development server (`npm run dev`) |
| Authentication failed | Check the Sanctum token and API configuration |
| Tables not found | Import the `database/salonease.sql` database file |

## 11. Project Information

* **Project Name:** SalonEase – Salon Booking System
* **Project Type:** Web-Based Application
* **Frontend:** React.js and Bootstrap 5
* **Backend:** Laravel REST API
* **Database:** MySQL
* **Authentication:** Laravel Sanctum
* **Documentation:** `README.md`

---

*SalonEase – Making Salon Appointments Easier and More Convenient.*

```

```
