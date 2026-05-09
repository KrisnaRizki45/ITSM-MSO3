````md
# Prompt: AI-Powered Telegram SLA Tracker Bot for IT Operations

## Objective

Build a production-ready Telegram Bot for IT Operational Support teams that automatically records, classifies, tracks, and reports operational tickets from Telegram groups and private chats.

The bot is intended for operational environments handling multiple applications such as:

- UT Online
- IDMT
- Nadia
- MyTech
- MyStaff

The bot must work as a silent operational listener in Telegram groups while also acting as an interactive assistant in private chat.

This project will later be integrated into a web dashboard / ITSM platform, but phase 1 focuses only on the Telegram bot backend.

---

# Core Requirements

## Main Purpose

The bot must:

1. Monitor Telegram groups automatically
2. Detect ticket reports from users
3. Detect operational pickup messages
4. Detect solve/closure messages
5. Calculate SLA response & resolution time
6. Auto-classify symptom categories using AI
7. Record everything into:
   - MongoDB Atlas
   - Google Spreadsheet
8. Provide operational commands in private chat
9. Generate statistics, leaderboard, SLA alerts
10. Support multi-group operations

---

# Tech Stack

## Required Stack

### Backend
- Node.js
- Express.js
- Telegraf.js

### Database
- MongoDB Atlas

### Spreadsheet
- Google Sheets API

### AI Classification
- OpenAI API

### Deployment
- Railway

### Environment
- dotenv

---

# Project Architecture

Create clean architecture:

```txt
/src
  /bot
  /services
  /models
  /controllers
  /middlewares
  /helpers
  /ai
  /google
  /config
  /jobs
````

---

# Main Operational Flow

## 1. User Sends Ticket Report

Example raw ticket message:

```txt
Data Ebis
No WO : WO053033828
Inet : 172604213599
Order Source : lensa
Witel : NTB (MATARAM)

Rekan @mytech_ops moban unlock foto
Foto Clamp di tiang
Foto Depan ODP
Foto Dalam ODP
Foto Label DC
```

OR

```txt
Moban reset otp
16051039
```

The bot MUST:

* Detect this as a new ticket
* Generate unique ticket ID automatically
* Save raw message FULLY
* Save:

  * group name
  * group id
  * sender username
  * sender name
  * timestamp
  * detected app
  * AI-generated symptom category
  * ticket status

---

# AI Symptom Classification

Use OpenAI API to classify ticket symptom.

Examples:

| Raw Text             | AI Category    |
| -------------------- | -------------- |
| moban unlock foto    | Evidence       |
| reset otp            | OTP            |
| force close aplikasi | Application    |
| tidak bisa login     | Authentication |
| lambat               | Performance    |
| submit gagal         | Transaction    |

AI must:

* generate short symptom category
* generate operational tag
* generate severity estimation

Store:

* symptom
* ai_category
* ai_tags
* ai_confidence

---

# App Detection

Automatically detect application from message content.

Mapping:

| Keyword   | App |
| --------- | --- |
| ebis      | UTO |
| ut online | UTO |
| mytech    | MIT |
| idmt      | IDM |
| nadia     | NAD |
| mystaff   | MIS |

Allow manual override.

---

# 2. SLA Pickup Detection

Ops team usually responds:

```txt
oncek UTO -krd
```

OR

```txt
oncheck MIT -krd
```

OR

```txt
oncek rekan
```

Bot must:

* detect pickup
* connect pickup to latest unresolved ticket in same group
* store:

  * solver initials
  * telegram username
  * pickup timestamp
* calculate response SLA

---

# 3. Solve Detection

Ops team replies:

```txt
silahkan cek kembali rekan
UTO -krd
```

OR

```txt
done UTO -krd
```

Bot must:

* mark ticket DONE
* calculate:

  * response SLA
  * resolution SLA
  * total handling time

---

# Database Schema

## Ticket Schema

```js
{
  ticketId: String,
  app: String,

  symptom: String,
  aiCategory: String,
  aiTags: [String],
  severity: String,

  rawText: String,

  reporterName: String,
  reporterUsername: String,

  groupName: String,
  groupId: String,

  solverInitial: String,
  solverTelegram: String,

  status: String,

  createdAt: Date,
  pickupAt: Date,
  resolvedAt: Date,

  responseSLA: Number,
  resolutionSLA: Number,

  telegramMessageId: Number
}
```

---

# Multi Group Support

Bot must support:

* multiple Telegram groups
* different operational teams
* ticket isolation per group

Record:

* group name
* group ID
* group type

---

# Silent Group Behavior

Inside groups:

* bot MUST NOT spam
* bot MUST silently record
* optional minimal reactions only

Inside private chat:

* full interactive menu available

---

# Private Chat Features

## /start

Beautiful operational menu:

```txt
🚀 SLA Tracker Bot

📊 Monitoring
📈 Statistics
🏆 Leaderboard
⚠️ SLA Alert
🤖 AI Insight
📂 Ticket Search
👥 Team Performance
🛠 Help
```

Use inline keyboard buttons.

---

# Required Commands

## Ticket Commands

```txt
/report
/report today
/report weekly
/report monthly
```

## Statistics

```txt
/mystats
/teamstats
/userstats krd
/appstats UTO
```

## Search

```txt
/search otp
/search WO053033828
/search krd
```

## Monitoring

```txt
/open
/ongoing
/late
/unpicked
```

## Leaderboard

```txt
/leaderboard
```

## AI Insight

```txt
/insight
```

Generate:

* most frequent issue
* most problematic app
* average SLA
* slowest resolver
* busiest group

---

# SLA Alert System

Create cron job.

Alert conditions:

* ticket not picked > 10 minutes
* ticket unresolved > 30 minutes
* high severity unresolved

Send alerts:

* to operational group
* to supervisor group

Format:

```txt
⚠️ SLA ALERT

Ticket: TKT-20260420-0012
App: UTO
Symptom: OTP
Solver: krd

Response SLA exceeded
Current: 15 minutes
```

Avoid duplicate spam alerts.

---

# Google Spreadsheet Integration

## Requirements

Automatically insert all tickets into spreadsheet.

Sheets:

* ALL_TICKETS
* TEAM_STATS
* USER_KRD
* USER_XXX
* APP_UTO
* APP_MIT

Columns:

| Ticket ID |
| App |
| Symptom |
| Severity |
| Reporter |
| Solver |
| Group |
| Created |
| Pickup |
| Resolved |
| Response SLA |
| Resolution SLA |
| Status |
| Raw Text |

---

# AI Features

## AI Operational Insight

Generate:

* recurring issues
* SLA trend
* app instability trend
* busiest hours
* anomaly detection

---

# Advanced Features

## Duplicate Ticket Detection

If same symptom appears within short period:

* detect duplicate
* merge ticket relation
* mark recurring issue

---

## Operational Heatmap

Analyze:

* peak operational hours
* most problematic groups
* most active resolver

---

## Team Performance Ranking

Metrics:

* average SLA
* ticket count
* fastest resolver
* unresolved count

---

# Security

## Required

* environment variables
* role-based admin
* group whitelist
* anti-spam protection
* rate limiter

---

# Railway Deployment

Must support:

* always-on process
* webhook or polling
* production logs
* environment variables

---

# Required Deliverables

Generate:

1. Full project structure
2. package.json
3. Full bot.js / app.js
4. MongoDB models
5. Google Sheets integration
6. OpenAI integration
7. SLA jobs
8. Command handlers
9. Inline keyboard menu
10. Railway deployment setup
11. .env example
12. README.md
13. Production-ready code
14. Error handling
15. Logging system

---

# Coding Standards

* clean code
* modular architecture
* scalable structure
* async/await
* proper try/catch
* production-grade logging
* reusable services

---

# Important Behavior Rules

## MUST

* silently monitor groups
* auto-record tickets
* auto-detect pickup
* auto-detect solve
* auto-calculate SLA
* auto-sync spreadsheet
* auto-classify AI symptom

## MUST NOT

* spam Telegram groups
* lose ticket relation
* duplicate SLA records
* create multiple tickets for same pickup

---

# Final Goal

This bot should feel like an operational AI assistant for IT Support teams.

The system should behave similarly to:

* enterprise ITSM monitoring
* operational NOC assistant
* SLA tracker
* AI-powered operational analytics platform

while still lightweight and Telegram-first.

Build the system production-ready and scalable for future dashboard integration.

```
```
