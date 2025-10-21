# EMMA-ROBOT 🤖

**Automated Kaggle-to-HubSpot Data Pipeline**  
Download datasets from Kaggle, store in MySQL, and sync contacts to HubSpot automatically.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Dependencies](#dependencies)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

EMMA-ROBOT automates the complete data pipeline:
1. **Downloads** CSV datasets from Kaggle using browser automation
2. **Extracts** and parses CSV files
3. **Stores** data in MySQL database (1.8M+ records)
4. **Syncs** 100 contacts to HubSpot CRM

**Tech Stack:** TypeScript, Playwright, MySQL, Sequelize, HubSpot API

---

## ✨ Features

- ✅ **Automated Kaggle Login** - Playwright browser automation
- ✅ **CSV Processing** - Batch insertion (1000 records/batch)
- ✅ **MySQL Storage** - Sequelize ORM with TypeScript
- ✅ **HubSpot Integration** - REST API batch contact creation
- ✅ **Error Handling** - Comprehensive logging and retry logic
- ✅ **Type Safety** - Full TypeScript support

---

## 📦 Prerequisites

### Required Software

| Software | Version | Purpose |
|----------|---------|----------|
| **Node.js** | v14+ | Runtime environment |
| **MySQL** | 8.0+ | Database server |
| **Git** | Latest | Version control |

### Required Accounts

1. **Kaggle Account** - [Sign up here](https://www.kaggle.com/)
2. **HubSpot Account** - [Free account](https://www.hubspot.com/)

---

## 🚀 Installation

### Step 1: Clone Repository

```bash
git clone <your-repo-url>
cd EMMA-ROBOT
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Install Playwright Browsers

```bash
npx playwright install chromium
```

### Step 4: Set Up MySQL Database

Open MySQL Workbench or terminal:

```sql
CREATE DATABASE emma_robot;
USE emma_robot;
```

### Step 5: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials (see [Configuration](#configuration)).

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Kaggle Credentials
KAGGLE_EMAIL=your_email@example.com
KAGGLE_PASSWORD=your_password

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=emma_robot
DB_USER=root
DB_PASSWORD=your_mysql_password

# HubSpot API
HUBSPOT_API_KEY=xxx-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Application
NODE_ENV=development
LOG_LEVEL=info
```

### Get HubSpot API Key

1. Go to **HubSpot Settings** → **Integrations** → **Private Apps**
2. Click **"Create a private app"**
3. Enable scopes:
   - ✅ `crm.objects.contacts.read`
   - ✅ `crm.objects.contacts.write`
4. Copy the token (starts with `pat-na1-`)

---

## 🎮 Usage

### Development Mode (Recommended)

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

### Test Database Connection

```bash
node test-db-connection.js
```

### Expected Output

```
🚀 Starting Emma Robot Task...

✅ Database ready
🌐 Starting Kaggle download process...
✅ File downloaded successfully!
📄 Processing CSV and storing in database...
✅ Batch inserted: 1000 total records stored...
✅ Successfully stored 1858689 total records in database!
📤 Uploading to HubSpot...
✅ Batch 1 uploaded: 100 contacts

📊 HubSpot Upload Summary:
   ✅ Successfully uploaded: 100 contacts
   ❌ Failed: 0 contacts

✅ TASK COMPLETED!
Summary:
   Records stored in DB: 1858689
   Contacts uploaded to HubSpot: 100
```

---

## 📁 Project Structure

```
EMMA-ROBOT/
├── src/
│   ├── config/
│   │   ├── database.ts          # Sequelize configuration
│   │   └── hubspot.ts           # HubSpot client setup
│   ├── models/
│   │   ├── BabyName.ts          # Baby names model
│   │   ├── Contact.ts           # Contact model
│   │   └── index.ts             # Model exports
│   ├── services/
│   │   ├── kaggleDownloader.ts  # Playwright automation
│   │   ├── csvParser.ts         # CSV parsing & DB insert
│   │   └── hubspotUploader.ts   # HubSpot API integration
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── utils/
│   │   └── logger.ts            # Winston logger
│   └── index.ts                 # Main entry point
├── dist/                        # Compiled JavaScript
├── downloads/                   # Downloaded files
├── logs/                        # Application logs
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── tsconfig.json                # TypeScript config
├── package.json                 # Dependencies
└── README.md                    # This file
```

---

## 📚 Dependencies

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|----------|
| `playwright` | ^1.56.1 | Browser automation for Kaggle |
| `mysql2` | ^3.15.2 | MySQL database driver |
| `sequelize` | ^6.37.7 | ORM for database operations |
| `@hubspot/api-client` | ^13.4.0 | HubSpot API integration |
| `csv-parser` | ^3.2.0 | CSV file parsing |
| `axios` | ^1.12.2 | HTTP requests |
| `adm-zip` | ^0.5.16 | ZIP file extraction |
| `dotenv` | ^17.2.3 | Environment variables |
| `winston` | ^3.18.3 | Logging framework |
| `ts-node` | ^10.9.2 | TypeScript execution |

### Dev Dependencies

| Package | Version | Purpose |
|---------|---------|----------|
| `typescript` | ^5.9.3 | TypeScript compiler |
| `@types/node` | ^24.8.1 | Node.js type definitions |
| `@types/adm-zip` | ^0.5.7 | adm-zip type definitions |

---

## 🔧 Troubleshooting

### Issue: "Cannot find module 'adm-zip'"

**Solution:**
```bash
npm install adm-zip @types/adm-zip
```

### Issue: "HubSpot API Error: Expired Authentication"

**Solution:**
1. Go to HubSpot → Settings → Private Apps
2. Create a new Private App
3. Copy the new token (starts with `pat-na1-`)
4. Update `.env` file

### Issue: "Email address is invalid"

**Solution:**  
Ensure emails use valid TLD (`.com`, `.net`, `.org`). The code generates:
```
name.0@babynames-demo.com
```

### Issue: "Database connection failed"

**Solution:**
1. Check MySQL is running
2. Verify credentials in `.env`
3. Run test: `node test-db-connection.js`

### Issue: "Kaggle download timeout"

**Solution:**
1. Check internet connection
2. Verify Kaggle credentials
3. Try running with `headless: false` to see browser

---

## 📊 Database Schema

### `baby_names` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT | Primary key (auto-increment) |
| `name` | VARCHAR(255) | Baby name |
| `sex` | VARCHAR(255) | Gender (M/F) |
| `createdAt` | DATETIME | Record creation time |
| `updatedAt` | DATETIME | Last update time |

### `contacts` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT UNSIGNED | Primary key (auto-increment) |
| `email` | VARCHAR(255) | Contact email (unique) |
| `firstname` | VARCHAR(100) | First name |
| `lastname` | VARCHAR(100) | Last name |
| `phone` | VARCHAR(50) | Phone number |
| `company` | VARCHAR(255) | Company name |
| `website` | VARCHAR(255) | Website URL |
| `source` | VARCHAR(100) | Data source (default: 'kaggle') |
| `createdAt` | DATETIME | Record creation time |
| `updatedAt` | DATETIME | Last update time |

---

## 🔍 Verify Installation

Run these SQL queries in MySQL Workbench:

```sql
USE emma_robot;

-- Check tables exist
SHOW TABLES;

-- Count records
SELECT COUNT(*) FROM baby_names;

-- View sample data
SELECT * FROM baby_names LIMIT 10;

-- Check gender distribution
SELECT sex, COUNT(*) as count 
FROM baby_names 
GROUP BY sex;
```

---

## 📝 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run in development mode with ts-node |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run compiled JavaScript (production) |
| `npm test` | Run tests (not implemented yet) |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

ISC License

---

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- See [PRODUCTION.md](./PRODUCTION.md) for deployment guide

---

**Built with ❤️ using TypeScript, Playwright, MySQL, and HubSpot API**
