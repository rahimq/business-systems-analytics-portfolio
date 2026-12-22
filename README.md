# Rahim Qureshi | Business Systems & Analytics

**SQL · Python · Business intelligence · Implementation · Operational controls**

[Interactive portfolio](https://rahimq.github.io/business-systems-analytics-portfolio/) · [LinkedIn](https://www.linkedin.com/in/a-rahim-q/)

I am an MIS student at Metropolitan State University (3.89 GPA; expected May 2027) interested in business analysis, technology implementation and data-driven operations. My professional exposure includes custody operations, revenue operations and healthcare software implementation.

## Selected case studies

| Project | Business question | Deliverables |
|---|---|---|
| **Custody Operations Intelligence** | Which account requests miss service targets, and where should teams prioritize exceptions? | SLA KPI definitions, SQL analysis, filtered queue and exception dashboard |
| **Implementation Readiness Tracker** | Which SaaS onboarding projects need escalation before go-live? | Risk-prioritized pipeline, weighted task completion, blocker tracking |
| **Retail Contribution & Inventory Analytics** | Which SKU economics and replenishment gaps require attention? | Monthly contribution margin analysis, lead-time demand proxy, inventory watchlist |

### Portfolio walkthrough

- Choose a case study to open the interactive dashboard.
- Filter by request type, implementation risk or product category; filter dates where applicable.
- Search the detailed table, paginate through records and export a filtered CSV.
- Read each case study's decision brief and methodology.
- Run the independent Python/SQLite analysis to reproduce the results.

## Architecture

```mermaid
flowchart LR
  A[Deterministic data generator] --> B[Three CSV datasets]
  A --> C[Browser data.js]
  B --> D[SQLite schema and validation]
  D --> E[Five SQL analyses]
  E --> F[JSON report]
  C --> G[Interactive web dashboard]
  D --> H[Unit tests]
```

| File | Purpose |
|---|---|
| `index.html`, `styles.css`, `app.js` | Responsive interactive portfolio |
| `generate_data.py`, `data.js` | Seeded fictional data generation and browser data |
| `custody.csv`, `onboarding.csv`, `retail.csv` | 810 synthetic records |
| `schema.sql`, `analysis.sql` | Relational model, constraints, indexes and queries |
| `analytics.py`, `report.json` | Reproducible reporting pipeline and sample outputs |
| `tests.py` | Six automated validation and reconciliation tests |

## Run locally

No external Python packages are required. Python 3.10+ recommended.

```bash
python generate_data.py
python analytics.py
python -m unittest tests -v
python -m http.server 8000
```

Open `http://localhost:8000` in a browser.

## Analytical definitions

- **SLA attainment:** completed requests meeting their fictional type-specific SLA / completed requests.
- **Implementation risk:** active projects flagged high-risk or overdue. Completion is weighted by number of tasks.
- **Contribution margin:** (revenue − modeled unit costs − fees − ad spend) / revenue; not net profit.
- **Replenishment gap:** positive difference between estimated lead-time demand and on-hand inventory, using 30 days of demand as a proxy.

See [SQL queries](analysis.sql), [schema](schema.sql) and [sample report](report.json).

## Data, assumptions and attribution

These are independent, AI-assisted educational prototypes prepared for Rahim's review and practice, not projects performed for U.S. Bank, Gravie or ImageTrend. All customer, operational, merchant and financial records are fictional. The analysis is illustrative and excludes production constraints, confidential employer information and real patient data. The dashboards are implemented with standard web technologies rather than a Power BI or Power Apps deployment.

Before presenting a case study, run the tests, inspect the queries, replicate the metrics and be prepared to explain the limitations. No outcome is represented as a real employer improvement.
