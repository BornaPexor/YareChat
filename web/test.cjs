const http=require('node:http'), fs=require('node:fs'), assert=require('node:assert/strict');
const db=new (require('node:sqlite').DatabaseSync)(':memory:');
const env={DB:{prepare(sql){const stmt=db.prepare(sql);return {run:()=>stmt.run(),bind:(...args)=>({run:()=>({meta:stmt.run(...args)})})}}}};
const site='https://yarechat.borna-rahmani.workers.dev',api='https://yarechat-entry.borna-rahmani.workers.dev/entry';
async function post(data){return (await import('./api/worker.mjs')).default.fetch(new Request(api,{method:'POST',headers:{Origin:site,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(data)}),env)}
const root=__dirname+'/public';
const server=http.createServer((q,r)=>{const f=q.url==='/'?'/index.html':q.url;if(!/^\/[\w.-]+$/.test(f)||!fs.existsSync(root+f))return r.writeHead(404).end();r.setHeader('content-type',({html:'text/html',css:'text/css',json:'application/json',js:'application/javascript',webmanifest:'application/manifest+json',png:'image/png'})[f.split('.').pop()]);r.end(fs.readFileSync(root+f))}).listen(0,'127.0.0.1',async()=>{
let b;try{
const groups=JSON.parse(fs.readFileSync(root+'/units.json'));assert.equal(Object.keys(groups).length,31);
for(const [province,list] of Object.entries(groups))for(const label of list) {
 const campus=label+' — '+province;
 if(!/^[\p{L}\p{M}\p{N}‌ ()،.،–—-]{3,160}$/u.test(campus))throw Error(campus)
}
assert.equal((await post({name:'تست سایت',campus:'واحد پردیس'})).status,422);
b=await require('playwright').chromium.launch({channel:'chrome',headless:true});let c=await b.newContext({viewport:{width:360,height:740},colorScheme:'light',permissions:['clipboard-read','clipboard-write']}),p=await c.newPage();p.on('pageerror',console.error);p.setDefaultTimeout(5000);
await p.route(api,async route=>{const res=await post(route.request().postDataJSON());await route.fulfill({status:res.status,headers:{'Access-Control-Allow-Origin':'*'}})});
await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForSelector('#ready:not(:empty)');console.log(await p.innerText('#ready'));await p.fill('#full','تست سامانه');await p.click('#choose');await p.fill('#search','پرديس');await p.locator('#options button').first().click();await p.screenshot({path:'test-join.png',fullPage:true});await p.click('#submit');await p.waitForSelector('#msg');const rows=db.prepare('select * from logins').all();console.log(rows);assert.equal(rows.length,1);assert.equal(rows[0].campus,'واحد پردیس — تهران');await p.click('#mode');await p.fill('#msg','ی ک ی');await p.click('#copy');assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'ي ک ي');await c.setOffline(true);await p.reload();assert(await p.evaluate(()=>document.documentElement.classList.contains('dark')&&document.body.scrollWidth<=360));await p.click('#offline');await p.waitForSelector('#msg');assert.equal(db.prepare('select count(*) n from logins').get().n,1);console.log('PASS');
}finally{await b?.close();server.close()}});
