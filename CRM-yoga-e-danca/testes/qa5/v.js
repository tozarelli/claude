const puppeteer=require('/tmp/qa5/node_modules/puppeteer-core');const fs=require('fs');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1280,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/qa5/index.html#config');await sl(400);
const exp=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__crm.S)));
async function imp(c,nm){fs.writeFileSync('/tmp/qa5-dl/'+nm,c);await p.evaluate(()=>{document.querySelector('#toast').textContent='';const i=document.querySelector('#impFile');i.value=''});const h=await p.$('#impFile');await h.uploadFile('/tmp/qa5-dl/'+nm);await sl(500);
 return p.evaluate(()=>[document.querySelector('#toast').textContent,window.__crm.S.students.length,Array.isArray(window.__crm.S.classes)])}
for(const [c,nm] of [['nao json','a.json'],['{"a":1}','b.json'],['[]','c.json'],['null','d.json'],['{"students":{},"payments":{},"classes":{}}','e.json'],['{"students":[],"payments":[],"classes":"x"}','f.json'],[JSON.stringify(exp),'ok.json'],[JSON.stringify({students:[],payments:[],classes:[]}),'min.json']]){
 console.log(nm,await imp(c,nm));
 if(nm==='e.json'||nm==='f.json'){for(const h of ['#dashboard','#alunos','#agenda','#pagamentos','#faltas','#professores','#prestadores']){const n=errs.length;await p.evaluate(h=>location.hash=h,h);await sl(200);if(errs.length>n)console.log('  erro em',h,errs[errs.length-1])}
  await p.evaluate(()=>location.hash='#config');await sl(200);
  // restaurar
  await p.evaluate(e=>{window.__crm.S;},0);}
}
console.log('errs',errs.slice(0,5));
// localStorage corrompido
await p.evaluate(()=>localStorage.setItem('paz_yoga_dance_crm_v1','{corrompido'));await p.reload();await sl(400);
console.log('ls corrompido ->',await p.evaluate(()=>document.body.innerText.slice(0,80).replace(/\n/g,' ')),errs.length);
await b.close()})();
