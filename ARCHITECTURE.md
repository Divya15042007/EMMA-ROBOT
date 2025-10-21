# EMMA-ROBOT Architecture

**System Design & Technical Documentation**

---

## Overview

**Architecture Pattern:** ETL Pipeline with Service-Oriented Architecture  
**Stack:** TypeScript, Node.js, Playwright, MySQL (Sequelize), HubSpot API

**Flow:** `Kaggle → Download → Extract → Parse → MySQL → Transform → HubSpot`

---

## System Architecture

```
index.ts (Orchestrator)
    ↓
[1] kaggleDownloader.ts
    → Playwright browser automation
    → Login + download ZIP
    ↓
[2] adm-zip
    → Extract CSV from ZIP
    ↓
[3] csvParser.ts
    → Stream CSV (csv-parser)
    → Batch insert (1000/batch)
    ↓
[4] MySQL Database
    → Sequelize ORM
    → baby_names table (1.8M+ records)
    ↓
[5] hubspotUploader.ts
    → Query 100 records
    → Transform to HubSpot format
    → Batch upload via REST API
```

---

## Component Breakdown

### 1. Kaggle Downloader
**Tech:** Playwright (Chromium)  
**Process:** Launch browser → Login → Navigate to dataset → Download ZIP  
**Config:** Headless: false, Timeout: 20s, Dir: `downloads/`

### 2. CSV Parser
**Tech:** csv-parser (streaming)  
**Process:** Stream CSV → Batch 1000 records → Bulk insert to MySQL  
**Optimization:** Memory-efficient streaming, `ignoreDuplicates: true`

### 3. Database Layer
**ORM:** Sequelize  
**Tables:**
- `baby_names`: id, name, sex, createdAt, updatedAt
- `contacts`: id, email (unique), firstname, lastname, phone, company, website, source

**Config:** Connection pooling, auto-sync with `alter: true`

### 4. HubSpot Uploader
**Tech:** Axios HTTP client  
**API:** `POST /crm/v3/objects/contacts/batch/create`  
**Process:** Query 100 records → Transform (generate emails) → Batch upload  
**Email Format:** `{name}.{index}@babynames-demo.com`

---

## Data Flow

### Phase 1: Extract
```
Kaggle → [Playwright] → ZIP → [adm-zip] → CSV
```

### Phase 2: Transform
```
CSV → [csv-parser] → JS Objects → Batch Arrays (1000)
```

### Phase 3: Load
```
Batches → [Sequelize] → MySQL INSERT → baby_names (1.8M+)
```

### Phase 4: Integrate
```
MySQL → [Query 100] → Transform → [Axios] → HubSpot API
```

---

## Design Patterns

### 1. Service Layer Pattern
Each service is isolated: `kaggleDownloader`, `csvParser`, `hubspotUploader`  
**Benefits:** Separation of concerns, testability, reusability

### 2. Configuration Pattern
Centralized config: `config/database.ts`, `config/hubspot.ts`, `.env`  
**Benefits:** Single source of truth, easy environment switching

### 3. Repository Pattern
Sequelize models act as repositories: `models/BabyName.ts`, `models/Contact.ts`  
**Benefits:** Data access abstraction, type safety

### 4. Pipeline Pattern
Sequential execution: Step 1 → Step 2 → Step 3 → Step 4 → Step 5  
**Benefits:** Clear flow, easy debugging

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Language | TypeScript 5.9 | Type safety |
| Runtime | Node.js 14+ | Execution |
| Automation | Playwright 1.56 | Browser control |
| Database | MySQL 8.0 | Data storage |
| ORM | Sequelize 6.37 | DB abstraction |
| HTTP | Axios 1.12 | API requests |
| Parser | csv-parser 3.2 | CSV streaming |
| Compression | adm-zip 0.5 | ZIP extraction |
| Logging | Winston 3.18 | Logs |

---

## Error Handling

**Strategy:** Try-catch blocks at each service level

**Kaggle:** Browser errors, timeouts  
**CSV:** Parse errors, file not found  
**HubSpot:** API errors, validation failures  
**Batch Processing:** Continue on failure, log errors

**Logging:** Winston (INFO, ERROR, DEBUG levels)

---

## Performance Optimizations

1. **Batch Processing:** 1000 records/batch (CSV), 100 contacts/batch (HubSpot)
2. **Streaming:** CSV parser uses streams (memory-efficient)
3. **Connection Pooling:** Sequelize connection pool enabled
4. **Indexing:** Primary keys + unique index on email

---

## Security

1. **Credentials:** All secrets in `.env` (gitignored)
2. **API Auth:** HubSpot Bearer token, Kaggle email/password
3. **Database:** Sequelize ORM prevents SQL injection
4. **No Logging:** Credentials never logged

---

## Scalability

**Current Limits:**
- Single-threaded execution
- Sequential processing
- 100 contacts to HubSpot

**Future Enhancements:**
- Parallel CSV processing
- Queue-based architecture (Bull/RabbitMQ)
- Increased HubSpot batch size
- Cloud storage (S3) for downloads

---


