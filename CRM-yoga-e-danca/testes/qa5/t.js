const puppeteer=require('/tmp/qa5/node_modules/puppeteer-core');
const R=[];const ok=(n,c,x='')=>{R.push((c?'PASS ':'FAIL ')+n+(x?' | '+x:''));};
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1280,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file:///tmp/qa5/index.html#dashboard');await new Promise(r=>setTimeout(r,500));
const brlN=s=>Number(s.replace(/[^\d,]/g,'').replace(',','.'));
async function kp(){return p.evaluate(()=>({h:kHoje.textContent,s:kSem.textContent,m:kMes.textContent,a:kAtraso.textContent,e:kEmdia.textContent,pe:kPend.textContent,sub:[...document.querySelectorAll('.kpi .s')].map(x=>x.textContent)}))}
// independent calc
async function check(label,today){
  await p.evaluate(d=>window.__crm.setToday(d),today);
  const exp=await p.evaluate(()=>{const S=window.__crm.S;const t=document.querySelector('.head p').textContent;return {pay:S.payments.map(x=>({v:+x.valor,p:x.pagoEm,venc:x.venc,sid:x.studentId,ref:x.ref}))}});
  const calc=await p.evaluate((today)=>{
    const S=window.__crm.S;const [y,m,d]=today.split('-').map(Number);const dt=new Date(y,m-1,d);
    const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    const dow=(dt.getDay()+6)%7;const ws=new Date(y,m-1,d-dow),we=new Date(y,m-1,d-dow+6);
    const sum=fn=>S.payments.filter(p=>p.pagoEm&&fn(p.pagoEm)).reduce((a,p)=>a+Number(p.valor),0);
    const ref=today.slice(0,7);
    const ativos=S.students.filter(s=>s.status==='ativo');
    let late=0,lateSt=0,ok=0;
    ativos.forEach(s=>{const l=S.payments.filter(p=>p.studentId===s.id&&!p.pagoEm&&p.venc<today);if(l.length){lateSt++;late+=l.reduce((a,p)=>a+Number(p.valor),0)}else ok++});
    return {h:sum(x=>x===today),s:sum(x=>x>=f(ws)&&x<=f(we)),m:sum(x=>x.slice(0,7)===ref),late,lateSt,ok,ws:f(ws),we:f(we)};
  },today);
  const k=await kp();
  const c=(n,a,b)=>ok(`${label} ${n}`,Math.abs(a-b)<0.005,`tela=${a} calc=${b}`);
  c('hoje',brlN(k.h),calc.h);c('semana',brlN(k.s),calc.s);c('mes',brlN(k.m),calc.m);c('atraso',brlN(k.a),calc.late);
  ok(label+' contagem pend',+k.pe===calc.lateSt,`${k.pe} vs ${calc.lateSt}`);ok(label+' contagem emdia',+k.e===calc.ok,`${k.e} vs ${calc.ok}`);
  return {k,calc};
}
const today0=await p.evaluate(()=>{const S=window.__crm.S;return S.payments.filter(x=>x.pagoEm).map(x=>x.pagoEm).sort().pop()});
const t=await p.evaluate(()=>document.querySelector('.head p').textContent);
console.log('head',t,'lastPago',today0, 'demo banner',await p.evaluate(()=>!!document.querySelector('.demo')));
const real=await p.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
await check('real',real);
// inject edge payments
const edge=[ ['2026-12-27','dom'],['2026-12-28','seg'],['2026-12-31','fimmes'],['2027-01-01','ano'],['2026-12-20','dom20'],['2026-12-21','seg21'],['2026-11-30','nov30']];
await p.evaluate(e=>{const S=window.__crm.S;const sid=S.students[0].id;e.forEach(([d,n],i)=>S.payments.push({id:'edge'+i,studentId:sid,ref:d.slice(0,7),tipo:'avulso',valor:1000*(i+1),venc:d,pagoEm:d,metodo:'pix',desc:n}));window.__crm.save()},edge);
for(const d of ['2026-12-27','2026-12-28','2026-12-31','2027-01-01','2026-12-20','2026-12-21','2027-01-03','2027-01-04','2026-11-30','2026-02-28','2028-02-29'])await check('edge '+d,d);
// chart check
async function chart(mode,today){
  await p.evaluate(d=>window.__crm.setToday(d),today);
  await p.evaluate(m=>[...document.querySelectorAll('#revSeg button')].find(b=>b.dataset.mode===m).click(),mode);
  await new Promise(r=>setTimeout(r,100));
  return p.evaluate(()=>({tot:document.querySelector('#revChart div').textContent,bars:[...document.querySelectorAll('#revChart rect title')].map(t=>t.textContent),act:document.querySelector('#revSeg .on').textContent}));
}
for(const d of ['2026-12-28','2027-01-03']){
 for(const m of ['dia','semana','mes']){
  const r=await chart(m,d);
  const exp=await p.evaluate(({m,today})=>{const S=window.__crm.S;const out=[];
   const pd=s=>{const [y,mo,dd]=s.split('-').map(Number);return new Date(y,mo-1,dd)};const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
   const sum=(a,b)=>S.payments.filter(p=>p.pagoEm&&p.pagoEm>=a&&p.pagoEm<=b).reduce((s,p)=>s+Number(p.valor),0);
   const T=pd(today);
   if(m==='dia')for(let i=13;i>=0;i--){const x=new Date(T.getFullYear(),T.getMonth(),T.getDate()-i);out.push(sum(f(x),f(x)))}
   if(m==='semana'){const w=(T.getDay()+6)%7;for(let i=7;i>=0;i--){const a=new Date(T.getFullYear(),T.getMonth(),T.getDate()-w-7*i);const b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);out.push(sum(f(a),f(b)))}}
   if(m==='mes')for(let i=5;i>=0;i--){const x=new Date(T.getFullYear(),T.getMonth()-i,1);const ref=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');out.push(S.payments.filter(p=>p.pagoEm&&p.pagoEm.slice(0,7)===ref).reduce((s,p)=>s+Number(p.valor),0))}
   return out},{m,today:d});
  const got=r.bars.map(t=>brlN(t.split(': ')[1]));
  ok(`chart ${m} @${d}`,JSON.stringify(got)===JSON.stringify(exp)&&r.bars.length===exp.length,`got=${got} exp=${exp} labels=${r.bars.map(x=>x.split(':')[0])} act=${r.act}`);
  const tot=brlN(r.tot.split('no')[0]);ok(`chart total ${m}`,Math.abs(tot-exp.reduce((a,b)=>a+b,0))<.01,r.tot);
 }}
console.log(R.join('\n'));console.log('ERRS',errs);
await b.close();})();
