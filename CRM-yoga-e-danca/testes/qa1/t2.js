const puppeteer=require('/tmp/qa1/node_modules/puppeteer-core');
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
const url='file:///tmp/qa1/index.html';
await p.goto(url+'#alunos');await p.evaluate(()=>localStorage.clear());await p.reload();
const R=(f,...a)=>p.evaluate(f,...a);const log=(k,v)=>console.log(k,JSON.stringify(v));
const fill=async(o)=>{for(const[k,v]of Object.entries(o))await R((k,v)=>{document.querySelector('#f_'+k).value=v},k,v)};
// turma lotada via form
const cid=await R(()=>{const c=__crm.S.classes[1];while(c.alunos.length<c.vagas)c.alunos.push('x'+c.alunos.length);__crm.save();return c.id});
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'Lotada',valor:'100'});
await R(c=>document.querySelector(`#f_turmas input[value="${c}"]`).click(),cid);
await R(()=>document.querySelector('#mform').requestSubmit());
log('lotada',await R(c=>{const k=__crm.S.classes.find(x=>x.id===c);return[k.alunos.length,k.vagas]},cid));
// inativar aluno com atraso
const sid=await R(()=>{const s=__crm.S.students.find(s=>__crm.studentSituation(s.id).state==='pendencia'&&s.status==='ativo');return s.id});
await R(id=>document.querySelector(`[data-act=aluno-edit][data-id="${id}"]`).click(),sid);
await fill({status:'inativo'});await R(()=>document.querySelector('#mform').requestSubmit());
await R(()=>{const s=document.querySelector('#alFiltro');s.value='pendencia';s.dispatchEvent(new Event('change',{bubbles:true}))});
log('pendencia inclui inativo',await R(id=>[...document.querySelectorAll('#tbAlunos tbody tr')].filter(r=>r.dataset.id===id).map(r=>r.children[5].textContent.trim()),sid));
log('ficha inativo c/ atraso',await R(id=>{document.querySelector(`[data-act=aluno-view][data-id="${id}"]`)?.click();return document.querySelector('#modal h2').textContent},sid));
// inativo reativado gera mensalidade
await R(()=>document.querySelector('#modal [data-act=close]').click());
// editar: alterar dia de vencimento / valor nao reflete
await R(()=>{const s=document.querySelector('#alFiltro');s.value='todos';s.dispatchEvent(new Event('change',{bubbles:true}))});
// busca com regex chars e html
await p.type('#gsearch','(11) 9');await new Promise(r=>setTimeout(r,100));log('busca "(11) 9"',await R(()=>document.querySelectorAll('#tbAlunos tbody tr').length));
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
await p.type('#gsearch','<img');await new Promise(r=>setTimeout(r,100));log('busca "<img"',await R(()=>document.querySelector('#tbAlunos tbody').textContent.trim()));
// email invalido, nome muito longo
await R(()=>{const g=document.querySelector('#gsearch');g.value='';g.dispatchEvent(new Event('input'))});
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'N'.repeat(300),valor:'1e2',diaVenc:'0'});await R(()=>document.querySelector('#mform').requestSubmit());
log('dia 0 / valor 1e2',await R(()=>{const s=__crm.S.students.find(s=>s.nome.startsWith('NNNN'));return s&&[s.diaVenc,s.valor]}));
// duplicado
await R(()=>document.querySelector('[data-act=aluno-new]').click());
await fill({nome:'Carla Mendes',valor:'100'});await R(()=>document.querySelector('#mform').requestSubmit());
log('duplicado aceito',await R(()=>__crm.S.students.filter(s=>s.nome==='Carla Mendes').length));
// Prof: valor vazio, valor negativo; deletar substituto referenciado em turma?
await p.goto(url+'#professores');
await R(()=>document.querySelector('[data-act=prof-new]').click());
await fill({nome:'Zed',valorAula:'-3'});await R(()=>document.querySelector('#mform').requestSubmit());
log('prof neg',await R(()=>document.querySelector('#toast').textContent));
await fill({valorAula:''});await R(()=>document.querySelector('#mform').requestSubmit());
log('prof valor vazio',await R(()=>{const t=__crm.S.teachers.find(t=>t.nome==='Zed');return t&&t.valorAula}));
log('tabela brl vazio',await R(()=>[...document.querySelectorAll('#tbProf tbody tr')].find(r=>r.textContent.includes('Zed')).children[4].textContent));
// Substituto designado em aula e excluido -> sub removed; substituto sendo titular? turma com sub tipo substituto
log('prof tipo substituto como titular da turma?',await R(()=>__crm.S.classes.some(c=>__crm.S.teachers.find(t=>t.id===c.profId)?.tipo==='substituto')));
log('erros',errs);
await b.close();})();
