const p=require('puppeteer-core');
(async()=>{
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();const errs=[];
pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
pg.on('dialog',d=>d.accept());
const url='file:///tmp/qa3/index.html';
await pg.goto(url+'#agenda');await new Promise(r=>setTimeout(r,500));
const log=(...a)=>console.log(...a);
const att=()=>pg.evaluate(()=>JSON.parse(JSON.stringify(__crm.S.attendance)));
const base=(await att()).length;log('seed att',base);
const info=await pg.evaluate(()=>{const b=document.querySelector('[data-act=turma-open]');return b?{id:b.dataset.id,date:b.dataset.date}:null});log(info);
await pg.click('[data-act=turma-open]');await new Promise(r=>setTimeout(r,200));
const sid=await pg.evaluate(()=>document.querySelector('#tbChamada [data-st=falta]').dataset.sid);
const sel=(st)=>`#tbChamada [data-st=${st}][data-sid="${sid}"]`;
const rec=async()=>(await att()).filter(a=>a.studentId===sid&&a.classId===info.id&&a.date===info.date);
for(const st of ['presente','presente','falta','justificada','justificada','falta','falta']){await pg.click(sel(st));await new Promise(r=>setTimeout(r,100));log(st,'=>',(await rec()).map(r=>r.status),'modalOpen',await pg.evaluate(()=>!!document.querySelector('#tbChamada')),'on:',await pg.evaluate((s)=>[...document.querySelectorAll(`#tbChamada [data-sid="${s}"].on`)].map(e=>e.dataset.st),sid))}
// final: falta present. check faltas page
await pg.click('[data-act=close]');
const month=info.date.slice(0,7);
await pg.evaluate(()=>location.hash='#faltas');await new Promise(r=>setTimeout(r,200));
log('faltaRef',await pg.evaluate(()=>__crm.UI.faltaRef));
log('sub',await pg.evaluate(()=>document.querySelector('.head p').textContent));
log('rows',await pg.evaluate(()=>[...document.querySelectorAll('#tbFaltas tbody tr')].map(r=>r.innerText.replace(/\s+/g,' '))));
// reload persistence
await pg.reload();await new Promise(r=>setTimeout(r,300));log('after reload',(await rec()).map(r=>r.status), (await att()).length);
// manual form duplicate
await pg.evaluate(()=>location.hash='#faltas');await new Promise(r=>setTimeout(r,200));
await pg.click('[data-act=falta-new]');await new Promise(r=>setTimeout(r,100));
const fields=await pg.evaluate(()=>[...document.querySelectorAll('#mform [id^=f_]')].map(e=>e.id+':'+e.value));log(fields);
await pg.evaluate((i,s)=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;};set('f_date',i.date);set('f_classId',i.id);set('f_studentId',s);set('f_status','justificada');set('f_obs','teste dup');},info,sid);
await pg.click('#mform button[type=submit]');await new Promise(r=>setTimeout(r,200));
log('dup =>',(await rec()));
log('toast',await pg.evaluate(()=>document.querySelector('.toast')?.innerText));
// new form default date today, class/student mismatch
await pg.click('[data-act=falta-new]');await new Promise(r=>setTimeout(r,100));
await pg.evaluate(()=>{document.getElementById('f_date').value='';});
await pg.click('#mform button[type=submit]');await new Promise(r=>setTimeout(r,150));
log('empty date toast',await pg.evaluate(()=>document.querySelector('.toast')?.innerText),'modal still',await pg.evaluate(()=>!!document.querySelector('#mform')));
// previous-month record via form
await pg.evaluate(()=>{document.getElementById('f_date').value='2026-11-05';});
await pg.click('#mform button[type=submit]');await new Promise(r=>setTimeout(r,200));
log('ref after',await pg.evaluate(()=>__crm.UI.faltaRef),await pg.evaluate(()=>document.querySelector('.head p').textContent));
await pg.click('[data-act=falta-next]');log('next',await pg.evaluate(()=>document.querySelector('.head p').textContent));
await pg.click('[data-act=falta-next]');log('next2',await pg.evaluate(()=>document.querySelector('.head p').textContent));
for(let i=0;i<14;i++)await pg.click('[data-act=falta-prev]');log('prev14',await pg.evaluate(()=>document.querySelector('.head p').textContent));
// filter
await pg.evaluate(()=>{__crm.UI.faltaRef=null});
await pg.select('#faAluno',sid);log('filter',await pg.evaluate(()=>[document.querySelector('.head p').textContent,[...document.querySelectorAll('#tbFaltas tbody tr')].map(r=>r.innerText.replace(/\s+/g,' '))]));
// ficha
await pg.evaluate(()=>location.hash='#alunos');await new Promise(r=>setTimeout(r,200));
await pg.evaluate((s)=>document.querySelector(`[data-act=aluno-view][data-id="${s}"]`).click(),sid);await new Promise(r=>setTimeout(r,150));
log('ficha',await pg.evaluate(()=>{const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.startsWith('Faltas'));return h.textContent+' | '+h.nextElementSibling.innerText.replace(/\n/g,' ; ')}));
await pg.click('[data-act=close]');
// dashboard
await pg.evaluate(()=>location.hash='#dashboard');await new Promise(r=>setTimeout(r,200));
log('dash',await pg.evaluate(()=>{const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('Faltas recentes'));return h.parentElement.innerText.replace(/\n/g,' ; ')}));
// remove
await pg.evaluate(()=>location.hash='#faltas');await new Promise(r=>setTimeout(r,200));
await pg.evaluate(()=>{__crm.UI.faltaAluno='';__crm.render()});
const n0=(await att()).length;await pg.click('[data-act=falta-del]');log('del',n0,'->',(await att()).length);
await pg.reload();log('after reload',(await att()).length);
log('ERRS',errs);
await b.close();})();
