const p=require('/tmp/qa2/node_modules/puppeteer-core');
(async()=>{
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await b.newPage();const errs=[];
pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PE '+e.message));
await pg.goto('file:///tmp/qa2/index.html#agenda');await new Promise(r=>setTimeout(r,500));
const R=async(f,...a)=>pg.evaluate(f,...a);
const log=(n,v)=>console.log(n,JSON.stringify(v));
const click=async(sel)=>{await pg.evaluate(s=>document.querySelector(s).click(),sel);await new Promise(r=>setTimeout(r,80))};
log('classes',await R(()=>__crm.S.classes.map(c=>[c.nome,c.dia,c.inicio,c.fim,c.vagas,c.alunos.length])));
log('weekhdr',await R(()=>document.querySelector('.head p').textContent));
await click('[data-act=wk-next]');log('next',await R(()=>document.querySelector('.head p').textContent));
await click('[data-act=wk-prev]');await click('[data-act=wk-prev]');log('prev',await R(()=>document.querySelector('.head p').textContent));
await click('[data-act=wk-today]');log('today',await R(()=>document.querySelector('.head p').textContent+' '+!!document.querySelector('.day.today')));
// create turma invalid
const fill=async(o)=>pg.evaluate(o=>{for(const k in o){const e=document.querySelector('#f_'+k);e.value=o[k];}},o);
await click('[data-act=turma-new]');
await fill({nome:'Teste',inicio:'10:00',fim:'09:00'});await click('#mform button[type=submit]');
log('invalid end',await R(()=>[document.querySelector('.toast,#toast')?.textContent,!!document.querySelector('#mform'),__crm.S.classes.length]));
await fill({nome:'Teste',inicio:'10:00',fim:'10:00'});await click('#mform button[type=submit]');
log('equal end',await R(()=>[!!document.querySelector('#mform'),__crm.S.classes.length]));
await fill({nome:'',inicio:'10:00',fim:'11:00'});await click('#mform button[type=submit]');
log('no name',await R(()=>[!!document.querySelector('#mform'),__crm.S.classes.length]));
await fill({nome:'Teste',dia:'0',inicio:'10:00',fim:'11:00',vagas:'2',sala:'Z'});await click('#mform button[type=submit]');
log('created sunday',await R(()=>[!!document.querySelector('#mform'),__crm.S.classes.length,document.querySelector('#wk').textContent.includes('Teste')]));
await click('[data-act=turma-edit][data-id="'+await R(()=>__crm.S.classes.at(-1).id)+'"]');
await fill({dia:'3'});await click('#mform button[type=submit]');
const tid=await R(()=>__crm.S.classes.at(-1).id);
log('edited',await R(()=>[__crm.S.classes.at(-1).dia,document.querySelector('#wk').textContent.includes('Teste')]));
// open aula wed this week
const date=await R(()=>document.querySelector('.cls[data-id="'+__crm.S.classes.at(-1).id+'"]').dataset.date);
await click(`.cls[data-id="${tid}"]`);log('modal',await R(()=>!!document.querySelector('#tbChamada')));
// enroll 3 students w/ vagas 2
for(let i=0;i<3;i++){await pg.evaluate(()=>{const s=document.querySelector('#addAl');s.selectedIndex=1});await click('[data-act=roster-add]');}
log('roster',await R(id=>__crm.S.classes.find(c=>c.id===id).alunos.length,tid));
// remove
await click('[data-act=roster-del]');log('after del',await R(id=>__crm.S.classes.find(c=>c.id===id).alunos.length,tid));
// vagas reduce below
// attendance
await click('[data-act=att][data-st=falta]');log('att',await R(()=>__crm.S.attendance.length));
// substitution
const opts=await R(()=>[...document.querySelectorAll('#subSel option')].map(o=>o.textContent));log('subopts',opts);
await pg.evaluate(()=>{const s=document.querySelector('#subSel');s.selectedIndex=s.options.length-1;document.querySelector('#subMot').value='Gripe'});
await click('[data-act=sub-save]');
log('sub',await R(()=>[__crm.S.subs.length,document.querySelector('#wk').textContent.match(/Subst\.: [^\n]*?(?=Sala|\d{2}:)/g)]));
await click('[data-act=close]');
log('grid sub count this week',await R(()=>document.querySelectorAll('#wk .sub').length));
await click('[data-act=wk-next]');log('next week sub',await R(()=>document.querySelectorAll('#wk .sub').length));
await click('[data-act=wk-prev]');
location_hash=await R(()=>{location.hash='#faltas'});await new Promise(r=>setTimeout(r,200));
log('faltas subs',await R(()=>[...document.querySelectorAll('#tbSubs tbody tr')].map(r=>r.textContent.trim().slice(0,100))));
log('faltas att',await R(()=>document.querySelectorAll('#tbFaltas tbody tr').length));
// persistence
await pg.reload();await new Promise(r=>setTimeout(r,300));
log('persist',await R(()=>[__crm.S.subs.length,__crm.S.classes.length]));
// delete turma
await R(()=>{location.hash='#agenda'});await new Promise(r=>setTimeout(r,200));
await click(`[data-act=turma-del][data-id="${tid}"]`);await click('#cfOk');
log('deleted',await R(id=>[__crm.S.classes.length,__crm.S.subs.length,__crm.S.attendance.filter(a=>a.classId===id).length],tid));
// delete class with students: any dangling? 
// edit titular=substitute scenario & delete teacher w/ sub
log('errs',errs);
await b.close();})();
