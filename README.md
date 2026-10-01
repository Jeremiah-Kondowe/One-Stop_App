# One-Stop ~ Shop in Comfort
### Multi-Vendor E-Commerce Platform with Integrated Delivery and Digital Wallet System

[![Institution: UNZA](https://img.shields.io/badge/Institution-University%20of%20Zambia-006400.svg)](https://www.unza.zm)
[![School: SNAS](https://img.shields.io/badge/School-Natural%20%26%20Applied%20Sciences-blue.svg)](#)
[![Department](https://img.shields.io/badge/Department-Computing%20%26%20Informatics-orange.svg)](#)
[![Methodology: Iterative](https://img.shields.io/badge/Methodology-Iterative%20Development-purple.svg)](#)

---

## Project Overview
**One-Stop ~ Shop in Comfort** is a web-based, multi-vendor e-commerce platform tailored for campus and local commerce in Zambia. It addresses the fragmentation, lack of trust, and payment risks common in informal trading channels (such as WhatsApp groups and Facebook Marketplace) by providing a centralized marketplace. 

The system features structured product catalogues, role-based access control, a simulated digital wallet for cashless transactions, and an order & delivery management module.

### Academic Details
* **Student Name:** Jeremiah Kondowe
* **Computer Number:** 2022025172
* **Project Type:** Final Year Project (FYP)
* **Academic Year:** 2026
* **Supervisor:** Mr. Martin Phiri
* **Department:** Department of Computing and Informatics, School of Natural and Applied Sciences, The University of Zambia (UNZA)

---

## How to Run the Application

To run the complete full-stack system locally, you need two terminal windows open simultaneously: one for the **Django Backend** and one for the **React Frontend**.

### Prerequisites
* **Python 3.11+** installed
* **Node.js (v18+) & npm** installed
* **PostgreSQL** running on port `5432` with database `onestop_db`

---

### Terminal 1: Running the Backend (Django + PostgreSQL)

1. Open PowerShell and navigate to the `Backend` directory:
   ```powershell
   cd C:\Users\jkho4\Projects\One_Stop_App\Backend
Activate your Python virtual environment:
## code:
Powershell
..\One_Stop_Venv\Scripts\Activate.ps1
Ensure database migrations are applied:
## code:
Powershell
python manage.py migrate
Start the Django development server:
## code:
Powershell
python manage.py runserver 8000
Backend will be active at: http://127.0.0.1:8000/
Django Admin Portal: http://127.0.0.1:8000/admin/
REST API Endpoints: http://127.0.0.1:8000/api/
Terminal 2: Running the Frontend (React + Vite)
Open a second PowerShell terminal window and navigate to Frontend:
## code:
Powershell
cd C:\Users\jkho4\Projects\One_Stop_App\Frontend
Install dependencies (if running for the first time):
## code:
Powershell
npm install
Start the Vite development server:
## code:
Powershell
npm run dev
Frontend will be active at: http://localhost:5173/
Open your browser and navigate to http://localhost:5173/ to interact with the platform (Register, Sign In, Buyer/Seller toggle, Digital Wallet).

---

### System Architecture
**The project follows a decoupled Three-Tier Architecture:**

┌────────────────────────────────────────────────────────┐
 │                   PRESENTATION TIER                    │
 │               React 19 + Vite + Tailwind CSS           │
 │       (Buyer Portal, Vendor Dashboard, Admin Views)    │
 └───────────────────────────┬────────────────────────────┘
                             │ JSON / RESTful APIs
 ┌───────────────────────────▼────────────────────────────┐
 │                    APPLICATION TIER                    │
 │         Django REST Framework (Python 3.13)            │
 │ (RBAC Auth, Wallet Engine, Product & Order Management) │
 └───────────────────────────┬────────────────────────────┘
                             │ SQL Queries / Psycopg2
 ┌───────────────────────────▼────────────────────────────┐
 │                      DATA TIER                         │
 │               PostgreSQL Database (onestop_db)         │
 │   (Users, Stores, Products, Wallets, Transactions)     │
 └────────────────────────────────────────────────────────┘


---

### Tech Stack
**Layer	Technologies:**
Frontend	React 19, Vite 6, Tailwind CSS v4, Lucide React, Fetch API
Backend	Python 3.13, Django 6, Django REST Framework (DRF), Django CORS Headers
Database	PostgreSQL 16/17 (psycopg2)
Version Control	Git, GitHub
Design / IDE	VS Code, Postman, pgAdmin 4

---

### Iterative Development Roadmap

## Iteration 1: User Authentication & Role-Based Access Control (Completed)
Custom User model with RBAC (CUSTOMER, STORE_OWNER, DELIVERY, ADMIN).
Automated digital wallet creation with starter testing balance (ZMW 500.00).
Endpoints: /api/auth/register/, /api/auth/login/, /api/auth/me/.
Responsive frontend authentication with instant role switching.

## Iteration 2: Product Catalogue & Multi-Vendor Store Management (Next)
Vendor store profile creation and product listing.
Buyer product browsing, filtering by categories, and search.

## Iteration 3: Shopping Cart & Digital Wallet Transactions
Add to cart, order total calculation.
Cashless checkout deducted directly from the simulated digital wallet.

## Iteration 4: Order & Delivery Management Module
Order tracking (PENDING, PREPARING, READY_FOR_PICKUP, DELIVERED).
Rider assignment and status updates.

## Iteration 5: Admin Dashboard, System Integration & Testing
Platform analytics, dispute resolution, user/store moderation.

---

### Ethical & Academic Notice
This system uses synthetic sample data for all testing and evaluation. No real personal or sensitive payment information is collected. Developed strictly in fulfillment of the BSc Final Year Project requirements at the **University of Zambia**.
