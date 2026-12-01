# Spendelora – Expense Tracker

**CSCE 3420 – Group Project**

*Spend wisely. Live beautifully.*

## 1. Project Overview

Spendelora is a web-based personal expense tracking application designed to help users record, organise and monitor their everyday spending.

The application provides a centralised dashboard where users can manage expense records, view spending summaries and understand their spending habits through visual charts.

## 2. Main Features

- **Dashboard:** Displays spending summaries and visual representations of expenses.
- **Add Expenses:** Allows users to record expenses with a name, category, amount and date.
- **Edit Expenses:** Allows existing expense records to be updated.
- **Delete Expenses:** Allows users to remove expense records.
- **Category Filtering:** Helps users find expenses based on their categories.
- **Date Filtering:** Allows users to narrow down expense records by date.
- **Input Validation:** Prevents invalid expense information, including empty names and non-positive amounts.
- **Visual Charts:** Provides a graphical overview of spending.

## 3. Technologies Used

| Category | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js |
| Web Framework | Express.js |
| Database | SQLite |
| Database Library | better-sqlite3 |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |
| Deployment | Render |

## 4. Application Architecture

Spendelora follows a three-layer architecture:

1. **Frontend:** HTML, CSS and JavaScript provide the user interface and handle user interactions.
2. **Backend:** Node.js and Express.js handle HTTP requests, REST API operations and input validation.
3. **Database:** SQLite stores expense records, while better-sqlite3 connects the database to the backend.

The frontend communicates with the backend through HTTP requests. The backend processes the requests and performs the required database operations before returning responses to the frontend.

## 5. Repository Structure

The main project files include:

- `Project.html` – Main application webpage.
- `Project.js` – Frontend JavaScript file.
- `css/` – Stylesheets and application styling.
- `js/` – JavaScript application files.
- `server.js` – Express server and REST API implementation.
- `database.js` – SQLite database configuration and table initialisation.
- `package.json` – Project metadata, dependencies and start script.
- `package-lock.json` – Records the installed dependency versions.
- `Spendelora Logo.png` – Application logo.
- `favicon.svg` – Browser tab icon.
- `README.md` – Project documentation.

## 6. Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm (included with Node.js)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/One-Cup-Of-Tea/Spendelora_Expense_Tracker.git
```

### Step 2: Open the Project Directory

```bash
cd Spendelora_Expense_Tracker
```

### Step 3: Install Dependencies

```bash
npm install
```

This installs the required project dependencies, including Express.js and better-sqlite3.

### Step 4: Start the Application

```bash
npm start
```

### Step 5: Open the Application

Open the following address in your browser:

```text
http://localhost:3000
```

The application uses the `PORT` environment variable when provided by the hosting environment. Otherwise, it defaults to port 3000.

## 7. Database Information

Spendelora uses SQLite to store expense records.

The database is automatically initialised when the application starts. The `database.js` file creates the data directory and the expenses table if they do not already exist.

Each expense record contains:

- ID
- Expense name
- Category
- Amount
- Date

The database also inserts sample expense records when the database is empty.

## 8. REST API Endpoints

The backend provides the following API endpoints:

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks API status |
| GET | `/api/expenses` | Retrieves all expenses |
| POST | `/api/expenses` | Adds a new expense |
| PUT | `/api/expenses/:id` | Updates an existing expense |
| DELETE | `/api/expenses/:id` | Deletes an expense |

The API uses JSON for request and response data. Input validation is performed before expense records are added or updated.

## 9. Live Deployment

Spendelora is deployed using Render.

**Live Application:**  
https://spendelora-expense-tracker.onrender.com

The live deployment allows users to access the application through a web browser without running the project locally.

**Note:** The free hosting environment may take a short time to start after a period of inactivity. Its local SQLite storage may also be reset when the hosting instance restarts or is replaced.

## 10. Version Control

Git and GitHub were used to manage the project's source code and coordinate development between group members.

**GitHub Repository:**  
https://github.com/One-Cup-Of-Tea/Spendelora_Expense_Tracker

## 11. Project Purpose

The purpose of Spendelora is to provide a simple and organised way for users to manage everyday expenses. The project also demonstrates the application of frontend development, backend programming, database management, REST API integration and application deployment.
