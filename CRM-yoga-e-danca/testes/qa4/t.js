const pp=require('/tmp/qa4/node_modules/puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1400,height:900});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PE '+e.message));
pg.on('dialog',d=>d.accept());
await pg.goto('file:///tmp/qa4/index.html#pagamentos');await new Promise(r=>setTimeout(r,500));
const L=(...a)=>console.log(...a);
const ev=f=>pg.evaluate(f);
const info=()=>ev(()=>{const c=window.__crm;const S=c.S;const rows=[...document.querySelectorAll('#tbPag tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ').trim());
 const kp=[...document.querySelectorAll('.kpi')].map(k=>k.innerText.replace(/\s+/g,' '));return{today:document.querySelector('.head p')?.innerText,kp,n:rows.length,rows:rows.slice(0,3)}});
L('today',await ev(()=>window.__crm.S.payments.length), JSON.stringify(await info()));
// consistency for each filter
for(const f of ['todos','pago','pendente','atrasado']){
 await pg.select('#pgFiltro',f);await new Promise(r=>setTimeout(r,100));
 const r=await ev(()=>{const c=window.__crm;const ref=c.UI.payRef;const all=c.S.payments.filter(p=>p.ref===ref);const rows=document.querySelectorAll('#tbPag tbody tr:not(:has(.empty))').length;
  const sum=st=>all.filter(p=>c.payStatus(p)===st).reduce((a,p)=>a+Number(p.valor),0);return{ref,rows,tot:all.length,pago:sum('pago'),pend:sum('pendente'),atr:sum('atrasado'),kp:[...document.querySelectorAll('.kpi .v')].map(x=>x.innerText)}});
 L(f,JSON.stringify(r));
}
await pg.select('#pgFiltro','todos');
// dates
L('seed today',await ev(()=>{const c=window.__crm;return c.S.students.map(s=>s.nome+':'+s.status+':'+s.valor+':'+s.diaVenc+':'+c.studentSituation(s.id).state).join('\n')}));
// baixa on a late one
const lateId=await ev(()=>{const c=window.__crm;const p=c.S.payments.find(p=>c.payStatus(p)==='atrasado');return p&&p.id});
L('lateId',lateId);
const before=await ev(()=>{const c=window.__crm;return c.S.students.map(s=>[s.nome,c.studentSituation(s.id).late.length])});
L(JSON.stringify(before));
await b.close();L('errs',errs);
})();
