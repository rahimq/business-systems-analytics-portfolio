-- 1. Service-level performance; denominator excludes unresolved requests.
SELECT request_type, COUNT(*) AS completed,
 ROUND(100.0 * SUM(elapsed_days <= sla_days) / COUNT(*),1) AS within_sla_pct,
 ROUND(AVG(elapsed_days),2) AS avg_cycle_days
FROM custody WHERE status='Completed' GROUP BY request_type ORDER BY within_sla_pct;

-- 2. Exception workload by cause and team.
SELECT team, exception_reason, COUNT(*) AS cases
FROM custody WHERE status='Exception'
GROUP BY team, exception_reason ORDER BY cases DESC;

-- 3. Implementation risk queue. Overdue and high-risk active projects surface first.
SELECT project_id, phase, risk, days_to_target, blockers,
 ROUND(100.0*tasks_complete/tasks_total,1) AS progress_pct
FROM onboarding WHERE phase!='Complete' AND (risk='High' OR days_to_target<0)
ORDER BY (days_to_target<0) DESC, blockers DESC, days_to_target ASC;

-- 4. Monthly category contribution; excludes unmodelled overhead/returns.
WITH contribution AS (
 SELECT month, category, units*unit_price AS revenue,
  units*(unit_price-unit_cost)-fees-ad_spend AS profit
 FROM retail
)
SELECT month, category, ROUND(SUM(revenue),2) AS revenue, ROUND(SUM(profit),2) AS contribution,
 ROUND(100.0 * SUM(profit) / NULLIF(SUM(revenue),0),1) AS contribution_margin_pct
FROM contribution GROUP BY month, category ORDER BY month, category;

-- 5. Latest inventory coverage versus lead-time demand (30-day proxy).
WITH latest AS (SELECT MAX(month) AS month FROM retail)
SELECT r.sku, r.product, r.on_hand, ROUND(r.units*r.lead_days/30.0,1) AS lead_time_demand,
 MAX(0, CAST(r.units*r.lead_days/30.0 + 0.999999999 AS INTEGER)-r.on_hand) AS replenishment_gap
FROM retail r JOIN latest l ON l.month=r.month
WHERE r.on_hand < r.units*r.lead_days/30.0 ORDER BY replenishment_gap DESC;
