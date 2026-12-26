const pp=require('/tmp/qa4/node_modules/puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1400,height:900});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PE '+e.message));
const L=(...a)=>console.log(...a),ev=(f,...a)=>pg.evaluate(f,...a),w=ms=>new Promise(r=>setTimeout(r,ms));
await pg.goto('file:///tmp/qa4/index.html#pagamentos');await w(400);
const dash=async()=>{await ev(()=>location.hash='#dashboard');await w(200);return ev(()=>({emdia:kEmdia.innerText,pend:kPend.innerText,atraso:kAtraso.innerText,mes:kMes.innerText,pct:[...document.querySelectorAll('svg text')].map(t=>t.textContent).join('|'),pendRows:[...document.querySelectorAll('#tbPend tr')].map(r=>r.innerText.replace(/\s+/g,' ')).join(' ; ')}))};
const go=async h=>{await ev(h=>location.hash=h,h);await w(200)};
const click=async(name,act)=>ev((name,act)=>{const r=[...document.querySelectorAll('#tbPag tbody tr')].find(r=>r.textContent.includes(name));const bt=r&&r.querySelector(`[data-act=${act}]`);if(bt){bt.click();return true}return false},name,act);
const sit=n=>ev(n=>{const c=window.__crm;const s=c.S.students.find(s=>s.nome.startsWith(n));return c.studentSituation(s.id).state+' late='+c.studentSituation(s.id).late.length},n);
const submit=async()=>{await ev(()=>document.querySelector('#mform .btn.pri').click());await w(200)};
await go('#pagamentos');
// zero / empty validation
await click('Mariana','pay-pay');await w(200);
await ev(()=>{f_valor.value='0'});await submit();
L('zero valor accepted?',await ev(()=>!document.querySelector('#mform')),await ev(()=>{const c=window.__crm;return JSON.stringify(c.S.payments.find(p=>p.venc==='2026-12-15'&&p.studentId===c.S.students.find(s=>s.nome.startsWith('Mariana')).id))}));
await go('#pagamentos');L('sofia click',await click('Helena','pay-pay'));await w(300);L('open',await ev(()=>!!document.querySelector('#mform')));
await ev(()=>{f_valor.value='';});await submit();L('empty valor modal still open',await ev(()=>!!document.querySelector('#mform')));
await ev(()=>{f_valor.value='-5'});await submit();L('neg valor modal still open',await ev(()=>!!document.querySelector('#mform')));
await ev(()=>{f_pagoEm.value=''});await ev(()=>{f_valor.value='100'});await submit();L('empty date modal open',await ev(()=>!!document.querySelector('#mform')));
await ev(()=>document.querySelector('[data-act=close]').click());
// future date baixa
await go('#pagamentos');
// gen idempotent
const n0=await ev(()=>window.__crm.S.payments.length);
for(let i=0;i<2;i++){await ev(()=>document.querySelector('[data-act=pay-gen]').click());await w(150)}
L('gen idem',n0,await ev(()=>window.__crm.S.payments.length),await ev(()=>document.querySelector('.toast,#toast')?.innerText));
// delete
L('del click',await click('Helena','pay-del'));await w(150);await ev(()=>document.querySelector('#cfOk').click());await w(200);
L('Sofia Dec rows',await ev(()=>window.__crm.S.payments.filter(p=>p.ref==='2026-12'&&p.studentId===window.__crm.S.students.find(s=>s.nome.startsWith('Helena')).id).length));
await ev(()=>document.querySelector('[data-act=pay-gen]').click());await w(150);
L('regen Sofia',await ev(()=>window.__crm.S.payments.filter(p=>p.ref==='2026-12'&&p.studentId===window.__crm.S.students.find(s=>s.nome.startsWith('Helena')).id).length));
// avulso
await ev(()=>document.querySelector('[data-act=pay-new]').click());await w(200);
await ev(()=>{f_desc.value='Camiseta';f_valor.value='49.9';f_venc.value='2027-01-10'});await submit();
L('avulso',await ev(()=>window.__crm.UI.payRef),await ev(()=>[...document.querySelectorAll('#tbPag tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ')).join('\n')),await ev(()=>[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\s+/g,' '))));
// next month navigation / empty
await ev(()=>document.querySelector('[data-act=pay-next]').click());await w(150);
L('next month',await ev(()=>document.querySelector('.head p').innerText+' rows='+document.querySelectorAll('#tbPag tbody tr').length));
await b.close();L('errs',errs);
})();
