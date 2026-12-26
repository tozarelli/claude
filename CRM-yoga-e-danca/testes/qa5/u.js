const puppeteer=require('/tmp/qa5/node_modules/puppeteer-core');
const fs=require('fs');
const R=[];const ok=(n,c,x='')=>{R.push((c?'PASS ':'FAIL ')+n+(x?' | '+x:''));};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1280,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
p.on('dialog',d=>d.accept());
await p.goto('file:///tmp/qa5/index.html#dashboard');await sl(400);
// aulas hoje
const aulas=await p.evaluate(()=>{const S=window.__crm.S;const dow=new Date().getDay();return {exp:S.classes.filter(c=>c.dia===dow).map(c=>c.nome),shown:[...document.querySelectorAll('[data-act="turma-open"]')].map(b=>b.closest('.row').querySelector('b').textContent)}});
ok('aulas hoje',JSON.stringify(aulas.exp.sort())===JSON.stringify(aulas.shown.sort()),JSON.stringify(aulas));
for(const dd of ['2026-12-23','2026-12-27']){await p.evaluate(d=>window.__crm.setToday(d),dd);
 const a=await p.evaluate(()=>({n:document.querySelectorAll('[data-act="turma-open"]').length,e:document.body.innerText.includes('Sem aulas hoje')}));console.log(dd,a)}
await p.evaluate(()=>window.__crm.setToday('2026-12-22'));
await sl(100);
if(await p.$('[data-act="turma-open"]')){await p.click('[data-act="turma-open"]');await sl(300);
 const m=await p.evaluate(()=>document.querySelector('#modal,.modal')?.innerText.slice(0,200));ok('chamada abre modal',!!m,m);await p.screenshot({path:'/tmp/qa5-scripts/chamada.png'});
 await p.evaluate(()=>document.querySelector('[data-act="close"]')?.click());}
await p.screenshot({path:'/tmp/qa5-scripts/dash.png'});
// donut
const d=await p.evaluate(()=>document.querySelector('svg text').textContent+' '+kEmdia.textContent+'/'+kPend.textContent);console.log('donut',d);
// prestadores
await p.evaluate(()=>location.hash='#prestadores');await sl(300);
const cost=()=>p.evaluate(()=>document.querySelector('.head p').textContent);
const sumS=()=>p.evaluate(()=>window.__crm.S.providers.reduce((a,x)=>a+Number(x.valor||0),0));
console.log(await cost(),await sumS());
async function newPrest(vals){await p.click('[data-act="prest-new"]');await sl(200);for(const [k,v] of Object.entries(vals)){await p.type('#f_'+k,String(v))}await p.click('#mform button[type=submit]');await sl(250)}
// vazio
await p.click('[data-act="prest-new"]');await sl(200);await p.click('#mform button[type=submit]');await sl(200);
ok('validação nome obrigatório',await p.evaluate(()=>!!document.querySelector('#mform')&&window.__crm.S.providers.length===2));
await p.evaluate(()=>document.querySelector('[data-act="close"]').click());await sl(200);
await newPrest({nome:'Jardim Verde <b>X</b>',servico:'Jardinagem',valor:'123.45',tel:'1199',email:'a@b.com',obs:'teste'});
let n=await p.evaluate(()=>window.__crm.S.providers.length);ok('criar prestador',n===3);
ok('html escapado',await p.evaluate(()=>!document.querySelector('#tbPrest b b')&&document.querySelector('#tbPrest').innerText.includes('<b>X</b>')));
ok('custo mensal soma',(await cost()).includes('1.273,45'),await cost());
// sem valor
await newPrest({nome:'Sem Valor',servico:'Teste'});
console.log('semvalor',await p.evaluate(()=>JSON.stringify(window.__crm.S.providers.find(x=>x.nome==='Sem Valor'))),await cost(),await p.evaluate(()=>[...document.querySelectorAll('#tbPrest tr')].find(r=>r.innerText.includes('Sem Valor')).innerText));
// editar
const id=await p.evaluate(()=>window.__crm.S.providers.find(x=>x.nome.startsWith('Jardim')).id);
await p.click(`[data-act="prest-edit"][data-id="${id}"]`);await sl(200);
ok('edit pré-preenche',await p.evaluate(()=>f_valor.value==='123.45'&&f_servico.value==='Jardinagem'));
await p.$eval('#f_valor',e=>e.value='');await p.type('#f_valor','200');await p.click('#mform button[type=submit]');await sl(250);
ok('editar valor',await p.evaluate(i=>window.__crm.S.providers.find(x=>x.id===i).valor,id)==200,String(await p.evaluate(i=>typeof window.__crm.S.providers.find(x=>x.id===i).valor,id)));
console.log(await cost(),await sumS());
// valor negativo
await p.click('[data-act="prest-new"]');await sl(200);await p.type('#f_nome','Neg');await p.type('#f_servico','x');await p.$eval('#f_valor',e=>e.value='-5');await p.click('#mform button[type=submit]');await sl(200);
ok('valor negativo rejeitado',await p.evaluate(()=>!window.__crm.S.providers.some(x=>x.nome==='Neg')));
await p.evaluate(()=>document.querySelector('[data-act="close"]').click());await sl(200);
// excluir
await p.click(`[data-act="prest-del"][data-id="${id}"]`);await sl(200);await p.click('#cfOk');await sl(250);
ok('excluir',await p.evaluate(i=>!window.__crm.S.providers.some(x=>x.id===i),id));console.log(await cost(),await sumS());
// busca global
await p.type('#gsearch','limpeza');await sl(200);ok('busca prestadores',await p.evaluate(()=>document.querySelectorAll('#tbPrest tbody tr').length===1));
await p.$eval('#gsearch',e=>e.value='');await p.evaluate(()=>{window.__crm.UI.q='';});
// persistência
await p.reload();await sl(400);await p.evaluate(()=>location.hash='#prestadores');await sl(200);
ok('persiste reload',await p.evaluate(()=>window.__crm.S.providers.some(x=>x.nome==='Sem Valor')));
// config
await p.evaluate(()=>location.hash='#config');await sl(300);
ok('sem banner demo em config',await p.evaluate(()=>!document.querySelector('.demo')));
// export
const cdp=await p.target().createCDPSession();await fs.promises.mkdir('/tmp/qa5-dl',{recursive:true});
await cdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/qa5-dl'});
await p.click('[data-act="export"]');await sl(800);
const files=fs.readdirSync('/tmp/qa5-dl');ok('export gera arquivo',files.length===1,files.join());
let exp=null;if(files[0]){exp=JSON.parse(fs.readFileSync('/tmp/qa5-dl/'+files[0]));ok('export json completo',exp.students.length===(await p.evaluate(()=>window.__crm.S.students.length))&&exp.payments.length>0)}
// import invalido
async function imp(content,name){fs.writeFileSync('/tmp/qa5-dl/'+name,content);const h=await p.$('#impFile');await h.uploadFile('/tmp/qa5-dl/'+name);await sl(500);return p.evaluate(()=>document.querySelector('.toast,#toast')?.innerText)}
const before=await p.evaluate(()=>JSON.stringify(window.__crm.S).length);
for(const [c,nm] of [['isto nao e json','bad1.json'],['{"a":1}','bad2.json'],['[]','bad3.json'],['null','bad4.json'],['{"students":[],"payments":[],"classes":"x"}','bad5.json'],['{"students":{},"payments":{},"classes":{}}','bad6.json']]){
  await p.evaluate(()=>{const i=document.querySelector('#impFile');i.value=''});
  const t=await imp(c,nm);const after=await p.evaluate(()=>JSON.stringify(window.__crm.S).length);
  console.log('import',nm,'toast=',t,'estado inalterado=',before===after);
  await p.evaluate(()=>{document.querySelectorAll('.toast').forEach(e=>e.remove())});
}
// import valido (backup antigo)
await p.evaluate(()=>{const i=document.querySelector('#impFile');i.value=''});
const t=await imp(JSON.stringify(exp),'ok.json');ok('import valido',t&&t.includes('importado'),t);
// import valido mas com demo=true ->banner? e estrutura minima
await p.evaluate(()=>{const i=document.querySelector('#impFile');i.value=''});
const t2=await imp(JSON.stringify({students:[],payments:[],classes:[]}),'min.json');console.log('min import',t2,await p.evaluate(()=>JSON.stringify(Object.keys(window.__crm.S))));
await p.evaluate(()=>location.hash='#dashboard');await sl(300);console.log('dash after min import ok',await p.evaluate(()=>document.querySelector('h1').textContent),errs);
// limpar tudo
await p.evaluate(()=>location.hash='#config');await sl(200);
await p.click('[data-act="clear-all"]');await sl(200);await p.click('#cfOk');await sl(300);
const st=await p.evaluate(()=>{const S=window.__crm.S;return [S.students.length,S.payments.length,S.demo,document.querySelector('.demo')?1:0]});console.log('clear-all',st);
await p.evaluate(()=>location.hash='#dashboard');await sl(300);
console.log('dash vazio',await p.evaluate(()=>[kHoje.textContent,kAtraso.textContent,document.querySelector('svg text').textContent,document.body.innerText.includes('NaN'),!!document.querySelector('.demo')]));
await p.screenshot({path:'/tmp/qa5-scripts/dash-vazio.png'});
await p.evaluate(()=>location.hash='#prestadores');await sl(200);console.log('prest vazio',await cost());
// load demo
await p.evaluate(()=>location.hash='#config');await sl(200);await p.click('[data-act="load-demo"]');await sl(200);await p.click('#cfOk');await sl(300);
await p.evaluate(()=>location.hash='#dashboard');await sl(300);console.log('demo recarregado banner',await p.evaluate(()=>[!!document.querySelector('.demo'),window.__crm.S.students.length]));
// clear-demo from banner
await p.click('[data-act="clear-demo"]');await sl(200);await p.click('#cfOk');await sl(300);console.log('clear-demo',await p.evaluate(()=>[!!document.querySelector('.demo'),window.__crm.S.students.length]));
await p.reload();await sl(400);console.log('após reload vazio mantém vazio',await p.evaluate(()=>[!!document.querySelector('.demo'),window.__crm.S.students.length]));
console.log(R.join('\n'));console.log('ERRS',errs);await b.close()})();
