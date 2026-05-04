# TaskFlow 🚀

TaskFlow is a modern, full-stack, multi-tenant task management platform built with Next.js. It features robust role-based access control (RBAC), a secure JWT authentication system, an advanced administrative dashboard, and seamless MySQL integration.

## ✨ Features

- **Multi-Tenant Architecture**: Securely isolated task lists for every registered user.
- **Advanced Authentication**: Custom HTTP-only JWT session management.
- **Role-Based Access Control (RBAC)**: Distinct permissions for standard `user` accounts and highly-privileged `admin` accounts.
- **Administrative Dashboard**: A dedicated secure portal (`/admin`) for admins to promote users, permanently delete accounts, and securely export full platform data.
- **Dynamic Task Engine**: Create, edit, toggle, delete, and categorize tasks. Features intelligent sorting by Newest, Oldest, or Priority level.
- **Universal Database Adapter**: Designed to instantly sync with any MySQL/MariaDB database.

## 🛠️ Technology Stack

- **Frontend**: React, Next.js (App Router), Vanilla CSS (Glassmorphism UI)
- **Backend**: Next.js Serverless API Routes
- **Database**: MySQL / MariaDB (via `mysql2` adapter)
- **Security**: Cryptographic JWT (JSON Web Tokens) via `jose`

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MySQL database (Local or Cloud-hosted like Aiven/TiDB)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/imayush2003/taskflow.git
   cd taskflow
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your Environment Variables:
   Create a `.env.local` file in the root directory and add your MySQL database connection string:
   ```env
   MYSQL_URI=mysql://username:password@localhost:3306/taskflow
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   The application will automatically build the required SQL tables on launch. Visit `http://localhost:3000` to see your app!

## 👑 Admin Access
To access the Secure Admin Dashboard, you must register a new account with the exact username **`admin`**. The system will automatically detect this and bootstrap your account with administrative privileges.

## 🌐 Deployment
TaskFlow is fully optimized for Vercel. 
1. Import your repository to Vercel.
2. Add your cloud database connection string to Vercel's Environment Variables under the key `MYSQL_URI`.
3. Click Deploy!
