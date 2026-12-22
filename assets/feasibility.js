"use strict";
(() => {
const scales=[{"id":"A","n":1,"cap":244781.088,"opex":86603,"exit":11000},{"id":"B","n":4,"cap":378173.952,"opex":165490.16,"exit":14000},{"id":"C","n":12,"cap":634578.816,"opex":354112,"exit":22000}], scenarios=[{"id":"low","episodes":4000,"mins":10,"w":13.74,"u":0.6,"cap":1.25,"op":1.15,"cash":0,"adopt":[0.25,0.4,0.55,0.6,0.6]},{"id":"base","episodes":6000,"mins":25,"w":20.61,"u":0.8,"cap":1,"op":1,"cash":0,"adopt":[0.4,0.65,0.8,0.85,0.85]},{"id":"high","episodes":9000,"mins":35,"w":27.48,"u":0.9,"cap":0.9,"op":0.9,"cash":0.2,"adopt":[0.6,0.8,0.9,0.95,0.95]}], risks=[["R1",4,4,2,4,"Διαλειτουργικότητα","Interoperability","IT","Έλεγχος συμβατότητας, σταδιακή ένταξη","Interface testing, staged integration",false],["R2",4,4,3,3,"Χαμηλή υιοθέτηση","Low adoption","Clinical lead","Συμμετοχικός σχεδιασμός, εκπαίδευση","Co-design, training",false],["R3",3,5,2,5,"Αστοχία ML / κλινική βλάβη","ML failure / clinical harm","Clinical lead","Σιωπηλή δοκιμή, ανθρώπινος έλεγχος, διακοπή","Silent evaluation, human review, stop",false],["R4",3,5,2,5,"Διαρροή δεδομένων","Data breach","Security / DPO","RBAC, MFA, DPIA, δοκιμές ασφαλείας","RBAC, MFA, DPIA, security testing",false],["R5",4,4,3,3,"Υπέρβαση κόστους","Cost overrun","PM","WBS, προσφορές, αποθεματικό","WBS, quotes, contingency",false],["R6",3,5,2,4,"Διακοπή υπηρεσίας","Service outage","Ops","Εφεδρεία, επαναφορά, εναλλακτική ροή","Backup, restore, fallback",false],["R7",4,5,2,5,"Κανονιστική καθυστέρηση","Regulatory delay","Compliance","Εκτίμηση σκοπού χρήσης, ανεξάρτητη επικύρωση","Intended-use assessment, independent validation",false],["R8",3,3,2,3,"Εγκλωβισμός προμηθευτή","Vendor lock-in","Procurement","Ανοικτές διεπαφές, σχέδιο εξόδου","Open interfaces, exit plan",false],["R9",4,5,2,5,"Λανθασμένη εισαγωγή OCR","Incorrect OCR import","Clinical data lead","Έλεγχος ταυτότητας, μονάδων, πηγής· δειγματοληπτική επαλήθευση","Identity, units, provenance checks; sampled verification",true],["R10",4,5,2,5,"Μη αντιπροσωπευτικά δεδομένα ML","Unrepresentative ML data","ML lead","Ανεξάρτητη αξιολόγηση, ανά υποομάδα· χωρίς κλινική ενεργοποίηση","Independent subgroup validation; no clinical activation",true],["R11",3,4,2,4,"Ανεπαρκής χρηματοδότηση λειτουργίας","Insufficient recurring funding","Sponsor / finance","Δέσμευση OPEX, ορόσημα και έλεγχος προϋπολογισμού","Recurring budget commitment, milestone review",true],["R12",4,3,2,3,"Αναξιόπιστη μέτρηση οφέλους","Unreliable benefit measurement","Evaluation lead","Baseline, συγκρίσιμες ομάδες, καθαρός χρόνος μετά τους ελέγχους","Baseline, comparable groups, net time after verification",true],["R13",3,4,2,4,"Άδειες δεδομένων / κώδικα","Data and software licensing","Legal / procurement","Έλεγχος προέλευσης, αδειών και περιορισμών πριν από ενσωμάτωση","Review provenance, licensing and constraints before integration",true]];
const $=id=>document.getElementById(id);
if(!$("fin-metric"))return;
const en=document.documentElement.lang==="en",t=(e,g)=>en?e:g,locale=en?"en-GB":"el-GR";
const scaleNames=en?["A · Pilot","B · Regional","C · Initial network"]:["Α · Πιλοτικό","Β · Περιφερειακό","Γ · Αρχικό δίκτυο"];
const scenarioNames=en?["Conservative","Base","Favourable"]:["Συντηρητικό","Βασικό","Ευνοϊκό"];
const colors=["#9a725d","#156c70","#3279a6"];
const fmt=(x,d=0)=>new Intl.NumberFormat(locale,{minimumFractionDigits:d,maximumFractionDigits:d}).format(x),euro=x=>new Intl.NumberFormat(locale,{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(x);
const fmtK=x=>fmt(x/1000,1)+" "+t("k€","χιλ. €");
const fmtMetric=(x,k)=>k==="roi"?fmt(x*100,1)+"%":k==="bc"?fmt(x,2):fmtK(x);
const metricNames={npv:t("Economic NPV","Οικονομική ΚΠΑ"),cash:t("Cash NPV","Ταμειακή ΚΠΑ"),tco:"TCO",bc:"B/C",roi:"ROI"};
const create=(tag,cls,str)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(str!==undefined)el.textContent=str;return el;};
function calculate(s,p,mins=p.mins,episodes=p.episodes){
 const cap=s.cap*p.cap,opex=s.opex*p.op,exit=s.exit*p.op;let pvB=0,pvC=cap,hours=0,nomB=0,npv=-cap,payback=null;
 const years=[npv];for(let i=1;i<=5;i++){const h=s.n*episodes*p.adopt[i-1]*mins/60*p.u,b=h*p.w,c=opex+(i===5?exit:0);hours+=h;nomB+=b;pvB+=b/1.03**i;pvC+=c/1.03**i;const prev=npv;npv+=(b-c)/1.03**i;if(payback===null&&prev<0&&npv>=0)payback=i-1+(-prev/(npv-prev));years.push(npv);}
 const tco=cap+5*opex+exit;return {scale:s.id,scenario:p.id,cap,opex,exit,tco,pvB,pvC,npv,cash:p.cash*pvB-pvC,bc:pvB/pvC,roi:(nomB-tco)/tco,payback,hours,years,breakM:mins*pvC/pvB};
}
const rows=scales.flatMap(s=>scenarios.map(p=>calculate(s,p)));
const si=r=>scales.findIndex(s=>s.id===r.scale), pi=r=>scenarios.findIndex(s=>s.id===r.scenario);
function detail(row,k){$("fin-detail").textContent=scaleNames[si(row)]+" · "+scenarioNames[pi(row)]+": "+metricNames[k]+" "+fmtMetric(row[k],k)+" | "+t("Cash NPV","Ταμειακή ΚΠΑ")+" "+fmtK(row.cash)+" | B/C "+fmt(row.bc,2)+" | "+t("Economic discounted payback","Οικονομική προεξοφλημένη απόσβεση")+" "+(row.payback===null?t(">5 years",">5 έτη"):fmt(row.payback,2)+" "+t("years","έτη"))+". "+t("Assumptions, not observed results.","Παραδοχές, όχι μετρημένα αποτελέσματα.");}
function renderBars(){
const key=$("fin-metric").value,scope=$("fin-scale").value,rs=rows.filter(r=>scope==="all"||scope===r.scale);
const lo=Math.min(0,...rs.map(r=>r[key])),hi=Math.max(0,...rs.map(r=>r[key])),span=hi-lo||1,zero=-lo/span*100;
const root=$("fin-bars");root.replaceChildren();
const axis=create("div","fin-axis");axis.append(create("span","",fmtMetric(lo,key)),create("span","",fmtMetric(hi,key)));root.append(axis);
for(const r of rs){const row=create("button","fin-bar-row");row.type="button";const label=create("span","fin-label",scaleNames[si(r)]);label.append(create("small","",scenarioNames[pi(r)]));const track=create("span","fin-track");const z=create("i","fin-zero");z.style.left=zero+"%";const bar=create("i","fin-mark scenario-"+pi(r));bar.style.left=(r[key]<0?(r[key]-lo)/span*100:zero)+"%";bar.style.width=(Math.abs(r[key])/span*100)+"%";track.append(z,bar);row.append(label,track,create("strong","fin-value",fmtMetric(r[key],key)));row.setAttribute("aria-label",scaleNames[si(r)]+", "+scenarioNames[pi(r)]+", "+metricNames[key]+" "+fmtMetric(r[key],key));row.addEventListener("click",()=>detail(r,key));row.addEventListener("focus",()=>detail(r,key));root.append(row);}
if(rs.length)detail(rs[0],key);
}
const NS="http://www.w3.org/2000/svg";
function sv(tag,attrs={},str){const x=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(str!==undefined)x.textContent=str;return x;}
function plot(svg,series,xLabels,{ylabel=t("k€","χιλ. €"),dots=true,point=null}={}){
 const width=760,height=svg.id==="sens-line"?300:330,m={l:78,r:34,t:27,b:48},pw=width-m.l-m.r,ph=height-m.t-m.b;
 const values=series.flatMap(x=>x.values),min=Math.min(0,...values),max=Math.max(0,...values),range=max-min||1;
 const step=10**Math.floor(Math.log10(range/4));const nice=Math.ceil(range/4/step)*step,lo=Math.floor(min/nice)*nice,hi=Math.ceil(max/nice)*nice||nice;const diff=hi-lo||nice;
 const xx=i=>m.l+i*pw/(xLabels.length-1),yy=y=>m.t+(hi-y)*ph/diff;
 svg.replaceChildren();
 for(let i=0;i<=(hi-lo)/nice+0.001;i++){const y=lo+i*nice,Y=yy(y);svg.append(sv("line",{x1:m.l,x2:width-m.r,y1:Y,y2:Y,stroke:y===0?"#557c80":"#d4e0e0","stroke-width":y===0?1.8:1,"stroke-dasharray":y===0?"":"3 3"}),sv("text",{x:m.l-9,y:Y+4,"text-anchor":"end","font-size":12,fill:"#47616c"},fmt(y/1000,Math.abs(nice)<1000?1:0)));}
 for(let i=0;i<xLabels.length;i++){if(xLabels.length>8&&i%2!==0&&i!==xLabels.length-1)continue;svg.append(sv("text",{x:xx(i),y:height-m.b+23,"text-anchor":"middle","font-size":12,fill:"#47616c"},xLabels[i]));}
 svg.append(sv("text",{x:m.l,y:17,"font-size":12,fill:"#47616c"},ylabel));
 for(const sr of series){const poly=sr.values.map((v,i)=>xx(i)+","+yy(v)).join(" ");svg.append(sv("polyline",{points:poly,fill:"none",stroke:sr.color,"stroke-width":3,"stroke-linejoin":"round","stroke-linecap":"round"}));if(dots)sr.values.forEach((v,i)=>{const c=sv("circle",{cx:xx(i),cy:yy(v),r:4.5,fill:sr.color,stroke:"#fff","stroke-width":1.3});c.append(sv("title",{},sr.name+" · "+xLabels[i]+" · "+fmtK(v)));svg.append(c);});}
 if(point){const x=xx(point.index),y=yy(point.value);svg.append(sv("line",{x1:x,x2:x,y1:m.t,y2:height-m.b,stroke:"#747d7d","stroke-dasharray":"4 4"}),sv("circle",{cx:x,cy:y,r:6,fill:"#102b3c",stroke:"#fff","stroke-width":2}));}
}
function renderLine(){const scale=$("fin-line-scale").value,rs=rows.filter(r=>r.scale===scale);plot($("fin-line"),rs.map(r=>({name:scenarioNames[pi(r)],color:colors[pi(r)],values:r.years})),[0,1,2,3,4,5].map(x=>t("Y","Ε")+x));$("fin-line-caption").textContent=t("Cumulative economic NPV · investment in year 0; five years of operation. Hover over points for exact values.","Σωρευτική οικονομική ΚΠΑ · επένδυση στο έτος 0 και πέντε έτη λειτουργίας. Πέρασε τον δείκτη πάνω από σημεία για ακριβείς τιμές.");}
function sensitivity(){
 const m=+$("sens-min").value,v=+$("sens-volume").value,s=scales[2],p=scenarios[1],result=calculate(s,p,m,v);
 $("sens-min-v").textContent=fmt(m);$("sens-volume-v").textContent=fmt(v);$("sens-npv").textContent=euro(result.npv);$("sens-npv").className=result.npv<0?"neg":"pos";
 $("sens-break").textContent=t("Break-even at selected volume: ","Νεκρό σημείο στον επιλεγμένο όγκο: ")+fmt(result.breakM,1)+t(" minutes"," λεπτά");
 const xs=Array.from({length:12},(_,i)=>5*(i+1)),ys=xs.map(x=>calculate(s,p,x,v).npv);
 plot($("sens-line"),[{name:metricNames.npv,color:"#167f7d",values:ys}],xs.map(String),{dots:false,point:{index:(m-5)/5,value:result.npv},ylabel:t("Economic NPV (k€)","Οικονομική ΚΠΑ (χιλ. €)")});
}
function riskLevel(score){return score<=4?"low":score<=9?"medium":score<=15?"high":"critical";}
function drawRisks(){
const after=$("risk-view").value==="after",p=after?3:1,i=after?4:2,root=$("risk-matrix");root.replaceChildren();root.append(create("div","risk-corner",t("P / I","Π / Ε")));
for(let j=1;j<=5;j++)root.append(create("div","risk-axis",String(j)));
for(let k=5;k>=1;k--){root.append(create("div","risk-axis",String(k)));for(let j=1;j<=5;j++){const list=risks.filter(r=>r[p]===k&&r[i]===j),cell=create("button","risk-cell risk-"+riskLevel(k*j));cell.type="button";cell.setAttribute("aria-label",t("Likelihood ","Πιθανότητα ")+k+", "+t("impact ","επίπτωση ")+j+", "+t("score ","βαθμός ")+k*j+(list.length?", "+list.map(r=>r[0]).join(", "):""));cell.append(create("strong","",String(k*j)),create("small","",list.map(r=>r[0]).join(" · ")||"–"));cell.addEventListener("click",()=>{$("risk-detail").textContent=list.length?list.map(r=>r[0]+" "+r[en?6:5]+(r[10]?t(" (proposed)"," (πρόταση)"):"")).join(" | "):t("No listed risk in this cell.","Δεν καταγράφεται κίνδυνος σε αυτό το κελί.");});root.append(cell);}}
 $("risk-detail").textContent=after?t("Targets after mitigation; not achieved or accepted scores.","Στόχοι μετά τα μέτρα· όχι επιβεβαιωμένες ή αποδεκτές βαθμολογίες."):t("Initial indicative risk assessment. Select cells for detail.","Αρχική ενδεικτική εκτίμηση. Επίλεξε κελιά για λεπτομέρειες.");
}
$("fin-metric").addEventListener("change",renderBars);$("fin-scale").addEventListener("change",renderBars);$("fin-line-scale").addEventListener("change",renderLine);
$("sens-min").addEventListener("input",sensitivity);$("sens-volume").addEventListener("input",sensitivity);$("sens-reset").addEventListener("click",()=>{$("sens-min").value=25;$("sens-volume").value=6000;sensitivity();});
$("risk-view").addEventListener("change",drawRisks);
renderBars();renderLine();sensitivity();drawRisks();
})();