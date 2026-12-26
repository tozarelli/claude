const pp=require('/tmp/qa4/node_modules/puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1400,height:900});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PE '+e.message));
const L=(...a)=>console.log(...a),ev=(f,...a)=>pg.evaluate(f,...a),w=ms=>new Promise(r=>setTimeout(r,ms));
await pg.goto('file:///tmp/qa4/index.html#pagamentos');await w(400);
const st=()=>ev(()=>{const c=window.__crm,S=c.S,t=S.students.filter(s=>s.status==='ativo');const sits=t.map(s=>c.studentSituation(s.id).state);return {n:S.payments.length,emdia:sits.filter(x=>x=='emdia').length,pend:sits.filter(x=>x=='pendencia').length,ref:c.UI.payRef,kp:[...document.querySelectorAll('.kpi .v')].map(x=>x.innerText)}});
// Ana Beatriz: ensure test student with diaVenc 5, paid Dec. Set today 2027-01-04
await ev(()=>window.__crm.setToday('2026-12-31'));L('12-31',JSON.stringify(await st()));
await ev(()=>window.__crm.setToday('2027-01-01'));await w(100);
L('01-01',JSON.stringify(await st()));
await ev(()=>{window.__crm.UI.payRef='2027-01';window.__crm.render()});await w(100);
L('01-01 jan kp',JSON.stringify(await st()));
// dia 5 student Ana Beatriz
const ana=()=>ev(()=>{const c=window.__crm;const s=c.S.students.find(s=>s.nome.startsWith('Ana Beatriz'));const p=c.S.payments.find(p=>p.studentId===s.id&&p.ref==='2027-01');return JSON.stringify([c.payStatus(p),p.venc,c.studentSituation(s.id).state])});
L('ana 01-01',await ana());
await ev(()=>window.__crm.setToday('2027-01-05'));L('ana 01-05 (venc hoje)',await ana());
await ev(()=>window.__crm.setToday('2027-01-06'));L('ana 01-06',await ana());
// Dashboard values on 01-06
await ev(()=>location.hash='#dashboard');await w(200);
L('dash 01-06',JSON.stringify(await ev(()=>({emdia:kEmdia.innerText,pend:kPend.innerText,atraso:kAtraso.innerText,mes:kMes.innerText,hoje:kHoje.innerText,sem:kSem.innerText,sub:document.querySelector('#kMes').nextElementSibling.innerText}))));
// baixa Ana on dashboard? she's in pendencia list? 
L('pend list has Ana',await ev(()=>!![...document.querySelectorAll('#tbPend tr')].find(r=>r.textContent.includes('Ana Beatriz'))));
// pay a Jan late via pagamentos
await ev(()=>location.hash='#pagamentos');await w(150);
await ev(()=>{window.__crm.UI.payRef='2027-01';window.__crm.render()});await w(100);
await ev(()=>{const r=[...document.querySelectorAll('#tbPag tbody tr')].find(r=>r.textContent.includes('Ana Beatriz'));r.querySelector('[data-act=pay-pay]').click()});await w(150);
await ev(()=>{f_pagoEm.value='2027-01-06'});await ev(()=>document.querySelector('#mform .btn.pri').click());await w(150);
L('ana after pay',await ana());
// Dec leftover lates carry to Jan -> aluno still pendencia? list Dec-late students states
L('after: ',JSON.stringify(await st()));
// month rollover generation count: Feb
await ev(()=>window.__crm.setToday('2027-02-01'));L('02-01',JSON.stringify(await st()));
await ev(()=>window.__crm.setToday('2027-01-20'));L('back to 01-20',JSON.stringify(await st()));
// weekly/monthly revenue Jan 6 payment
await ev(()=>location.hash='#dashboard');await w(200);
L('dash 01-20',JSON.stringify(await ev(()=>({mes:kMes.innerText,sem:kSem.innerText,hoje:kHoje.innerText}))));
// dashboard dar baixa for student with late Dec+Jan (2 late): who?
const multi=await ev(()=>{const c=window.__crm;return c.S.students.filter(s=>s.status==='ativo'&&c.studentSituation(s.id).late.length>1).map(s=>s.nome+':'+c.studentSituation(s.id).late.length)});L('multi-late',multi);
L('dash pend rows',await ev(()=>[...document.querySelectorAll('#tbPend tr')].map(r=>r.innerText.replace(/\s+/g,' ')).join(' ; ')));
await ev(()=>{document.querySelector('#tbPend [data-act=pay-pay]').click()});await w(150);
L('dash modal title',await ev(()=>document.querySelector('h2').innerText));
await b.close();L('errs',errs);
})();
