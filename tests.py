import unittest
from analytics import build_database, run
class PortfolioTests(unittest.TestCase):
    def setUp(self): self.db=build_database()
    def tearDown(self): self.db.close()
    def test_row_counts(self):
        for table,count in [('custody',540),('onboarding',90),('retail',180)]:
            self.assertEqual(self.db.execute(f'SELECT count(*) FROM {table}').fetchone()[0],count)
    def test_sla_denominator(self):
        for row in run()['query_1']:
            count=self.db.execute("SELECT count(*) FROM custody WHERE status='Completed' AND request_type=?",(row['request_type'],)).fetchone()[0]
            self.assertEqual(row['completed'],count)
            self.assertTrue(0<=row['within_sla_pct']<=100)
    def test_risk_queue(self):
        for row in run()['query_3']:
            self.assertNotEqual(row['phase'],'Complete')
            self.assertTrue(row['risk']=='High' or row['days_to_target']<0)
    def test_revenue_reconciliation(self):
        expected=self.db.execute('SELECT SUM(units*unit_price) FROM retail').fetchone()[0]
        self.assertAlmostEqual(sum(r['revenue'] for r in run()['query_4']),expected,places=2)
    def test_replenishment_gap(self):
        self.assertTrue(all(row['replenishment_gap']>0 for row in run()['query_5']))
    def test_unique_keys(self):
        for table,col in [('custody','request_id'),('onboarding','project_id')]:
            counts=self.db.execute(f'SELECT count(*),count(distinct {col}) FROM {table}').fetchone()
            self.assertEqual(counts[0],counts[1])
if __name__=='__main__': unittest.main(verbosity=2)
