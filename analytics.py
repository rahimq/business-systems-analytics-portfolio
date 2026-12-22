"""Load CSVs into SQLite, execute documented SQL and export results as JSON."""
from pathlib import Path
import csv, sqlite3, json, argparse
ROOT=Path(__file__).resolve().parent
TABLES=("custody","onboarding","retail")
def build_database(root=ROOT, target=":memory:"):
    conn=sqlite3.connect(target)
    conn.row_factory=sqlite3.Row
    conn.executescript((root/"schema.sql").read_text())
    for table in TABLES:
        with (root/f"{table}.csv").open(newline="", encoding="utf-8") as f:
            reader=csv.DictReader(f)
            cols=reader.fieldnames
            expected=[row['name'] for row in conn.execute(f'PRAGMA table_info({table})')]
            if cols!=expected: raise ValueError(f'Unexpected columns in {table}: {cols}')
            conn.executemany(f"INSERT INTO {table} ({','.join(expected)}) VALUES ({','.join('?' for _ in expected)})",
                             ([row[c] for c in expected] for row in reader))
    conn.commit()
    return conn
def run(root=ROOT):
    with build_database(root) as db:
        sql=(root/"analysis.sql").read_text()
        statements=[]
        pending=""
        for line in sql.splitlines(keepends=True):
            pending += line
            if sqlite3.complete_statement(pending):
                statements.append(pending.strip())
                pending=""
        return {f"query_{n}":[dict(row) for row in db.execute(s)] for n,s in enumerate(statements,1)}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output",type=Path,default=ROOT/"report.json")
    args=p.parse_args()
    out=run(); args.output.write_text(json.dumps(out,indent=2)+"\n")
    print(f"Exported {len(out)} analyses to {args.output}")
