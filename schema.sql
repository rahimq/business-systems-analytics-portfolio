PRAGMA foreign_keys = ON;
CREATE TABLE custody (
 request_id TEXT PRIMARY KEY, opened_date TEXT NOT NULL, request_type TEXT NOT NULL
 CHECK(request_type IN ('Opening','Tier 1 closure','Tier 2 closure')),
 channel TEXT NOT NULL, team TEXT NOT NULL, status TEXT NOT NULL
 CHECK(status IN ('Completed','In review','Exception')),
 elapsed_days INTEGER NOT NULL CHECK(elapsed_days >= 0), sla_days INTEGER NOT NULL CHECK(sla_days > 0),
 exception_reason TEXT NOT NULL
);
CREATE TABLE onboarding (
 project_id TEXT PRIMARY KEY, customer TEXT NOT NULL, segment TEXT NOT NULL, phase TEXT NOT NULL,
 risk TEXT NOT NULL CHECK(risk IN ('Low','Medium','High')), owner TEXT NOT NULL,
 tasks_complete INTEGER NOT NULL CHECK(tasks_complete >= 0), tasks_total INTEGER NOT NULL CHECK(tasks_total >= tasks_complete),
 days_to_target INTEGER NOT NULL, blockers INTEGER NOT NULL CHECK(blockers >= 0)
);
CREATE TABLE retail (
 month TEXT NOT NULL, sku TEXT NOT NULL, product TEXT NOT NULL, category TEXT NOT NULL,
 units INTEGER NOT NULL CHECK(units >= 0), unit_price REAL NOT NULL CHECK(unit_price >= 0),
 unit_cost REAL NOT NULL CHECK(unit_cost >= 0), fees REAL NOT NULL, ad_spend REAL NOT NULL,
 on_hand INTEGER NOT NULL CHECK(on_hand >= 0), lead_days INTEGER NOT NULL CHECK(lead_days > 0),
 PRIMARY KEY(month,sku)
);
CREATE INDEX custody_date_status ON custody(opened_date,status);
CREATE INDEX onboarding_risk_phase ON onboarding(risk,phase);
CREATE INDEX retail_category_month ON retail(category,month);
