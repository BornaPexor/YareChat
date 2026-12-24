'use strict';
const byId=id=>document.getElementById(id);
const form=byId('signup'), full=byId('full'), choose=byId('choose'), picker=byId('picker'), search=byId('search'), options=byId('options'), custom=byId('custom'), submit=byId('submit'), errorBox=byId('error'), offline=byId('offline');
let selected='',units=[];
const norm=v=>v.replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[آأإ]/g,'ا').replace(/[\s‌ـ-]/gu,'');
function toggle(open){
 picker.hidden=!open;
 choose.setAttribute('aria-expanded',String(open));
 if(open){search.value='';showUnits();search.focus()}else choose.focus();
}
function selectCampus(label){
 selected=label;
 choose.querySelector('span').textContent=label||'واحد دیگر';
 custom.hidden=!!label;
 custom.value='';
 errorBox.textContent='';
 toggle(false);
 if(!label)custom.focus();
}
function showUnits(){
 const q=norm(search.value);
 const results=units.filter(u=>u.key.includes(q));
 if(q)results.sort((a,b)=>a.label.length-b.label.length);
 const frag=document.createDocumentFragment();
 for(const u of results){
   const b=document.createElement('button'), state=document.createElement('small');
   b.type='button';b.textContent=u.label;state.textContent=u.province;b.append(state);
   b.onclick=()=>selectCampus(u.label+' — '+u.province);
   frag.append(b);
 }
 options.replaceChildren(frag);
 if(!results.length)options.textContent='واحدی پیدا نشد. نام دیگری را جست‌وجو کنید.';
 options.scrollTop=0;
}
search.oninput=showUnits;
picker.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();toggle(false)}
 if(e.target===search&&['Enter','ArrowDown'].includes(e.key)){e.preventDefault();options.firstElementChild?.focus()}
};
choose.onclick=()=>toggle(picker.hidden);
byId('other').onclick=()=>selectCampus('');
fetch('/units.json').then(r=>r.json()).then(data=>{
 for(const [province,list] of Object.entries(data))for(const label of list)units.push({label,province,key:norm(label+' '+province)});
 choose.disabled=submit.disabled=false;
}).catch(()=>{errorBox.textContent='فهرست بارگیری نشد. نام واحد و استان را بنویسید.';custom.hidden=false;submit.disabled=false});
function openTool(){
 byId('entry').hidden=true;byId('tool').hidden=false;
 form.reset();selected='';custom.hidden=!choose.disabled;
 choose.querySelector('span').textContent='انتخاب واحد دانشگاهی';
 picker.hidden=true;choose.setAttribute('aria-expanded','false');
 errorBox.textContent='';byId('msg').focus();
}
function offlineState(){
 let prior=false;try{prior=localStorage.getItem('joined')==='1'}catch{}
 offline.hidden=navigator.onLine||!prior;
}
offline.onclick=()=>{if(!navigator.onLine)openTool()};
window.addEventListener('offline',offlineState);
window.addEventListener('online',offlineState);
offlineState();
byId('leave').onclick=()=>{
 byId('clear').click();byId('entry').hidden=false;byId('tool').hidden=true;
 try{localStorage.removeItem('joined')}catch{}
 offlineState();full.focus();
};
form.onsubmit=async e=>{
 e.preventDefault();
 if(submit.disabled)return;
 const name=full.value.trim().replace(/\s+/g,' '),campus=selected||custom.value.trim();
 if(!/^[\p{L}][\p{L}\p{M}‌ .’'-]* [\p{L}][\p{L}\p{M}‌ .’'-]*$/u.test(name)){errorBox.textContent='نام و نام خانوادگی را با فاصله بنویسید.';full.focus();return}
 if(!/^[\p{L}\p{M}\p{N}‌ ()،.،–—-]{3,160}$/u.test(campus)){errorBox.textContent='واحد دانشگاهی را انتخاب کنید یا نام آن را بنویسید.';if(custom.hidden)toggle(true);else custom.focus();return}
 submit.disabled=true;submit.textContent='در حال ثبت ورود…';errorBox.textContent='';
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{
  const res=await fetch('https://yarechat-entry.borna-rahmani.workers.dev/entry',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({name,campus,notice:true})});
  if(res.status===429){errorBox.textContent='تعداد درخواست‌ها زیاد است. یک دقیقه دیگر تلاش کنید.';return}
  if(res.status!==201)throw Error();
  try{localStorage.setItem('joined','1')}catch{}
  openTool();
 }catch{errorBox.textContent='ورود ثبت نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.';offlineState()}
 finally{clearTimeout(timer);submit.disabled=false;submit.textContent='ورود به یارِ چت ←'}
};
