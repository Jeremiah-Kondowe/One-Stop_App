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

## Key Objectives
1. **Multi-Vendor Architecture:** Enable buyers, sellers, and administrators to interact seamlessly within an organized system.
2. **Product Management:** Allow small-scale vendors to list products, manage inventory, and track orders.
3. **Simulated Digital Wallet:** Provide an integrated cashless payment system with transaction records and wallet balances to minimize cash risks.
4. **Order & Delivery Management:** Facilitate structured order placement, dispatching, and status updates.

---

## System Architecture

The project follows a modern, decoupled **Three-Tier Architecture**:
┌────────────────────────────────────────────────────────┐
│ PRESENTATION TIER │
│ React 19 + Vite + Tailwind CSS │
│ (Buyer Portal, Vendor Dashboard, Admin Views) │
└───────────────────────────┬────────────────────────────┘
│ JSON / RESTful APIs
┌───────────────────────────▼────────────────────────────┐
│ APPLICATION TIER │
│ Django REST Framework (Python 3.13) │
│ (RBAC Auth, Wallet Engine, Product & Order Management) │
└───────────────────────────┬────────────────────────────┘
│ SQL Queries / Psycopg2
┌───────────────────────────▼────────────────────────────┐
│ DATA TIER │
│ PostgreSQL Database (onestop_db) │
│ (Users, Stores, Products, Wallets, Transactions) │
└────────────────────────────────────────────────────────┘
---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, Lucide React, Fetch API |
| **Backend** | Python 3.13, Django 6, Django REST Framework (DRF), Django CORS Headers |
| **Database** | PostgreSQL 16/17 (`psycopg2`) |
| **Version Control** | Git, GitHub |
| **Design / IDE** | VS Code, Postman, pgAdmin 4 |

---

## Iterative Development Progress

This project follows the **Iterative Software Development Methodology**:

- [x] **Iteration 1: User Authentication & Role-Based Access Control** *(Completed)*
  - Custom `User` model with RBAC (`CUSTOMER`, `STORE_OWNER`, `DELIVERY`, `ADMIN`).
  - Automated digital wallet creation with starter testing balance.
  - Endpoints: `/api/auth/register/`, `/api/auth/login/`, `/api/auth/me/`.
  - Responsive frontend authentication with instant role switching.
- [ ] **Iteration 2: Product Catalogue & Multi-Vendor Store Management** *(Next)*
  - Vendor store profile creation and product listing.
  - Buyer product browsing, filtering by categories, and search.
- [ ] **Iteration 3: Shopping Cart & Digital Wallet Transactions**
  - Add to cart, order total calculation.
  - Cashless checkout deducted directly from the simulated digital wallet.
- [ ] **Iteration 4: Order & Delivery Management Module**
  - Order tracking (`PENDING`, `PREPARING`, `READY_FOR_PICKUP`, `DELIVERED`).
  - Rider assignment and status updates.
- [ ] **Iteration 5: Admin Dashboard, System Integration & Testing**
  - Platform analytics, dispute resolution, user/store moderation.

---

## Getting Started (Local Setup)

### Prerequisites
* Python 3.11+
* Node.js (v18+) & npm
* PostgreSQL

---

### 1. Database Setup
In pgAdmin or the `psql` shell:
```sql
CREATE DATABASE onestop_db;

##Ethical & Academic Notice##
This system uses synthetic sample data for all testing and evaluation. No real personal or sensitive payment information is collected. Developed strictly in fulfillment of the BSc Final Year Project requirements at the University of Zambia.