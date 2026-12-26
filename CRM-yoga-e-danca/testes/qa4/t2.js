const pp=require('/tmp/qa4/node_modules/puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1400,height:900});
const errs=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PE '+e.message));
const L=(...a)=>console.log(...a),ev=f=>pg.evaluate(f),w=ms=>new Promise(r=>setTimeout(r,ms));
await pg.goto('file:///tmp/qa4/index.html#pagamentos');await w(400);
const dash=async()=>{await ev(()=>location.hash='#dashboard');await w(200);return ev(()=>({emdia:kEmdia.innerText,pend:kPend.innerText,atraso:kAtraso.innerText,hoje:kHoje.innerText,mes:kMes.innerText,pct:document.querySelector('svg text').innerHTML,tbPend:document.querySelectorAll('#tbPend tr:not(:has(.empty))').length}))};
L('dash0',JSON.stringify(await dash()));
await ev(()=>location.hash='#pagamentos');await w(200);
// baixa Camila (late) via UI
const clickRow=async(name,act)=>{const ok=await ev((name,act)=>{const r=[...document.querySelectorAll('#tbPag tbody tr')].find(r=>r.innerText.includes(name));const bt=r&&[...r.querySelectorAll('button')].find(x=>x.innerText.includes(act));if(bt){bt.click();return true}return false},name,act);return ok};
L('click baixa',await clickRow('Camila','Dar baixa'));await w(200);
L('modal',await ev(()=>document.querySelector('.modal, [class*=modal]')?.innerText.replace(/\s+/g,' ')));
L('modal inputs',await ev(()=>[...document.querySelectorAll('.modal input,.modal select,[class*=modal] input,[class*=modal] select')].map(i=>i.name+'='+i.value)));
// save
await ev(()=>{[...document.querySelectorAll('button')].find(b=>/Salvar|Confirmar|Registrar/.test(b.innerText))?.click()});await w(200);
L('Camila after',await ev(()=>{const c=window.__crm;const s=c.S.students.find(s=>s.nome.startsWith('Camila'));return JSON.stringify([c.studentSituation(s.id).state,c.S.payments.filter(p=>p.studentId===s.id&&c.payStatus(p)==='atrasado').length])}));
L('dash1',JSON.stringify(await dash()));
// alunos page
await ev(()=>location.hash='#alunos');await w(200);
L('alunos Camila',await ev(()=>[...document.querySelectorAll('tr')].find(r=>r.innerText.includes('Camila'))?.innerText.replace(/\s+/g,' ')));
// estornar
await ev(()=>location.hash='#pagamentos');await w(200);
L('estorno',await clickRow('Camila','Estornar'));await w(200);
L('Camila after estorno',await ev(()=>{const c=window.__crm;const s=c.S.students.find(s=>s.nome.startsWith('Camila'));const p=c.S.payments.filter(p=>p.studentId===s.id&&p.ref==='2026-12')[0];return JSON.stringify([c.studentSituation(s.id).state,p])}));
L('dash2',JSON.stringify(await dash()));
// Dashboard baixa with multi-late: Carla
await ev(()=>location.hash='#pagamentos');await w(200);
// gen idempotent
const n0=await ev(()=>window.__crm.S.payments.length);
for(let i=0;i<2;i++){await ev(()=>document.querySelector('[data-act=pay-gen]').click());await w(150)}
L('gen idempotent',n0,await ev(()=>window.__crm.S.payments.length));
// delete
L('del',await clickRow('Camila','Excluir'));await w(200);
L('confirm text',await ev(()=>document.body.innerText.includes('Excluir este lançamento?')));
await ev(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>/Excluir|Confirmar|Sim/.test(b.innerText)&&b.closest('[class*=modal],[class*=confirm],[class*=ov]'));bs[bs.length-1]?.click()});await w(200);
L('after del Camila Dec',await ev(()=>window.__crm.S.payments.filter(p=>p.ref==='2026-12'&&p.studentId===window.__crm.S.students.find(s=>s.nome.startsWith('Camila')).id).length));
L('gen after delete re-creates',await ev(()=>{document.querySelector('[data-act=pay-gen]').click();return window.__crm.S.payments.length}));
// avulso
await ev(()=>document.querySelector('[data-act=pay-new]').click());await w(200);
L('avulso fields',await ev(()=>[...document.querySelectorAll('.modal input,.modal select,.modal textarea,[class*=modal] input,[class*=modal] select')].map(i=>i.name||i.id)));
await b.close();L('errs',errs);
})();
