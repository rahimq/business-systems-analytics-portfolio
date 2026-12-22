'use strict';
const $=id=>document.getElementById(id);
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const pct=n=>Number.isFinite(n)?number.format(n)+'%':'—';
const sum=(rows,fn)=>rows.reduce((total,row)=>total+fn(row),0);
const average=(rows,fn)=>rows.length?sum(rows,fn)/rows.length:NaN;
const safeDiv=(n,d)=>d?n/d:NaN;
const by=(rows,key)=>Object.groupBy?Object.groupBy(rows,r=>r[key]):rows.reduce((a,r)=>(a[r[key]]??=[],a[r[key]].push(r),a),Object.create(null));
const unique=(rows,key)=>[...new Set(rows.map(r=>r[key]))].sort();
const sales=r=>r.units*r.unit_price;
const contribution=r=>sales(r)-r.units*r.unit_cost-r.fees-r.ad_spend;
const gap=r=>Math.max(0,Math.ceil(r.units*r.lead_days/30)-r.on_hand);
const money=n=>Number.isFinite(n)?currency.format(n):'—';
const fmt=n=>Number.isFinite(n)?number.format(n):'—';
const active=r=>r.phase!=='Complete';
const risky=r=>active(r)&&(r.risk==='High'||r.days_to_target<0);
const completed=r=>r.status==='Completed';
const ontime=r=>r.elapsed_days<=r.sla_days;
const config={
 custody:{label:'Financial operations',title:'Custody operations intelligence',description:'Track processing capacity, service levels and exceptions with a transparent denominator.',filter:'request_type',filterLabel:'Request type',period:'opened_date',table:'Request queue',columns:[['request_id','Request ID'],['opened_date','Opened'],['request_type','Type'],['channel','Channel'],['status','Status'],['elapsed_days','Elapsed days'],['sla_days','SLA days'],['team','Team']],method:'Synthetic requests, July–December 2026. SLA attainment = completed requests with elapsed days ≤ type-specific SLA / all completed requests. Elapsed days are fictional processing days, not a bank’s actual SLA policy. Open and exception records count as unresolved. No employer or client records are included.',metrics(rows){let done=rows.filter(completed), pending=rows.filter(r=>!completed(r)), exceptions=rows.filter(r=>r.status==='Exception');return [['Requests',fmt(rows.length),'Filtered workload'],['Within SLA',pct(100*safeDiv(done.filter(ontime).length,done.length)),'Completed only'],['Avg. cycle',fmt(average(done,r=>r.elapsed_days))+' days','Completed only'],['Unresolved',fmt(pending.length),exceptions.length+' exceptions']];},chart(rows){return ['SLA attainment by request type',Object.entries(by(rows.filter(completed),'request_type')).map(([name,rs])=>[name,100*rs.filter(ontime).length/rs.length,pct(100*rs.filter(ontime).length/rs.length)]),100];},insights(rows){let ex=rows.filter(r=>r.status==='Exception'), causes=Object.entries(by(ex,'exception_reason')).sort((a,b)=>b[1].length-a[1].length);let overdue=rows.filter(r=>!completed(r)&&!ontime(r));return [['Exception triage',causes.length?causes[0][0]+' is the most common exception ('+causes[0][1].length+' cases).':'No exceptions in the selected records.'],['Backlog priority',overdue.length+' unresolved requests exceed their illustrative SLA. Review older records first.']];}},
 onboarding:{label:'Healthcare SaaS implementation',title:'Implementation readiness tracker',description:'Assess delivery health and prioritize high-risk or overdue implementations.',filter:'risk',filterLabel:'Risk level',period:null,table:'Implementation pipeline',columns:[['project_id','Project ID'],['customer','Customer'],['segment','Segment'],['phase','Phase'],['risk','Risk'],['progress','Progress'],['days_to_target','Days to target'],['blockers','Blockers'],['owner','Owner']],method:'Fictional SaaS programs. Progress = completed tasks / total tasks; each task is weighted equally. At risk = active project with high risk or a negative days-to-target value. The tracker does not use real patient, customer or employer data.',metrics(rows){let a=rows.filter(active);return [['Projects',fmt(rows.length),'Filtered pipeline'],['At risk',fmt(rows.filter(risky).length),'Active high risk or overdue'],['Task completion',pct(100*safeDiv(sum(rows,r=>r.tasks_complete),sum(rows,r=>r.tasks_total))),'Weighted by task count'],['Open blockers',fmt(sum(a,r=>r.blockers)),'Active projects']];},chart(rows){return ['Projects by implementation phase',['Discovery','Configuration','Testing','Go-live','Complete'].map(p=>[p,rows.filter(r=>r.phase===p).length,fmt(rows.filter(r=>r.phase===p).length)]),null];},insights(rows){let a=rows.filter(active),late=a.filter(r=>r.days_to_target<0);let priority=a.filter(risky).sort((x,y)=>(y.days_to_target<0)-(x.days_to_target<0)||y.blockers-x.blockers||x.days_to_target-y.days_to_target)[0];return [['Readiness review',late.length+' active projects are overdue. Review dependencies and reset target dates where warranted.'],['Escalation candidate',priority?priority.project_id+' · '+priority.risk+' risk, '+priority.blockers+' blockers, '+priority.days_to_target+' days to target.':'No active projects meet the escalation rule.']];}},
 retail:{label:'Revenue & inventory operations',title:'Retail contribution and inventory analytics',description:'Evaluate SKU economics and spot inventory replenishment gaps.',filter:'category',filterLabel:'Product category',period:'month',table:'SKU performance',columns:[['month','Month'],['sku','SKU'],['product','Product'],['category','Category'],['units','Units'],['sales','Revenue'],['profit','Contribution'],['on_hand','On hand'],['gap','Replenishment gap']],method:'Contribution = units × (unit price − unit cost) − fees − ad spend. It is not net profit and excludes overhead, returns and taxes. Replenishment gap uses 30-day demand and lead times without safety stock; latest selected month is used for current inventory counts. All merchant and SKU data is synthetic.',metrics(rows){let latest=rows.map(r=>r.month).sort().at(-1), current=rows.filter(r=>r.month===latest);let rev=sum(rows,sales), profit=sum(rows,contribution);return [['Revenue',money(rev),'Selected period'],['Contribution',money(profit),'After modeled costs'],['Margin',pct(100*safeDiv(profit,rev)),'Contribution / revenue'],['Restock watch',fmt(current.filter(r=>gap(r)>0).length),'Latest selected month']];},chart(rows){return ['Monthly revenue',Object.entries(by(rows,'month')).sort().map(([name,rs])=>[name,sum(rs,sales),money(sum(rs,sales))]),null];},insights(rows){let rev=sum(rows,sales), profit=sum(rows,contribution), latest=rows.map(r=>r.month).sort().at(-1);let restock=rows.filter(r=>r.month===latest&&gap(r)>0).sort((a,b)=>gap(b)-gap(a));return [['Contribution economics',rows.length?'Illustrative margin: '+pct(100*safeDiv(profit,rev))+'. Investigate low-margin SKUs before changing marketing spend.':'No matching records.'],['Inventory coverage',restock.length?restock[0].sku+' shows the largest lead-time demand gap: '+gap(restock[0])+' units.':'No replenishment gaps in latest selected month.']];}}
};
let current='custody', page=0, filtered=[];
const pageSize=10;
const clear=el=>el.replaceChildren();
function create(tag,text,className){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;}
function setOptions(el,values,all){clear(el);el.append(new Option(all,''));values.forEach(v=>el.append(new Option(v,v)));}
function selectProject(project,scroll=false){
 current=project;page=0;
 const c=config[current], rows=DATA[current];
 document.querySelectorAll('[data-tab]').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.tab===current)));
 $('projectLabel').textContent=c.label.toUpperCase();$('projectTitle').textContent=c.title;$('projectDescription').textContent=c.description;
 $('filter').previousSibling; $('filter').parentNode.firstChild.textContent=c.filterLabel+' ';
 setOptions($('filter'),unique(rows,c.filter),'All');
 $('periodLabel').hidden=!c.period; $('periodLabel').style.display=c.period?'':'none';
 setOptions($('period'),c.period?[...new Set(rows.map(r=>r[c.period].slice(0,7)))].sort():[],'All months');
 $('search').value='';$('methodology').textContent=c.method;$('tableTitle').textContent=c.table;
 render();if(scroll)$('lab').scrollIntoView({behavior:'smooth'});
}
function render(){
 const c=config[current],f=$('filter').value,p=$('period').value,q=$('search').value.trim().toLowerCase();
 filtered=DATA[current].filter(r=>(!f||r[c.filter]===f)&&(!p||!c.period||r[c.period].startsWith(p))&&(!q||Object.values(r).some(v=>String(v).toLowerCase().includes(q))));
 clear($('metrics'));c.metrics(filtered).forEach(([label,value,desc])=>{const d=create('div',undefined,'metric');d.append(create('span',label),create('strong',value.replace('— days','—')),create('small',desc));$('metrics').append(d);});
 const [title,bars,max]=c.chart(filtered);$('chartTitle').textContent=title;clear($('bars'));const scale=max||Math.max(1,...bars.map(b=>b[1]));
 if(!bars.length)$('bars').append(create('p','No matching records.'));
 for(const [label,val,display] of bars){const row=create('div',undefined,'bar-row'), track=create('div',undefined,'track'),bar=create('div',undefined,'bar');bar.style.width=Math.max(0,Math.min(100,100*val/scale))+'%';track.append(bar);row.append(create('span',label),track,create('strong',display));$('bars').append(row);}
 clear($('insights'));c.insights(filtered).forEach(([h,p])=>{const d=create('div',undefined,'insight');d.append(create('b',h),create('p',p));$('insights').append(d);});
 renderTable();
}
function displayValue(row,key){if(key==='progress')return pct(100*row.tasks_complete/row.tasks_total);if(key==='sales')return money(sales(row));if(key==='profit')return money(contribution(row));if(key==='gap')return gap(row);return row[key];}
function renderTable(){
 const c=config[current],total=filtered.length,pages=Math.max(1,Math.ceil(total/pageSize));page=Math.max(0,Math.min(page,pages-1));
 clear($('thead'));let head=create('tr');c.columns.forEach(([,label])=>head.append(create('th',label)));$('thead').append(head);clear($('tbody'));
 for(const row of filtered.slice(page*pageSize,(page+1)*pageSize)){let tr=create('tr');for(const [key] of c.columns){const value=displayValue(row,key),td=create('td');if(key==='risk'||key==='status'){const cls=['High','Exception'].includes(value)?' alert':['Medium','In review'].includes(value)?' warn':'';td.append(create('span',value,'status'+cls));} else td.textContent=value;tr.append(td);} $('tbody').append(tr);}
 if(!total){let tr=create('tr'),td=create('td','No records match your filters.');td.colSpan=c.columns.length;tr.append(td);$('tbody').append(tr);}
 $('recordCount').textContent=total?('Showing '+(page*pageSize+1)+'–'+Math.min((page+1)*pageSize,total)+' of '+total+' records'):'0 records';
 $('pageNumber').textContent=(page+1)+' / '+pages;$('prev').disabled=page===0;$('next').disabled=page>=pages-1;
}
function exportCsv(){
 if(!filtered.length){return;}const fields=Object.keys(filtered[0]);const quote=v=>'"'+String(v).replaceAll('"','""')+'"';const csv=[fields.join(','),...filtered.map(r=>fields.map(k=>quote(r[k])).join(','))].join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=create('a');a.href=url;a.download=current+'-filtered.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>selectProject(b.dataset.tab)));
document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>selectProject(b.dataset.project,true)));
for(const id of ['filter','period','search'])$(id).addEventListener(id==='search'?'input':'change',()=>{page=0;render();});
$('reset').addEventListener('click',()=>selectProject(current));
$('prev').addEventListener('click',()=>{page--;renderTable();});
$('next').addEventListener('click',()=>{page++;renderTable();});
$('download').addEventListener('click',exportCsv);
selectProject('custody');
(function hero(){const canvas=$('heroChart'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;const entries=Object.entries(by(DATA.retail,'month')).sort().map(([m,rs])=>[m,sum(rs,sales)]),vals=entries.map(e=>e[1]),lo=Math.min(...vals)*.95,hi=Math.max(...vals)*1.05;
 ctx.strokeStyle='#3b5c50';ctx.lineWidth=1;for(let i=0;i<4;i++){let y=12+i*32;ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(w-8,y);ctx.stroke();}
 const points=vals.map((v,i)=>[15+i*(w-30)/(vals.length-1),12+(hi-v)/(hi-lo)*(h-45)]);
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle='#c9e867';ctx.lineWidth=3;ctx.stroke();ctx.lineTo(points.at(-1)[0],h-25);ctx.lineTo(points[0][0],h-25);ctx.closePath();const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#c9e86744');gradient.addColorStop(1,'#c9e86700');ctx.fillStyle=gradient;ctx.fill();ctx.textAlign='center';ctx.font='12px system-ui';ctx.fillStyle='#b6c8bd';points.forEach(([x,y],i)=>{ctx.fillStyle='#c9e867';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b6c8bd';ctx.fillText(['JUL','AUG','SEP','OCT','NOV','DEC'][i],x,h-5);});})();
