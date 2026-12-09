# HR & Employee Management CRM (MERN)

Phase 1: Foundation (auth, RBAC, employees, departments, designations, audit log).

## Setup

### 1. MongoDB Atlas
1. Create a free cluster at https://cloud.mongodb.com
2. Database Access: add a user (username + password)
3. Network Access: add your IP (or 0.0.0.0/0 while developing)
4. Connect > Drivers > copy the connection string

### 2. Server
```bash
cd server
cp .env.example .env     # paste your MONGO_URI, change the JWT secrets
npm install
npm run seed             # creates SuperAdmin + sample departments
npm run dev              # http://localhost:5000
```

### 3. Client
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

Log in with the SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD from `.env` (default: admin@company.com / Admin@123).
Change the password after the first login.
