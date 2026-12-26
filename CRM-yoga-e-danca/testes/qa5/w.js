const puppeteer=require('/tmp/qa5/node_modules/puppeteer-core');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/qa5/index.html#config');await sl(400);
await p.evaluate(()=>{localStorage.setItem('paz_yoga_dance_crm_v1',JSON.stringify({v:1,students:{},payments:{},classes:{}}))});
await p.reload();await sl(500);
console.log('após reload com import corrompido:',errs.length,errs[0],await p.evaluate(()=>document.querySelector('#view').innerText.slice(0,60)));
await p.evaluate(()=>{localStorage.clear()});
// responsivo
const p2=await b.newPage();await p2.setViewport({width:390,height:800,isMobile:true,deviceScaleFactor:1});
await p2.goto('file:///tmp/qa5/index.html#dashboard');await sl(500);
for(const h of ['dashboard','alunos','agenda','pagamentos','faltas','professores','prestadores','config']){
 await p2.evaluate(h=>location.hash='#'+h,h);await sl(300);
 const m=await p2.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,bw:document.body.scrollWidth,over:[...document.querySelectorAll('#view *')].filter(e=>e.getBoundingClientRect().right>window.innerWidth+1&&!e.closest('.tw')).slice(0,3).map(e=>e.tagName+'.'+e.className)}));
 console.log(h,JSON.stringify(m));await p2.screenshot({path:`/tmp/qa5-scripts/m-${h}.png`});
}
await p2.evaluate(()=>location.hash='#dashboard');await sl(300);
const btn=await p2.evaluate(()=>[...document.querySelectorAll('button,.burger,[data-act]')].filter(e=>/menu|burger|hamb/i.test(e.className+e.id+(e.getAttribute('data-act')||'')+(e.getAttribute('aria-label')||''))).map(e=>e.outerHTML.slice(0,120)));console.log(btn);
await b.close()})();
