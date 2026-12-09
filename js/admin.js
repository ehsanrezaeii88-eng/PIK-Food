/* پنل مدیریت — داشبورد حرفه‌ای */
(function(){
'use strict';
const root=document.getElementById('adminRoot');
const {icon}=ICONS;
const {toast,modal,confirmDlg,esc}=UI;

let route='dashboard';
let admin=null;
let dr='7';
let f={from:null,to:null,locs:new Set(),meal:''};
let fb={from:null,to:null,locs:new Set()};
let rp={from:null,to:null,loc:'all'};

const NAV=[
  {g:'مرور کلی'},
  {id:'dashboard',label:'داشبورد',ic:'gauge'},
  {id:'reports',label:'گزارش‌ها',ic:'chart'},
  {g:'عملیات روزانه'},
  {id:'orders',label:'سفارش‌ها',ic:'list',perm:'orders'},
  {id:'feedback',label:'وضعیت دریافت',ic:'message',perm:'feedback'},
  {id:'menu',label:'منوی هفته',ic:'calendar',perm:'menu'},
  {g:'سیستم'},
  {id:'admins',label:'مدیران و دسترسی‌ها',ic:'shield',perm:'admins'},
  {id:'activity',label:'گزارش فعالیت',ic:'activity',perm:'admins'},
];
const TITLES={
  dashboard:['داشبورد مدیریت','نمای کلی سفارش‌ها، منو و وضعیت تغذیه پرسنل'],
  orders:['سفارش‌های پرسنل','مشاهده، جستجو و حذف سفارش‌های ثبت‌شده'],
  feedback:['وضعیت دریافت غذا','بازخورد پرسنل درباره دریافت سفارش‌ها'],
  menu:['تنظیم منوی غذا','ثبت غذاهای ناهار و شام برای هر روز — بلافاصله برای همه پرسنل نمایش داده می‌شود'],
  reports:['گزارش‌های تحلیلی','تجمیع سفارش‌ها به تفکیک غذا، روز و لوکیشن'],
  admins:['مدیران و دسترسی‌ها','تعریف حساب مدیران و مشخص‌کردن سطح دسترسی هر نفر'],
  activity:['گزارش فعالیت','تمام اقدامات مدیران در سامانه ثبت می‌شود'],
};
const PERM_LB={menu:'منو',orders:'سفارش‌ها',feedback:'دریافت'};

const can=p=>admin.role==='super'||admin.perms.includes(p);
const locObj=id=>Store.LOCATIONS.find(l=>l.id===id);
const locName=id=>{const l=locObj(id);return l?l.name:'—';};
function inR(key,from,to){return (!from||key>=from)&&(!to||key<=to);}
function fmtTime(at){
  const d=new Date(at);
  const hh=String(d.getHours()).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');
  return J.fmtShort(J.key(d))+' — '+J.fa(hh+':'+mm);
}
const mealChip=m=>`<span class="pill ${m==='lunch'?'l':'d'}">${m==='lunch'?'ناهار':'شام'}</span>`;
const mealName=m=>m==='lunch'?'ناهار':'شام';

/* ——— اسکلت ——— */
function render(){
  admin=Store.currentAdmin();
  if(!admin){App.closeAdmin();return;}
  const items=NAV.filter(n=>n.g||!n.perm||can(n.perm));
  root.innerHTML=`
  <div class="admin">
    <aside class="a-side" id="aSide">
      <div class="a-brand">${ICONS.logo('lg-sm')}<div><b>پنل مدیریت PikFood</b><span>سامانه رزرو غذا</span></div></div>
      <nav class="a-nav">${items.map(n=>n.g
        ?`<span class="a-nav-gt">${n.g}</span>`
        :`<button type="button" class="a-item${route===n.id?' on':''}" data-r="${n.id}">${icon(n.ic)}<span>${n.label}</span></button>`).join('')}
      </nav>
      <div class="a-side-foot">
        <div class="a-user">${icon('user')}<div><b>${esc(admin.fullName)}</b><span>${admin.role==='super'?'مدیر ارشد سامانه':'مدیر'}</span></div></div>
        <button type="button" class="a-back" id="aExit2">${icon('home')}بازگشت به سامانه رزرو</button>
      </div>
    </aside>
    <div class="a-scrim" id="aScrim"></div>
    <div class="a-main">
      <div class="a-top">
        <button type="button" class="icon-btn a-burger" id="aBurger">${icon('menu')}</button>
        <div class="a-title"><b>${TITLES[route][0]}</b><span>${TITLES[route][1]}</span></div>
        <div class="a-top-actions">
          <span class="top-sync"><i></i>اتصال برقرار</span>
          <button type="button" class="icon-btn" id="aTheme">${icon(document.documentElement.dataset.theme==='dark'?'sun':'moon')}</button>
          <button type="button" class="btn soft-danger btn-sm" id="aExit">${icon('logout')}خروج</button>
        </div>
      </div>
      <div class="a-body" id="aBody"></div>
    </div>
  </div>`;
  root.querySelectorAll('.a-item').forEach(b=>b.addEventListener('click',()=>{
    route=b.dataset.r; f={from:null,to:null,locs:new Set(),meal:''}; draw();
    root.querySelector('.a-side').classList.remove('open');
  }));
  document.getElementById('aExit').addEventListener('click',logout);
  document.getElementById('aExit2').addEventListener('click',logout);
  document.getElementById('aBurger').addEventListener('click',()=>root.querySelector('.a-side').classList.toggle('open'));
  document.getElementById('aScrim').addEventListener('click',()=>root.querySelector('.a-side').classList.remove('open'));
  document.getElementById('aTheme').addEventListener('click',()=>{App.toggleTheme();document.getElementById('aTheme').innerHTML=icon(document.documentElement.dataset.theme==='dark'?'sun':'moon');});
  draw();
}
function logout(){
  Store.log('خروج از پنل مدیریت','خروج از حساب '+admin.fullName);
  Store.logoutAdmin();
  App.closeAdmin();
  UI.toast('از پنل مدیریت خارج شدید');
}
function draw(){
  root.querySelectorAll('.a-item').forEach(b=>b.classList.toggle('on',b.dataset.r===route));
  document.querySelector('.a-title').innerHTML=`<b>${TITLES[route][0]}</b><span>${TITLES[route][1]}</span>`;
  const body=document.getElementById('aBody');
  body.innerHTML=({dashboard:pgDashboard,orders:pgOrders,feedback:pgFeedback,menu:pgMenu,reports:pgReports,admins:pgAdmins,activity:pgActivity}[route]||pgDashboard)();
  body.scrollTop=0;
  ({dashboard:bdDashboard,orders:bdOrders,feedback:bdFeedback,menu:bdMenu,reports:bdReports,admins:bdAdmins,activity:bdActivity}[route]||(()=>{}))();
}

/* ——— اجزای مشترک پنل ——— */
const kpi=(ic,tone,val,lb,extra)=>`
  <div class="card kpi">
    <span class="kpi-ic t-${tone}">${icon(ic)}</span>
    <div class="kpi-t"><b>${val}</b><span>${lb}</span></div>
    ${extra||''}
  </div>`;
const empty=(ic,msg,slim)=>`<div class="empty ${slim?'slim':''}">${icon(ic)}${msg}</div>`;
function locChips(set,onChange){
  return `<div class="f-chips">${Store.LOCATIONS.map(l=>`
    <button type="button" class="f-chip${set.has(l.id)?' on':''}" data-l="${l.id}">${icon('pin')}${l.name}</button>`).join('')}</div>`;
}
function bindLocChips(host,set,onChange){
  host.querySelectorAll('.f-chip').forEach(b=>b.addEventListener('click',()=>{
    set.has(b.dataset.l)?set.delete(b.dataset.l):set.add(b.dataset.l);
    onChange();
  }));
}
function seg(opts,cur,onChange){
  return `<div class="seg">${opts.map(o=>`<button type="button" class="seg-btn${o.id===cur?' on':''}" data-s="${o.id}">${o.label}</button>`).join('')}</div>`;
}
function bindSeg(host,onChange){
  host.querySelectorAll('.seg-btn').forEach(b=>b.addEventListener('click',()=>onChange(b.dataset.s)));
}
function rfLine(host,st,onChange,label){
  const rf=J.rangeFilter(st,()=>onChange(),label);
  host.appendChild(rf);
}
function statusChip(f){
  if(!f)return '<span class="st none">ثبت نشده</span>';
  return f.status==='ok'?'<span class="st ok">✓ دریافت شد</span>':'<span class="st issue">✕ مشکل داشت</span>';
}

/* ——— داشبورد ——— */
function dashList(){
  const T=J.todayKey();
  return Store.orders().filter(o=>{
    if(o.key>T)return false;
    if(dr==='today')return o.key===T;
    if(dr==='7')return o.key>=J.add(T,-6);
    if(dr==='30')return o.key>=J.add(T,-29);
    return true;
  });
}
function pgDashboard(){
  const list=dashList();
  const lunch=list.filter(o=>o.meal==='lunch').length;
  const dinner=list.length-lunch;
  const ppl=new Set(list.map(o=>o.pid)).size;
  const T=J.todayKey();
  const L=dr==='today'?1:dr==='7'?7:dr==='30'?30:0;
  let delta='';
  if(L){
    const a=J.add(T,-L), b=J.add(T,-2*L+1);
    const prev=Store.orders().filter(o=>o.key>=b&&o.key<=a&&o.key<=T).length;
    if(prev||list.length){
      const p=prev?Math.round((list.length-prev)/prev*100):100;
      delta=`<span class="kpi-tr ${p>=0?'up':'down'}">${p>=0?'▲':'▼'} ${J.fa(Math.abs(p))}٪ نسبت به دوره قبل</span>`;
    }
  }
  /* نمودار روزانه */
  let days=[];
  if(dr==='today')days=[T];
  else if(dr==='all'){days=Store.menuDays().map(d=>d.key).filter(k=>k<=T).slice(-14);}
  else days=Array.from({length:L},(_,i)=>J.add(T,-(L-1-i)));
  const byDay=k=>{const l=Store.orders().filter(o=>o.key===k&&o.meal==='lunch').length;const d=Store.orders().filter(o=>o.key===k&&o.meal==='dinner').length;return{l,d};};
  const chartItems=days.map(k=>{const c=byDay(k);return{label:days.length>10&&days.indexOf(k)%3?String.fromCharCode(8203):J.fmtShort(k),...c};});
  /* پرفروش‌ترین‌ها */
  const cnt={};
  list.forEach(o=>{const k=o.dish+'|'+o.meal;cnt[k]=(cnt[k]||0)+1;});
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const topHtml=top.length?top.map(([k,v],i)=>{
    const [dish,meal]=k.split('|');
    return `<div class="top-row"><span class="top-n">${J.fa(i+1)}</span><div class="top-m"><b>${esc(dish)}</b>${UI.meter(v,top[0][1],meal==='lunch'?'l':'d')}</div><b class="top-v">${J.fa(v)}</b></div>`;
  }).join(''):empty('utensils','در این دوره سفارشی ثبت نشده است');
  /* آخرین سفارش‌ها */
  const recent=[...Store.orders()].sort((a,b)=>b.at-a.at).slice(0,8)
    .map(o=>`<tr><td>${fmtTime(o.at)}</td><td>${J.fa(o.pid)}</td><td>${esc(o.fn)} ${esc(o.ln)}</td><td>${locName(o.loc)}</td><td>${mealChip(o.meal)}</td><td>${esc(o.dish)}</td><td>${J.fmtShort(o.key)}</td></tr>`).join('');
  /* وضعیت دریافت */
  const fed=list.filter(o=>o.feedback);
  const ok=fed.filter(o=>o.feedback.status==='ok').length, issue=fed.length-ok;
  const sparkVals=Array.from({length:7},(_,i)=>{const k=J.add(T,-6+i);return Store.orders().filter(o=>o.key===k).length;});
  return `
  <div class="dash-ctrl">${seg([{id:'today',label:'امروز'},{id:'7',label:'۷ روز اخیر'},{id:'30',label:'۳۰ روز اخیر'},{id:'all',label:'کل دوره'}],dr)}
    <span class="dash-date">${icon('calendar')}امروز: ${J.fmtFull(T)}</span></div>
  <div class="a-kpis">
    ${kpi('utensils','brand',J.fa(list.length),'کل پرس سفارش‌شده',delta+UI.spark(sparkVals))}
    ${kpi('sun','amber',J.fa(lunch),'کل ناهار')}
    ${kpi('moon','indigo',J.fa(dinner),'کل شام')}
    ${kpi('users','teal',J.fa(ppl),'پرسنل سفارش‌دهنده')}
  </div>
  <div class="a-grid two">
    <div class="card"><div class="card-h"><div class="card-t">سفارش‌های روزانه</div><span class="card-s">ناهار و شام به تفکیک روز</span></div>${UI.stackedBars(chartItems)}<div class="chart-lg"><span><i class="lg l"></i>ناهار</span><span><i class="lg d"></i>شام</span></div></div>
    <div class="card"><div class="card-h"><div class="card-t">سهم وعده‌ها</div><span class="card-s">نسبت ناهار و شام در این دوره</span></div><div class="donut-wrap">${UI.donut(lunch,dinner,'ناهار','شام')}</div></div>
  </div>
  <div class="a-grid two">
    <div class="card"><div class="card-h"><div class="card-t">پرفروش‌ترین غذاها</div><span class="card-s">۶ غذای نخست بر اساس تعداد پرس</span></div>${topHtml}</div>
    <div class="card"><div class="card-h"><div class="card-t">آخرین سفارش‌ها</div><span class="card-s">۸ سفارش اخیر همه لوکیشن‌ها</span></div>
      ${recent?`<div class="tbl-wrap slim"><table class="tbl"><thead><tr><th>زمان ثبت</th><th>شماره پرسنلی</th><th>نام</th><th>لوکیشن</th><th>وعده</th><th>غذا</th><th>روز</th></tr></thead><tbody>${recent}</tbody></table></div>`:empty('list','سفارشی ثبت نشده است')}
    </div>
  </div>
  <div class="card"><div class="card-h"><div class="card-t">وضعیت دریافت از رستوران</div><span class="card-s">بر اساس بازخورد ثبت‌شده پرسنل در این دوره</span></div>
    <div class="fb-sum">
      <div class="fb-cell ok">${icon('checkC')}<b>${J.fa(ok)}</b><span>دریافت شد</span></div>
      <div class="fb-cell issue">${icon('alert')}<b>${J.fa(issue)}</b><span>مشکل داشت</span></div>
      <div class="fb-cell">${icon('list')}<b>${J.fa(list.length-fed.length)}</b><span>بدون بازخورد</span></div>
    </div>
  </div>`;
}
function bdDashboard(){
  bindSeg(document.getElementById('aBody'),v=>{dr=v;draw();});
}

/* ——— سفارش‌ها ——— */
function pgOrders(){
  const list=Store.orders()
    .filter(o=>inR(o.key,f.from,f.to))
    .filter(o=>!f.locs.size||f.locs.has(o.loc))
    .filter(o=>!f.meal||o.meal===f.meal)
    .filter(o=>{
      if(!f.q)return true;
      const q=J.en(f.q).trim().toLowerCase();
      return (o.fn+' '+o.ln+' '+o.pid).toLowerCase().includes(q)||String(o.pid).includes(q);
    })
    .sort((a,b)=>b.at-a.at);
  const rows=list.map((o,i)=>`<tr>
    <td>${J.fa(i+1)}</td>
    <td>${J.fa(o.pid)}</td>
    <td>${esc(o.fn)} ${esc(o.ln)}</td>
    <td>${locName(o.loc)}</td>
    <td>${J.weekday(o.key)}</td>
    <td>${J.fmtShort(o.key)}</td>
    <td>${mealChip(o.meal)}</td>
    <td>${esc(o.dish)}</td>
    <td class="muted">${fmtTime(o.at)}</td>
    <td>${statusChip(o.feedback)}</td>
    <td><button type="button" class="row-del" data-del="${o.id}" title="حذف">${icon('trash')}</button></td>
  </tr>`).join('');
  return `
  <div class="card filters">
    <div class="f-row"><span class="f-lb">${icon('filter')}فیلترها</span>
      ${seg([{id:'',label:'همه وعده‌ها'},{id:'lunch',label:'ناهار'},{id:'dinner',label:'شام'}],f.meal)}
      <div class="f-search">${icon('search')}<input id="oq" class="inp slim" placeholder="جستجوی نام یا شماره پرسنلی…" value="${esc(f.q)}"></div>
    </div>
    <div class="f-row" id="oRf"></div>
    ${locChips(f.locs)}
  </div>
  <div class="card">
    <div class="card-h"><div class="card-t">جزئیات سفارش‌ها</div><span class="card-s">${J.fa(list.length)} سفارش در نتیجه فیلتر فعلی</span></div>
    ${list.length?`<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>#</th><th>شماره پرسنلی</th><th>نام و نام‌خانوادگی</th><th>لوکیشن</th><th>روز</th><th>تاریخ</th><th>وعده</th><th>غذا</th><th>زمان ثبت</th><th>وضعیت دریافت</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>`
    :empty('list','در این فیلتر سفارشی یافت نشد')}
  </div>`;
}
function bdOrders(){
  const body=document.getElementById('aBody');
  rfLine(body.querySelector('#oRf'),f,draw);
  bindLocChips(body,f,draw);
  bindSeg(body,v=>{f.meal=v;draw();});
  const q=body.querySelector('#oq');
  q.addEventListener('input',()=>{f.q=q.value;clearTimeout(q._t);q._t=setTimeout(draw,250);});
  body.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{
    const o=Store.orders().find(x=>x.id===+b.dataset.del);
    if(!await confirmDlg(`سفارش «${esc(o.dish)}» برای ${esc(o.fn)} ${esc(o.ln)} در ${J.fmtShort(o.key)} حذف شود؟`,{okText:'حذف سفارش'}))return;
    Store.removeOrder(o.id);
    Store.log('حذف سفارش',`${o.fn} ${o.ln} (${J.fa(o.pid)}) — ${o.dish} — ${J.fmtShort(o.key)}`);
    toast('سفارش حذف شد');
    draw();
  }));
  /* خروجی CSV */
  const exp=document.createElement('button');
  exp.type='button';exp.className='btn ghost btn-sm';exp.innerHTML=icon('download')+'خروجی اکسل';
  exp.addEventListener('click',()=>{
    const list=Store.orders().filter(o=>inR(o.key,f.from,f.to)).filter(o=>!f.locs.size||f.locs.has(o.loc)).filter(o=>!f.meal||o.meal===f.meal);
    const head=['ردیف','شماره پرسنلی','نام','نام خانوادگی','لوکیشن','روز','تاریخ','وعده','غذا','وضعیت دریافت'];
    const rows=list.map((o,i)=>[i+1,o.pid,o.fn,o.ln,locName(o.loc),J.weekday(o.key),J.fmtShort(o.key),mealName(o.meal),o.dish,o.feedback?(o.feedback.status==='ok'?'دریافت شد':'مشکل داشت'):'ثبت نشده']);
    const csv='\uFEFF'+[head,...rows].map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    a.download='pik-food-orders.csv';a.click();
  });
  const fc=body.querySelector('.card-h');
  if(fc)fc.appendChild(exp);
}

/* ——— وضعیت دریافت ——— */
function pgFeedback(){
  const list=Store.orders()
    .filter(o=>o.feedback&&inR(o.key,fb.from,fb.to))
    .filter(o=>!fb.locs.size||fb.locs.has(o.loc))
    .sort((a,b)=>b.feedback.at-a.feedback.at);
  const rows=list.map((o,i)=>`<tr>
    <td>${fmtTime(o.feedback.at)}</td>
    <td>${J.fa(o.pid)}</td>
    <td>${esc(o.fn)} ${esc(o.ln)}</td>
    <td>${locName(o.loc)}</td>
    <td>${J.weekday(o.key)}</td>
    <td>${J.fmtShort(o.key)}</td>
    <td>${mealChip(o.meal)}</td>
    <td>${esc(o.dish)}</td>
    <td>${statusChip(o.feedback)}</td>
    <td><button type="button" class="row-del" data-del="${o.id}" title="حذف بازخورد">${icon('trash')}</button></td>
  </tr>`).join('');
  return `
  <div class="card filters">
    <div class="f-row" id="fbRf"></div>
    ${locChips(fb.locs)}
  </div>
  <div class="card">
    <div class="card-h"><div class="card-t">بازخورد غذا — وضعیت دریافت از رستوران</div><span class="card-s">${J.fa(list.length)} بازخورد ثبت‌شده</span></div>
    ${list.length?`<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>زمان ثبت</th><th>شماره پرسنلی</th><th>نام و نام‌خانوادگی</th><th>لوکیشن</th><th>روز</th><th>تاریخ</th><th>وعده</th><th>غذا</th><th>وضعیت</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>`
    :empty('message','هنوز بازخوردی در این فیلتر ثبت نشده است')}
  </div>`;
}
function bdFeedback(){
  const body=document.getElementById('aBody');
  rfLine(body.querySelector('#fbRf'),fb,draw);
  bindLocChips(body,fb,draw);
  body.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{
    if(!await confirmDlg('بازخورد ثبت‌شده برای این سفارش حذف شود؟',{okText:'حذف بازخورد'}))return;
    Store.clearFeedback(+b.dataset.del);
    Store.log('حذف بازخورد','حذف وضعیت دریافت یک سفارش');
    toast('بازخورد حذف شد');
    draw();
  }));
}

/* ——— منوی هفته ——— */
let menuStart=null;
function pgMenu(){
  const days=[...Store.menuDays()].sort((a,b)=>a.key<b.key?1:-1);
  const cards=days.map(d=>{
    const past=J.isPast(d.key);
    const mealCol=meal=>{
      const m=mealMeta(meal);
      const chips=(d[meal]||[]).map((dish,i)=>`<span class="dish-chip">${esc(dish)}<button type="button" data-rd="${d.key}" data-meal="${meal}" data-i="${i}">${icon('x')}</button></span>`).join('');
      return `<div class="meal-col"><div class="meal-head slim"><span class="meal-ic ${m.cls}">${icon(m.ic)}</span><b>${m.label}</b><span>${J.fa((d[meal]||[]).length)} گزینه</span></div>
        <div class="dish-chips">${chips||'<span class="muted slim-note">غذایی ثبت نشده</span>'}</div>
        <div class="dish-add"><input class="inp slim" placeholder="افزودن غذا…" data-add-in="${meal}-${d.key}"><button type="button" class="btn soft btn-sm" data-add="${meal}-${d.key}">${icon('plus')}افزودن</button></div>
      </div>`;
    };
    return `<div class="card day-card${past?' past':''}">
      <div class="day-card-h">
        <div><b>${J.weekday(d.key)} — ${J.fmtShort(d.key)}</b><span class="muted">${J.split(d.key).y}</span>${past?'<span class="st issue">گذشته</span>':''}</div>
        <div class="day-card-act">
          <span class="st ${d.published?'ok':'draft'}">${d.published?'✓ منتشر شده':'پیش‌نویس'}</span>
          <button type="button" class="btn soft btn-sm" data-pub="${d.key}">${d.published?'لغو انتشار':'انتشار'}</button>
          <button type="button" class="row-del" data-rmday="${d.key}" title="حذف روز">${icon('trash')}</button>
        </div>
      </div>
      <div class="day-card-b">${mealCol('lunch')}${mealCol('dinner')}</div>
    </div>`;
  }).join('');
  return `
  <div class="card builder">
    <div class="card-h"><div class="card-t">ساخت روزهای جدید</div><span class="card-s">از تاریخ شروع انتخابی، روزهای منو ساخته می‌شود؛ سپس غذای هر وعده را ثبت و روز را منتشر کنید</span></div>
    <div class="builder-row">
      <button type="button" class="rf-btn" id="mStart">${icon('calendar')}${menuStart?'از '+J.fmtShort(menuStart):'انتخاب تاریخ شروع'}</button>
      <label class="f-lb slim">تعداد روز:</label>
      <select id="mCount" class="inp slim sel-n">${[7,3,5,10,14].map(n=>`<option value="${n}"${n===7?' selected':''}>${J.fa(n)} روز</option>`).join('')}</select>
      <button type="button" class="btn primary btn-sm" id="mBuild">${icon('plus')}ساخت روزها</button>
    </div>
  </div>
  ${days.length?cards:empty('calendar','هنوز روزی ساخته نشده است — از کادر بالا تاریخ شروع را انتخاب کنید و روزها را بسازید')}`;
}
const mealMeta=m=>m==='lunch'?{ic:'sun',cls:'l'}:{ic:'moon',cls:'d'};
function bdMenu(){
  const body=document.getElementById('aBody');
  body.querySelector('#mStart').addEventListener('click',e=>{
    J.picker(e.currentTarget,{current:menuStart,onPick:k=>{menuStart=k;draw();}});
  });
  body.querySelector('#mBuild').addEventListener('click',()=>{
    if(!menuStart){toast('ابتدا تاریخ شروع را انتخاب کنید','err');return;}
    const n=+body.querySelector('#mCount').value;
    const added=Store.addMenuDays(menuStart,n);
    Store.log('ثبت منو',`ساخت ${J.fa(added)} روز جدید منو از تاریخ ${J.fmtShort(menuStart)}`);
    toast(added?`${J.fa(added)} روز جدید ساخته شد`:'این روزها از قبل موجود هستند');
    draw();
  });
  body.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{
    const [meal,key]=b.dataset.add.split('-');
    const inp=body.querySelector(`[data-add-in="${b.dataset.add}"]`);
    if(!inp.value.trim()){toast('نام غذا را وارد کنید','err');return;}
    Store.addDish(key,meal,inp.value);
    Store.log('ثبت منو',`افزودن «${inp.value.trim()}» به ${mealName(meal)} ${J.fmtShort(key)}`);
    toast('غذا اضافه شد');
    draw();
  }));
  body.querySelectorAll('.dish-chip [data-rd]').forEach(b=>b.addEventListener('click',()=>{
    Store.removeDish(b.dataset.rd,b.dataset.meal,+b.dataset.i);
    Store.log('ثبت منو',`حذف یک غذا از ${mealName(b.dataset.meal)} ${J.fmtShort(b.dataset.rd)}`);
    toast('غذا حذف شد');
    draw();
  }));
  body.querySelectorAll('[data-pub]').forEach(b=>b.addEventListener('click',()=>{
    const d=Store.findDay(b.dataset.pub);
    Store.setPublished(b.dataset.pub,!d.published);
    Store.log('ثبت منو',`${d.published?'لغو انتشار':'انتشار'} منوی ${J.fmtShort(b.dataset.pub)}`);
    toast(d.published?'انتشار منو لغو شد':'منو منتشر شد و برای پرسنل نمایش داده می‌شود','ok');
    draw();
  }));
  body.querySelectorAll('[data-rmday]').forEach(b=>b.addEventListener('click',async()=>{
    if(!await confirmDlg(`روز ${J.fmtShort(b.dataset.rmday)} و غذاهای آن حذف شود؟`,{okText:'حذف روز'}))return;
    Store.removeDay(b.dataset.rmday);
    Store.log('ثبت منو',`حذف روز ${J.fmtShort(b.dataset.rmday)} از منو`);
    toast('روز حذف شد');
    draw();
  }));
}

/* ——— گزارش‌ها ——— */
function pgReports(){
  const list=Store.orders()
    .filter(o=>inR(o.key,rp.from,rp.to))
    .filter(o=>rp.loc==='all'||o.loc===rp.loc);
  /* غذا */
  const cnt={};
  list.forEach(o=>{const k=o.dish+'|'+o.meal;cnt[k]=(cnt[k]||0)+1;});
  const dishes=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
  const dishRows=dishes.length?dishes.map(([k,v],i)=>{
    const [dish,meal]=k.split('|');
    return `<tr><td>${J.fa(i+1)}</td><td>${esc(dish)}</td><td>${mealChip(meal)}</td><td><b>${J.fa(v)}</b></td><td>${UI.meter(v,dishes[0][1],meal==='lunch'?'l':'d')}</td></tr>`;
  }).join(''):'';
  /* روزها */
  const days={};
  list.forEach(o=>{days[o.key]=days[o.key]||{l:0,d:0};days[o.key][o.meal==='lunch'?'l':'d']++;});
  const dayKeys=Object.keys(days).sort();
  const dayRows=dayKeys.length?dayKeys.map(k=>`<tr><td>${J.weekday(k)}</td><td>${J.fmtShort(k)}</td><td>${J.fa(days[k].l)}</td><td>${J.fa(days[k].d)}</td><td><b>${J.fa(days[k].l+days[k].d)}</b></td></tr>`).join(''):'';
  /* لوکیشن */
  const locs={};
  list.forEach(o=>{locs[o.loc]=(locs[o.loc]||0)+1;});
  const locRows=Object.entries(locs).sort((a,b)=>b[1]-a[1]);
  const maxLoc=locRows.length?locRows[0][1]:1;
  const locHtml=locRows.length?locRows.map(([id,v])=>`
    <div class="card loc-rep"><span class="loc-tile t-${(locObj(id)||{}).tone||'brand'}">${icon((locObj(id)||{}).icon||'pin')}</span>
    <div class="loc-rep-m"><b>${locName(id)}</b>${UI.meter(v,maxLoc,'brand')}<span>${J.fa(v)} پرس</span></div></div>`).join(''):'';
  const total=list.length;
  return `
  <div class="card filters"><div class="f-row" id="rpRf"></div>
    <div class="f-row"><span class="f-lb slim">لوکیشن:</span>
      ${seg([{id:'all',label:'همه لوکیشن‌ها'},...Store.LOCATIONS.map(l=>({id:l.id,label:l.name}))],rp.loc)}
    </div>
  </div>
  <div class="card"><div class="card-h"><div class="card-t">تعداد سفارش هر غذا</div><span class="card-s">هر پرس غذا در بازه انتخابی — ${J.fa(total)} پرس در کل</span></div>
    ${dishRows?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ردیف</th><th>نام غذا</th><th>وعده</th><th>تعداد پرس</th><th>سهم از کل</th></tr></thead><tbody>${dishRows}</tbody></table></div>`:empty('chart','در این بازه سفارشی ثبت نشده است')}
  </div>
  <div class="a-grid two">
    <div class="card"><div class="card-h"><div class="card-t">سفارش روزها</div><span class="card-s">تجمیع پرس هر روز</span></div>
      ${dayRows?`<div class="tbl-wrap slim"><table class="tbl"><thead><tr><th>روز</th><th>تاریخ</th><th>ناهار</th><th>شام</th><th>جمع</th></tr></thead><tbody>${dayRows}</tbody></table></div>`:empty('calendar','سفارشی نیست',1)}
    </div>
    <div class="card"><div class="card-h"><div class="card-t">سفارش لوکیشن‌ها</div><span class="card-s">سهم هر واحد از کل سفارش‌ها</span></div>
      <div class="loc-rep-grid">${locHtml||empty('pin','سفارشی نیست',1)}</div>
    </div>
  </div>`;
}
function bdReports(){
  const body=document.getElementById('aBody');
  rfLine(body.querySelector('#rpRf'),rp,draw);
  bindSeg(body,v=>{rp.loc=v;draw();});
}

/* ——— مدیران ——— */
function pgAdmins(){
  const rows=Store.admins().map(a=>`<tr>
    <td>${esc(a.fullName)}</td>
    <td class="ltr">${esc(a.username)}</td>
    <td><span class="st ${a.role==='super'?'ok':'draft'}">${a.role==='super'?'مدیر ارشد':'مدیر'}</span></td>
    <td>${a.role==='super'?'<span class="muted">دسترسی کامل</span>':(a.perms.length?a.perms.map(p=>`<span class="pill sm">${PERM_LB[p]}</span>`).join(' '):'<span class="muted">—</span>')}</td>
    <td>${a.id===admin.id?'<span class="muted slim-note">حساب فعلی شما</span>':`<button type="button" class="row-del" data-dela="${a.id}" title="حذف">${icon('trash')}</button>`}</td>
  </tr>`).join('');
  return `
  <div class="card">
    <div class="card-h"><div class="card-t">فهرست مدیران سامانه</div><button type="button" class="btn primary btn-sm" id="aAdd">${icon('plus')}افزودن مدیر</button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>نام و نام‌خانوادگی</th><th>نام کاربری</th><th>سطح دسترسی</th><th>دسترسی‌ها</th><th>عملیات</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
  </div>
  <div class="card note-card">${icon('shield')}<div><b>سطوح دسترسی</b><span>«مدیر ارشد» به همه بخش‌ها دسترسی دارد. برای مدیران عادی هنگام افزودن، دسترسی‌های مجاز مشخص می‌شود و همه تغییرات در گزارش فعالیت ثبت می‌شود.</span></div></div>`;
}
function bdAdmins(){
  const body=document.getElementById('aBody');
  body.querySelector('#aAdd').addEventListener('click',()=>{
    const m=modal(`
      <form id="naF" class="adm-form">
        <div class="field"><label>نام و نام‌خانوادگی</label><input class="inp" id="naN" autocomplete="off"></div>
        <div class="field-row">
          <div class="field"><label>نام کاربری</label><input class="inp ltr" id="naU" autocomplete="off"></div>
          <div class="field"><label>رمز عبور</label><input class="inp ltr" id="naP" type="text" autocomplete="off"></div>
        </div>
        <div class="field"><label>سطح دسترسی</label>
          <select class="inp" id="naR"><option value="manager">مدیر عادی</option><option value="super">مدیر ارشد</option></select>
        </div>
        <div class="field"><label>دسترسی‌های مجاز (برای مدیر عادی)</label>
          <div class="perm-grid">${Store.PERMS.map(p=>`<label class="perm"><input type="checkbox" value="${p.id}" ${p.id==='menu'?'checked':''}><span>${p.label}</span></label>`).join('')}</div>
        </div>
        <div class="cfm-actions"><button type="button" class="btn ghost" data-x>انصراف</button><button type="submit" class="btn primary">ایجاد مدیر</button></div>
      </form>`,{cls:'sm',title:'افزودن مدیر جدید',sub:'برای هر مدیر نام کاربری و رمز تعریف کنید'});
    m.el.querySelector('[data-x]').addEventListener('click',m.close);
    const r=m.el.querySelector('#naR');
    r.addEventListener('change',()=>m.el.querySelectorAll('.perm input').forEach(c=>c.disabled=r.value==='super'));
    m.el.querySelector('#naF').addEventListener('submit',e=>{
      e.preventDefault();
      const N=m.el.querySelector('#naN').value.trim(),U=m.el.querySelector('#naU').value.trim(),P=m.el.querySelector('#naP').value;
      if(!N||!U||!P){toast('همه فیلدها را کامل کنید','err');return;}
      if(Store.admins().some(a=>a.username.toLowerCase()===U.toLowerCase())){toast('این نام کاربری از قبل وجود دارد','err');return;}
      const perms=[...m.el.querySelectorAll('.perm input:checked')].map(c=>c.value);
      const a=Store.addAdmin({fullName:N,username:U,password:P,role:r.value,perms});
      Store.log('مدیریت مدیران',`ایجاد حساب «${a.fullName}» با نام کاربری ${a.username} — سطح ${a.role==='super'?'مدیر ارشد':'مدیر عادی'}`);
      m.close();toast('حساب مدیر ایجاد شد','ok');draw();
    });
  });
  body.querySelectorAll('[data-dela]').forEach(b=>b.addEventListener('click',async()=>{
    const a=Store.admins().find(x=>x.id===+b.dataset.dela);
    if(!await confirmDlg(`حساب «${esc(a.fullName)}» حذف شود؟ این اقدام قابل بازگشت نیست.`,{okText:'حذف مدیر'}))return;
    Store.removeAdmin(a.id);
    Store.log('مدیریت مدیران',`حذف حساب «${a.fullName}»`);
    toast('حساب مدیر حذف شد');
    draw();
  }));
}

/* ——— گزارش فعالیت ——— */
function pgActivity(){
  const list=Store.activity();
  const rows=list.map((a,i)=>`<tr>
    <td class="muted">${fmtTime(a.at)}</td>
    <td>${esc(a.who)}</td>
    <td><span class="pill sm">${esc(a.action)}</span></td>
    <td class="muted">${esc(a.detail)}</td>
  </tr>`).join('');
  return `
  <div class="card">
    <div class="card-h"><div class="card-t">گزارش فعالیت مدیران سامانه</div>${admin.role==='super'?'<button type="button" class="btn soft-danger btn-sm" id="aClr">${icon("trash")}پاک‌کردن گزارش</button>':''}</div>
    ${list.length?`<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>#</th><th>زمان</th><th>کاربر</th><th>عملیات</th><th>جزئیات</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`
    :empty('activity','گزارش فعالی ثبت نشده است')}
  </div>`.replace('${icon("trash")}',icon('trash'));
}
function bdActivity(){
  const body=document.getElementById('aBody');
  const clr=body.querySelector('#aClr');
  if(clr)clr.addEventListener('click',async()=>{
    if(!await confirmDlg('تمام گزارش فعالیت پاک شود؟',{okText:'پاک‌کردن'}))return;
    Store.clearActivity();toast('گزارش فعالیت پاک شد');draw();
  });
}

window.Admin={render};
})();
