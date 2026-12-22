"""Deterministic fictional data for portfolio demonstration; no employer data."""
from pathlib import Path
from datetime import date, timedelta
import csv, json, random
ROOT=Path(__file__).resolve().parent
rng=random.Random(42)
start=date(2026,7,1)
def day(n): return (start+timedelta(days=n)).isoformat()
def save(name,rows):
    with (ROOT/f"{name}.csv").open("w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
custody=[]
for i in range(540):
    opened=rng.randrange(0,180); kind=rng.choices(['Opening','Tier 1 closure','Tier 2 closure'],[5,3,2])[0]
    sla={'Opening':3,'Tier 1 closure':2,'Tier 2 closure':5}[kind]
    channel=rng.choice(['Trust','Global custody']); team=rng.choice(['North','Central','West'])
    status=rng.choices(['Completed','In review','Exception'],[82,11,7])[0]
    duration=max(1,round(rng.gauss(sla-0.3+(kind=='Tier 2 closure')*1.4,1.8)))
    elapsed=duration if status=='Completed' else min(9,179-opened)
    reason= rng.choice(['Missing document','Validation mismatch','Approval pending']) if status=='Exception' else ''
    custody.append(dict(request_id=f'RQ-{i+1:04}',opened_date=day(opened),request_type=kind,channel=channel,team=team,status=status,elapsed_days=elapsed,sla_days=sla,exception_reason=reason))
onboarding=[]
for i in range(90):
    phase=rng.choice(['Discovery','Configuration','Testing','Go-live','Complete'])
    risk=rng.choices(['Low','Medium','High'],[55,30,15])[0]
    steps={'Discovery':(0,2),'Configuration':(2,5),'Testing':(5,8),'Go-live':(8,10),'Complete':(10,12)}
    completed=rng.randint(*steps[phase]); remaining=12-completed
    onboarding.append(dict(project_id=f'IM-{i+1:03}',customer=f'Fictional client {i+1:02}',segment=rng.choice(['SMB','Mid-market']),phase=phase,risk=risk,owner=rng.choice(['Team A','Team B','Team C']),tasks_complete=completed,tasks_total=12,days_to_target=0 if phase=='Complete' else rng.randint(-8,35),blockers=0 if phase=='Complete' else (rng.randint(1,4) if risk=='High' else rng.randint(0,1))))
products=[('Tech accessories','Hub'),('Tech accessories','Cable'),('Home office','Desk mat'),('Home office','Stand'),('Storage','Organizer'),('Storage','Case')]
retail=[]
for m in range(6):
    for j in range(30):
        category,label=products[j%len(products)]; units=rng.randint(20,140); price=rng.randint(15,60); cost=round(price*rng.uniform(.35,.70),2); fees=round(price*.14*units,2)
        retail.append(dict(month=f'2026-{7+m:02}',sku=f'SKU-{j+1:03}',product=f'{label} {j+1}',category=category,units=units,unit_price=price,unit_cost=cost,fees=fees,ad_spend=rng.randint(20,300),on_hand=rng.randint(0,150),lead_days=rng.choice([7,14,21])))
datasets={'custody':custody,'onboarding':onboarding,'retail':retail}
for name, rows in datasets.items(): save(name,rows)
(ROOT/'data.js').write_text('const DATA = '+json.dumps(datasets,separators=(',',':'))+';\n',encoding='utf-8')
print('Generated', {k:len(v) for k,v in datasets.items()})
