const puppeteer=require('/tmp/qa1/node_modules/puppeteer-core');
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();const errs=[],dialogs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()});
const url='file:///tmp/qa1/index.html';
await p.goto(url+'#alunos');await p.evaluate(()=>localStorage.clear());await p.reload();
const R=async(f,...a)=>p.evaluate(f,...a);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rows=()=>R(()=>[...document.querySelectorAll('#tbAlunos tbody tr')].length);
log('rows inicial',await rows());
log('hoje',await R(()=>({s:__crm.S.students.length,t:__crm.S.classes.length})));
// filtros
for(const f of ['todos','ativo','inativo','emdia','pendencia']){
 await R(f=>{const s=document.querySelector('#alFiltro');s.value=f;s.dispatchEvent(new Event('change',{bubbles:true}))},f);
 log('filtro '+f,await R(()=>[...document.querySelectorAll('#tbAlunos tbody tr')].map(r=>r.querySelector('b')?.textContent+'|'+r.children[5].textContent.trim()).length));
}
// pendencia list: includes inativos?
log('pend inativos',await R(()=>[...document.querySelectorAll('#tbAlunos tbody tr')].filter(r=>r.textContent.includes('Inativo')).length));
await R(()=>{const s=document.querySelector('#alFiltro');s.value='todos';s.dispatchEvent(new Event('change',{bubbles:true}))});
// novo aluno: validação
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await R(()=>document.querySelector('#mform').requestSubmit());
log('toast vazio',await R(()=>document.querySelector('#toast').textContent));
const fill=async(o)=>{for(const[k,v]of Object.entries(o))await R((k,v)=>{const e=document.querySelector('#f_'+k);e.value=v},k,v)};
await fill({nome:'   '});await R(()=>document.querySelector('#mform').requestSubmit());
log('toast nome espaços',await R(()=>document.querySelector('#toast').textContent));
await fill({nome:'<img src=x onerror=alert(1)> & "Zé" \'O\'',valor:'-5'});await R(()=>document.querySelector('#mform').requestSubmit());
log('toast valor neg',await R(()=>document.querySelector('#toast').textContent));
await fill({valor:'200',diaVenc:'45',email:'nao-e-email',tel:'(11) 91234-5678'});
// matricular em 1 turma
await R(()=>document.querySelector('#f_turmas input').click());
await R(()=>document.querySelector('#mform').requestSubmit());
log('apos salvar',await R(()=>{const s=__crm.S.students.find(s=>s.nome.includes('onerror'));return{s,pays:__crm.S.payments.filter(p=>p.studentId===s.id),turmas:__crm.S.classes.filter(c=>c.alunos.includes(s.id)).length}}));
log('xss img no DOM',await R(()=>document.querySelectorAll('#view img').length));
log('dialogs',dialogs);
// ficha
const sid=await R(()=>__crm.S.students.find(s=>s.nome.includes('onerror')).id);
await R(id=>document.querySelector(`[data-act=aluno-view][data-id="${id}"]`).click(),sid);
log('ficha',await R(()=>({h:document.querySelector('#modal h2').textContent,img:document.querySelectorAll('#modal img').length,turmas:document.querySelector('#modal .badge.b-pri')?.textContent})));
await R(()=>document.querySelector('[data-act=close]').click());
// persistência
await p.reload();
log('persist',await R(()=>__crm.S.students.some(s=>s.nome.includes('onerror'))));
// busca global
await p.type('#gsearch','zé');await sleep(100);
log('busca ze',await rows());
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
await p.type('#gsearch','91234');await sleep(100);log('busca tel',await rows());
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
await p.type('#gsearch','patricia');await sleep(100);log('busca sem acento',await rows());
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
// busca de outra rota
await p.goto(url+'#dashboard');await p.type('#gsearch','mar');await sleep(150);log('hash apos busca em dashboard',await R(()=>location.hash));
log('busca em prof',await R(()=>{location.hash='#professores';return 1}));await sleep(100);
log('prof rows busca "mar"',await R(()=>[...document.querySelectorAll('#tbProf tbody tr')].length));
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
// editar
await p.goto(url+'#alunos');
await R(id=>document.querySelector(`[data-act=aluno-edit][data-id="${id}"]`).click(),sid);
log('edit form turmas checked',await R(()=>[...document.querySelectorAll('#f_turmas input:checked')].length));
await fill({nome:'Aluno Editado',valor:'300',status:'inativo'});await R(()=>document.querySelector('#mform').requestSubmit());
log('apos edit',await R(id=>{const s=__crm.S.students.find(s=>s.id===id);return{n:s.nome,v:s.valor,st:s.status,pays:__crm.S.payments.filter(p=>p.studentId===id).map(p=>p.valor)}},sid));
// vagas: lotar turma via form
const lot=await R(()=>{const c=__crm.S.classes[0];while(c.alunos.length<c.vagas)c.alunos.push('x'+c.alunos.length);__crm.save();return [c.alunos.length,c.vagas]});log('lotou',lot);
await R(id=>document.querySelector(`[data-act=aluno-edit][data-id="${id}"]`).click(),sid);
await R(()=>{[...document.querySelectorAll('#f_turmas input')][0].click()});
await R(()=>document.querySelector('#mform').requestSubmit());
log('matriculou em turma lotada',await R(()=>{const c=__crm.S.classes[0];return [c.alunos.length,c.vagas]}));
// exclusão: cancelar e confirmar
await R(id=>document.querySelector(`[data-act=aluno-del][data-id="${id}"]`).click(),sid);
await R(()=>document.querySelector('#modal [data-act=close]').click());
log('apos cancelar',await R(id=>__crm.S.students.some(s=>s.id===id),sid));
await R(id=>document.querySelector(`[data-act=aluno-del][data-id="${id}"]`).click(),sid);
await R(()=>document.querySelector('#cfOk').click());
log('apos excluir',await R(id=>({s:__crm.S.students.some(s=>s.id===id),p:__crm.S.payments.some(p=>p.studentId===id),c:__crm.S.classes.some(c=>c.alunos.includes(id))}),sid));
// aluno matricula futura / sem matricula / valor 0
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'Sem matricula',valor:'150',matricula:''});await R(()=>document.querySelector('#mform').requestSubmit());
log('sem matricula',await R(()=>{const s=__crm.S.students.find(s=>s.nome==='Sem matricula');return{s:!!s,pays:__crm.S.payments.filter(p=>p.studentId===s.id).length}}));
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'Futura',valor:'150',matricula:'2027-03-10'});await R(()=>document.querySelector('#mform').requestSubmit());
log('matricula futura pays',await R(()=>{const s=__crm.S.students.find(s=>s.nome==='Futura');return __crm.S.payments.filter(p=>p.studentId===s.id).length}));
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'Venc passado',valor:'150',diaVenc:'1',matricula:'2026-12-01'});await R(()=>document.querySelector('#mform').requestSubmit());
log('venc passado situação',await R(()=>{const s=__crm.S.students.find(s=>s.nome==='Venc passado');return __crm.studentSituation(s.id).state+' '+__crm.S.payments.filter(p=>p.studentId===s.id).map(p=>p.venc)}));
// === PROFESSORES ===
await p.goto(url+'#professores');
await R(()=>document.querySelector('[data-act=prof-new]').click());
await R(()=>document.querySelector('#mform').requestSubmit());log('prof vazio',await R(()=>document.querySelector('#toast').textContent));
await fill({nome:'<b>Prof</b><script>alert(2)</script>',tipo:'substituto',valorAula:'55.5',email:'p@x.com'});await R(()=>document.querySelector('#mform').requestSubmit());
log('prof criado',await R(()=>({n:__crm.S.teachers.length,b:document.querySelectorAll('#tbProf b b').length,dom:[...document.querySelectorAll('#tbProf tbody tr')].length})));
const tid=await R(()=>__crm.S.teachers.find(t=>t.nome.includes('script')).id);
await R(id=>document.querySelector(`[data-act=prof-edit][data-id="${id}"]`).click(),tid);
log('edit prof tipo',await R(()=>document.querySelector('#f_tipo').value));
await fill({tipo:'titular',nome:'Prof Editado'});await R(()=>document.querySelector('#mform').requestSubmit());
log('prof editado',await R(id=>__crm.S.teachers.find(t=>t.id===id).tipo+__crm.S.teachers.find(t=>t.id===id).nome,tid));
// excluir titular de turma
const titular=await R(()=>__crm.S.classes[0].profId);
await R(id=>document.querySelector(`[data-act=prof-del][data-id="${id}"]`).click(),titular);
log('excluir titular',await R(id=>({still:__crm.S.teachers.some(t=>t.id===id),toast:document.querySelector('#toast').textContent,modal:document.querySelector('#mbg').classList.contains('on')}),titular));
// substituto com substituicoes
const bruno=await R(()=>__crm.S.teachers.find(t=>t.nome==='Bruno Costa').id);
await R(id=>document.querySelector(`[data-act=prof-del][data-id="${id}"]`).click(),bruno);
await R(()=>document.querySelector('#cfOk').click());
log('excluiu bruno (sub c/ substituição)',await R(id=>({t:__crm.S.teachers.some(t=>t.id===id),subs:__crm.S.subs.length}),bruno));
log('excluir Prof Editado',await R(id=>{document.querySelector(`[data-act=prof-del][data-id="${id}"]`).click();document.querySelector('#cfOk').click();return __crm.S.teachers.some(t=>t.id===id)},tid));
// excluir tudo de professores e abrir nova turma
log('erros console',errs);log('dialogs',dialogs);
await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
