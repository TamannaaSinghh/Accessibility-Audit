# Accessibility Testing Platform

### Complete Project Documentation

**Tech Stack:** Next.js (Frontend) + Node.js & Express (Backend) + Playwright + axe-core + MongoDB

---

# 1. Project Overview

The Accessibility Testing Platform is a web-based tool that allows users to **analyze the accessibility of any website automatically**.

Users enter a website URL, the system **crawls all pages of that website without a predefined limit**, runs accessibility tests using **axe-core**, and displays the results in a **visual dashboard with graphs, issue breakdowns, and developer-focused insights**.

The platform helps developers identify and fix accessibility issues according to **WCAG guidelines**.

---

# 2. Key Objectives

The system should:

• Accept a website URL from the user
• Crawl all internal pages automatically
• Run accessibility analysis on every page
• Store results in MongoDB
• Display issues in an interactive dashboard
• Provide developer-friendly debugging information
• Allow exporting reports in **PDF and JSON formats**

---

# 3. System Architecture

```text
Frontend (Next.js Dashboard)
        │
        │ REST API Requests
        ▼
Backend Server (Node.js + Express)
        │
        ├── Website Crawler (Playwright)
        │
        ├── Accessibility Engine (axe-core)
        │
        ▼
Database (MongoDB)
        │
        ▼
Analytics + Reports
        │
        ▼
Dashboard Visualizations
```

---

# 4. Technology Stack

## Frontend

* Next.js (App Router)
* React
* Tailwind CSS
* Recharts (Data Visualization)

## Backend

* Node.js
* Express.js

## Crawling Engine

* Playwright

## Accessibility Engine

* axe-core
* @axe-core/playwright

## Database

* MongoDB
* Mongoose

## Reporting

* Puppeteer (PDF generation)

---

# 5. User Workflow

```text
User enters website URL
        ↓
Frontend sends request to backend
        ↓
Backend starts scan job
        ↓
Crawler discovers pages
        ↓
Accessibility engine analyzes pages
        ↓
Results stored in MongoDB
        ↓
Dashboard fetches data
        ↓
User views graphs & issues
        ↓
User downloads report
```

---

# 6. Frontend Structure (Next.js)

```text
frontend

app
 ├── page.tsx
 ├── dashboard
 │     └── page.tsx
 ├── testing
 │     └── [scanId]
 │           └── page.tsx

components
 ├── url-input
 ├── charts
 ├── issue-table
 ├── scan-progress
 ├── download-buttons

services
 ├── api-client.ts
```

---

# 7. Backend Structure (Express)

```text
backend

server.js

routes
 ├── scanRoutes.js
 ├── reportRoutes.js
 ├── resultsRoutes.js

controllers
 ├── scanController.js
 ├── reportController.js
 ├── resultsController.js

crawler
 ├── crawler.js
 ├── linkExtractor.js
 ├── sitemapParser.js

scanner
 ├── axeScanner.js

models
 ├── Scan.js
 ├── Page.js
 ├── Issue.js

utils
 ├── urlNormalizer.js
 ├── domainFilter.js
```

---

# 8. Database Schema

## Scan Collection

Stores scan session information.

```json
{
 "_id": "scan123",
 "url": "https://example.com",
 "status": "running",
 "pagesDiscovered": 120,
 "pagesScanned": 45,
 "issuesFound": 60,
 "createdAt": "date",
 "completedAt": "date"
}
```

---

## Pages Collection

Stores each crawled page.

```json
{
 "scanId": "scan123",
 "url": "https://example.com/about",
 "score": 82,
 "issuesCount": 5
}
```

---

## Issues Collection

Stores accessibility violations.

```json
{
 "pageId": "page123",
 "ruleId": "image-alt",
 "impact": "critical",
 "description": "Image missing alt attribute",
 "wcag": "1.1.1",
 "selector": "#hero-img",
 "htmlSnippet": "<img src='hero.jpg'>"
}
```

---

# 9. Crawling System

The crawler automatically discovers pages within the target website.

### Crawling Algorithm

```javascript
queue = [homepage]
visited = new Set()

while(queue.length > 0){

 url = queue.shift()

 if(visited.has(url)) continue

 visited.add(url)

 open page with playwright

 run accessibility scan

 extract internal links

 push new links to queue
}
```

Crawler stops when **no new links are discovered**.

---

# 10. Page Discovery Methods

To ensure maximum page discovery, the crawler uses multiple methods.

### HTML Link Extraction

Extract links from anchor tags:

```html
<a href="">
```

---

### Sitemap Discovery

Check:

```
/sitemap.xml
```

Example:

```
https://example.com/sitemap.xml
```

---

### Robots.txt Parsing

Check:

```
/robots.txt
```

Example:

```
Sitemap: https://example.com/sitemap.xml
```

---

### Dynamic Page Rendering

Playwright supports modern JavaScript frameworks.

```
await page.waitForLoadState("networkidle")
```

---

# 11. Accessibility Testing Engine

Each page is analyzed using **axe-core**.

Example implementation:

```javascript
import AxeBuilder from '@axe-core/playwright'

const results = await new AxeBuilder({ page }).analyze()
```

Results include:

* violations
* passes
* incomplete checks
* inapplicable checks

---

# 12. Accessibility Data Collected

For each violation the system records:

| Field        | Description                           |
| ------------ | ------------------------------------- |
| Rule ID      | axe rule identifier                   |
| Impact       | critical / serious / moderate / minor |
| Description  | Explanation of issue                  |
| WCAG         | guideline reference                   |
| Selector     | CSS selector                          |
| HTML snippet | problematic code                      |

---

# 13. Dashboard UI Design

The dashboard should provide **clear visual insights and developer-friendly debugging tools**.

---

# 14. Homepage UI

Purpose: Allow users to start a scan.

### Layout

Center aligned interface.

```
-------------------------------------
 Accessibility Testing Platform
-------------------------------------

Enter website URL

[ https://example.com ]

[ Start Accessibility Scan ]
```

Features:

• URL validation
• scan start button
• quick instructions

---

# 15. Testing Page UI

Route:

```
/testing/[scanId]
```

Displays scan progress.

Example:

```
Scanning Website...

Pages Discovered: 320
Pages Scanned: 210
Issues Found: 540
```

Include:

• progress bar
• live updates
• scanning animation

---

# 16. Dashboard Page UI

Shows complete scan results.

---

## Section 1: Accessibility Score

Display large score indicator.

Example:

```
Accessibility Score
78 / 100
```

Use **donut chart**.

---

## Section 2: Issue Severity Distribution

Pie chart showing:

```
Critical
Serious
Moderate
Minor
```

---

## Section 3: Issues per Page

Bar chart.

Example:

```
/home → 10 issues
/products → 22 issues
/contact → 3 issues
```

---

## Section 4: WCAG Compliance

Bar chart showing rule violations.

Example:

```
WCAG 1.1.1 → 8
WCAG 2.4.4 → 4
```

---

# 17. Developer Issue Explorer

Table view of issues.

Columns:

| Page | Rule | Impact | WCAG | Fix |
| ---- | ---- | ------ | ---- | --- |

Example issue:

```
Rule: image-alt
Impact: Critical
Page: /products
```

Bad code:

```
<img src="hero.jpg">
```

Fix:

```
<img src="hero.jpg" alt="Hero image">
```

---

# 18. Screenshot Evidence

Each scanned page includes a screenshot.

Example code:

```
await page.screenshot()
```

Screenshots help developers identify issues visually.

---

# 19. Report Download Feature

Users can export reports.

### JSON Report

API:

```
GET /api/report/json/:scanId
```

Contains:

* scan summary
* page data
* issue list

---

### PDF Report

API:

```
GET /api/report/pdf/:scanId
```

Generated using **Puppeteer**.

PDF includes:

• scan overview
• issue summary
• charts
• developer recommendations

---

# 20. Performance Optimization

To ensure fast crawling:

### Disable heavy resources

Block images, fonts, and media.

### Parallel page scanning

Scan multiple pages simultaneously.

### Reuse browser instance

Avoid launching a new browser per page.

---

# 21. Security Considerations

Validate user input.

Block scanning of internal networks.

Prevent scanning:

```
localhost
127.0.0.1
192.168.*
```

Allow only:

```
http
https
```

---

# 22. Error Handling

The system must handle:

• page load failures
• broken links
• timeouts
• JavaScript errors

Errors are logged without stopping the scan.

---

# 23. Final Deliverables

The completed system will provide:

• automated website crawling
• full accessibility testing
• interactive analytics dashboard
• developer debugging insights
• downloadable accessibility reports

---

# 24. Expected Result

The platform will function as a **complete accessibility auditing system** capable of scanning websites, identifying accessibility issues, and presenting results through clear visual dashboards and exportable reports.

This enables developers to **quickly detect and resolve accessibility problems while ensuring compliance with WCAG guidelines**.

---