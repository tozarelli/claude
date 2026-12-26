const puppeteer=require('/tmp/qa5/node_modules/puppeteer-core');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:390,height:800,isMobile:true});
await p.goto('file:///tmp/qa5/index.html#dashboard');await sl(500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>391).map(e=>e.tagName+'.'+e.className+' r='+Math.round(e.getBoundingClientRect().right)+' w='+Math.round(e.getBoundingClientRect().width)).slice(0,12)));
// menu
await p.click('#menuBtn');await sl(300);await p.screenshot({path:'/tmp/qa5-scripts/m-menu.png'});
console.log(await p.evaluate(()=>{const s=document.querySelector('.side,aside,nav');const r=s.getBoundingClientRect();return [s.className,r.left,r.width,getComputedStyle(s).transform]}));
await p.evaluate(()=>[...document.querySelectorAll('nav a,aside a,.side a')].find(a=>a.getAttribute('href')==='#agenda').click());await sl(300);
console.log('após clicar link',location=await p.evaluate(()=>[location.hash,document.querySelector('aside,.side,nav').getBoundingClientRect().left]));
await b.close()})();
