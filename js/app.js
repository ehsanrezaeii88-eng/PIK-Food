/* جریان کاربر — رزرو غذا */
(function(){
'use strict';
const view=document.getElementById('view');
const acts=document.getElementById('topActions');
const {icon}=ICONS;
const {toast,modal,esc}=UI;

let person=null, locId=null, dayKey=null, step=1;
let calFrom=null, calTo=null, calOpen=false, busy=false;

/* ——— ابزار ——— */
function locName(id){const l=Store.LOCATIONS.find(x=>x.id===id);return l?l.name:'—';}
function dayInCal(k){
  if(calFrom&&k<calFrom)return false;
  if(calTo&&k>calTo)return false;
  return true;
}
function defaultDay(){
  const T=J.todayKey(), days=Store.menuDays();
  if(days.some(d=>d.key===T))return T;
  const f=days.map(d=>d.key).find(k=>k>=T);
  return f||days[0]?f||days[0].key:T;
}

/* ——— تم ——— */
function setTheme(t){
  document.documentElement.dataset.theme=t;
  localStorage.setItem('pikfood_theme',t);
}
function toggleTheme(){
  setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  updateTop(); if(step===3&&calOpen)render();
}

/* ——— نوار بالا ——— */
function updateTop(){
  let h='';
  if(step>1&&person)h+=`<button type="button" class="btn ghost btn-sm" id="tBack">${icon('back')}بازگشت</button>`;
  if(person){
    h+=`<span class="user-chip">${icon('user')}<b>${esc(person.fn)} ${esc(person.ln)}</b><i>${J.fa(person.pid)}</i></span>`;
    h+=`<button type="button" class="btn soft-danger btn-sm" id="tExit">${icon('logout')}خروج</button>`;
  }
  h+=`<button type="button" class="btn primary btn-sm" id="tAdmin">${icon('lock')}ورود مدیر</button>`;
  h+=`<button type="button" class="icon-btn" id="tTheme" aria-label="تغییر تم">${icon(document.documentElement.dataset.theme==='dark'?'sun':'moon')}</button>`;
  acts.innerHTML=h;
  const b=id=>document.getElementById(id);
  if(b('tBack'))b('tBack').addEventListener('click',()=>go(step===5?3:step-1));
  if(b('tExit'))b('tExit').addEventListener('click',()=>{
    person=null;Store.person.clear();calFrom=calTo=null;go(1);
    toast('از سامانه خارج شدید');
  });
  if(b('tAdmin'))b('tAdmin').addEventListener('click',adminModal);
  if(b('tTheme'))b('tTheme').addEventListener('click',toggleTheme);
}

function go(s){
  step=s;
  if(s===2&&!dayKey)dayKey=defaultDay();
  updateTop();
  render();
  window.scrollTo({top:0});
}

/* ——— مرحله ۱: شناسایی ——— */
function vHome(){
  return `
  <div class="page home">
    <div class="hero">
      <div class="hero-logo">${ICONS.logo('lg-xl')}</div>
      <h1>سامانه رزرو غذای پرسنل</h1>
      <p>سامانه هوشمند رزرو وعده‌های غذایی</p>
      <div class="hero-tag"><i></i><span>رزرو روزانه و منوی هفته — کلاسر، کمپ یاران، دفتر اهواز، یاران جنوبی، انبار یاران</span><i></i></div>
    </div>
    <form class="card auth-card" id="authForm" novalidate>
      <div class="field">
        <label for="fPid">شماره پرسنلی</label>
        <input class="inp" id="fPid" inputmode="numeric" autocomplete="off" placeholder="مثال: ۱۰۲۳۴">
        <span class="f-err" id="ePid">لطفاً شماره پرسنلی خود را وارد کنید</span>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="fFn">نام</label>
          <input class="inp" id="fFn" autocomplete="off" placeholder="مثال: علی">
          <span class="f-err" id="eFn">لطفاً نام خود را وارد کنید</span>
        </div>
        <div class="field">
          <label for="fLn">نام خانوادگی</label>
          <input class="inp" id="fLn" autocomplete="off" placeholder="مثال: محمدی">
          <span class="f-err" id="eLn">لطفاً نام خانوادگی را وارد کنید</span>
        </div>
      </div>
      <button class="btn primary block btn-lg" type="submit">${icon('forward')}ادامه</button>
      <p class="form-foot">اطلاعات شما فقط برای ثبت رزرو غذا استفاده می‌شود.</p>
    </form>
  </div>`;
}
function bindHome(){
  const f=document.getElementById('authForm');
  if(person){
    document.getElementById('fPid').value=person.pid;
    document.getElementById('fFn').value=person.fn;
    document.getElementById('fLn').value=person.ln;
  }
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const pid=document.getElementById('fPid').value.trim();
    const fn=document.getElementById('fFn').value.trim();
    const ln=document.getElementById('fLn').value.trim();
    let ok=true;
    const mark=(id,bad)=>{document.getElementById(id).closest('.field').classList.toggle('bad',bad);if(bad)ok=false;};
    mark('fPid',!pid); mark('fFn',!fn); mark('fLn',!ln);
    if(!ok){toast('لطفاً اطلاعات شناسایی را کامل وارد کنید','err');return;}
    person={pid,fn,ln}; Store.person.set(person);
    go(2);
  });
}

/* ——— مرحله ۲: لوکیشن ——— */
function vLoc(){
  return `
  <div class="page">
    <div class="page-head center">
      <span class="kicker">سلام <b>${esc(person.fn)} ${esc(person.ln)}</b> عزیز</span>
      <h2>محل دریافت غذا را انتخاب کنید</h2>
      <p class="page-sub">سفارش شما مستقیماً برای واحد تغذیه همان لوکیشن ارسال می‌شود</p>
    </div>
    <div class="loc-grid">
      ${Store.LOCATIONS.map(l=>`
        <button type="button" class="loc-card" data-loc="${l.id}">
          <span class="loc-tile t-${l.tone}">${icon(l.icon)}</span>
          <span class="loc-name">${l.name}</span>
          <span class="loc-sub">${l.sub}</span>
          <span class="loc-go">${icon('chevL')}</span>
        </button>`).join('')}
    </div>
  </div>`;
}
function bindLoc(){
  view.querySelectorAll('.loc-card').forEach(c=>c.addEventListener('click',()=>{
    locId=c.dataset.loc; go(3);
  }));
}

/* ——— مرحله ۳: منو ——— */
function mealMeta(meal){
  return meal==='lunch'
    ?{label:'ناهار',ic:'sun',tone:'amber',cls:'l'}
    :{label:'شام',ic:'moon',tone:'indigo',cls:'d'};
}
function vMenu(){
  const days=Store.menuDays().filter(d=>dayInCal(d.key));
  if(!days.some(d=>d.key===dayKey))dayKey=defaultDay();
  const day=Store.findDay(dayKey)||{key:dayKey,lunch:[],dinner:[]};
  const expired=J.isPast(dayKey);
  const sel=Store.daySel(person.pid,dayKey);
  const cnt=(sel.lunch?1:0)+(sel.dinner?1:0);
  const loc=Store.LOCATIONS.find(l=>l.id===locId);

  const chips=days.map(d=>{
    const c=['day-chip'];
    if(d.key===dayKey)c.push('sel');
    else if(J.isPast(d.key))c.push('past');
    else if(d.key===J.todayKey())c.push('today');
    return `<button type="button" class="${c.join(' ')}" data-day="${d.key}">
      <b>${J.weekday(d.key)}${d.key===J.todayKey()?' <i>(امروز)</i>':''}</b>
      <span>${J.fmtShort(d.key)}</span>
    </button>`;
  }).join('');

  const mealSec=meal=>{
    const m=mealMeta(meal), list=day[meal]||[];
    const cards=list.length?list.map((dish,i)=>{
      const isSel=sel[meal]===dish;
      return `<button type="button" class="food-card${isSel?' sel':''}${expired?' off':''}" data-meal="${meal}" data-dish="${esc(dish)}" ${expired?'disabled':''}>
        <span class="fnum ${m.cls}">${J.fa(i+1)}</span>
        <span class="fname">${esc(dish)}</span>
        <span class="fline ${m.cls}"></span>
        ${isSel?`<span class="fcheck">${icon('check')}</span>`:''}
        ${expired?`<span class="fexp">${icon('x')}منقضی شده</span>`:''}
      </button>`;
    }).join('')
    :`<div class="empty slim">${icon('utensils')}هنوز غذایی برای این وعده ثبت نشده است</div>`;
    return `<section class="meal-sec">
      <div class="meal-head">
        <span class="meal-ic ${m.cls}">${icon(m.ic)}</span>
        <div><b>${m.label}</b><span>${list.length?J.fa(list.length)+' گزینه':'—'}</span></div>
      </div>
      <div class="food-grid ${m.cls}">${cards}</div>
    </section>`;
  };

  return `
  <div class="page menu-page">
    <div class="page-head">
      <div>
        <h2>منوی هفته</h2>
        <p class="page-sub">لوکیشن فعلی: <button type="button" class="link" id="mLoc">${loc.name}</button> — روی غذای موردنظر بزنید؛ در هر وعده فقط یک غذا</p>
      </div>
      <div class="menu-tools">
        <span class="count-chip${cnt?' has':''}">${icon('checkC')}${J.fa(cnt)} مورد انتخاب شده</span>
        <button type="button" class="tool-btn" id="mHist">${icon('clock')}تاریخچه سفارش‌ها</button>
        <button type="button" class="tool-btn${calOpen?' on':''}" id="mCal">${icon('calendar')}تقویم</button>
      </div>
    </div>
    <div class="daystrip-wrap">
      <button type="button" class="day-nav" id="dPrev" aria-label="روز قبل">${icon('chevR')}</button>
      <div class="daystrip" id="daystrip">${chips}</div>
      <button type="button" class="day-nav" id="dNext" aria-label="روز بعد">${icon('chevL')}</button>
    </div>
    ${calOpen?`<div class="cal-panel" id="calPanel"></div>`:''}
    ${expired?`<div class="expired-banner">${icon('alert')}<div><b>این منو منقضی شده است</b><span>تاریخ این روز گذشته — فقط روزهای امروز و آینده قابل رزرو هستند</span></div></div>`:''}
    ${mealSec('lunch')}
    ${mealSec('dinner')}
    <div class="dock"><div class="dock-in">
      <button type="button" class="btn ghost" id="mClear" ${cnt?'':'disabled'}>${icon('x')}پاک کردن انتخاب‌های این روز</button>
      <button type="button" class="btn primary btn-lg" id="mNext" ${expired?'disabled':''}>${icon('check')}مشاهده خلاصه و ثبت نهایی</button>
    </div></div>
  </div>`;
}
function bindMenu(){
  const b=id=>document.getElementById(id);
  b('mLoc').addEventListener('click',()=>go(2));
  b('mHist').addEventListener('click',historyModal);
  b('mCal').addEventListener('click',()=>{calOpen=!calOpen;render();});
  b('dPrev').addEventListener('click',()=>shiftDay(-1));
  b('dNext').addEventListener('click',()=>shiftDay(1));
  view.querySelectorAll('.day-chip').forEach(c=>c.addEventListener('click',()=>{
    dayKey=c.dataset.day;render();scrollSel();
  }));
  view.querySelectorAll('.food-card:not(.off)').forEach(c=>c.addEventListener('click',()=>{
    const meal=c.dataset.meal,dish=c.dataset.dish;
    const cur=Store.daySel(person.pid,dayKey);
    if(cur[meal]===dish){Store.setSel(person.pid,dayKey,meal,null);}
    else{
      const had=cur[meal];
      Store.setSel(person.pid,dayKey,meal,dish);
      if(had)toast('در هر وعده فقط یک غذا — انتخاب قبلی جایگزین شد');
    }
    render();scrollSel();
  }));
  b('mClear').addEventListener('click',()=>{
    Store.clearDaySel(person.pid,dayKey);
    toast(`انتخاب‌های ${J.weekday(dayKey)} پاک شد`);
    render();
  });
  b('mNext').addEventListener('click',()=>{
    const sel=Store.daySel(person.pid,dayKey);
    if(!sel.lunch&&!sel.dinner){toast('حداقل یک غذا انتخاب کنید','err');return;}
    go(4);
  });
  if(calOpen)bindCal();
  scrollSel();
}
function shiftDay(n){
  const days=Store.menuDays().filter(d=>dayInCal(d.key));
  const i=days.findIndex(d=>d.key===dayKey);
  if(i<0)return;
  const nx=days[i+n]; if(!nx)return;
  dayKey=nx.key; render(); scrollSel();
}
function scrollSel(){
  const el=view.querySelector('.day-chip.sel');
  if(el)el.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
}
function bindCal(){
  const panel=document.getElementById('calPanel');
  const st={from:calFrom,to:calTo};
  const rf=J.rangeFilter(st,()=>{calFrom=st.from;calTo=st.to;render();},'نمایش منو در بازه تاریخی');
  rf.classList.add('rf-lg');
  rf.insertAdjacentHTML('beforeend',`<span class="rf-note">${calFrom||calTo?`نمایش منو ${calFrom?'از '+J.fmtShort(calFrom):''} ${calTo?'تا '+J.fmtShort(calTo):''}`:'بازه‌ای انتخاب نشده — همه روزهای منو نمایش داده می‌شوند'}</span>`);
  panel.appendChild(rf);
}

/* ——— مرحله ۴: خلاصه ——— */
function vSummary(){
  const sel=Store.daySel(person.pid,dayKey);
  const rows=meal=>{
    const dish=sel[meal];
    if(!dish)return `<div class="sum-item empty"><span>هیچ ${meal==='lunch'?'ناهاری':'شامی'} انتخاب نشده</span><span class="pill ghost">۰ پرس</span></div>`;
    return `<div class="sum-item"><i class="sdot ${meal==='lunch'?'l':'d'}"></i><b>${esc(dish)}</b><span>${J.weekday(dayKey)} — ${J.fmtShort(dayKey)}</span></div>`;
  };
  return `
  <div class="page narrow">
    <div class="page-head center">
      <h2>خلاصه رزرو شما</h2>
      <p class="page-sub">لیست را بررسی کنید و تأیید نمایید — سفارش مستقیم به پنل مدیریت ارسال می‌شود</p>
    </div>
    <div class="card sum-card">
      <div class="sum-row"><span>شماره پرسنلی</span><b>${J.fa(person.pid)}</b></div>
      <div class="sum-row"><span>نام پرسنل</span><b>${esc(person.fn)} ${esc(person.ln)}</b></div>
      <div class="sum-row"><span>لوکیشن</span><b>${locName(locId)}</b></div>
      <div class="sum-meal">
        <div class="sum-meal-h"><span class="meal-ic l">${icon('sun')}</span><b>ناهار</b><span class="pill l">${J.fa(sel.lunch?1:0)} پرس</span></div>
        ${rows('lunch')}
      </div>
      <div class="sum-meal">
        <div class="sum-meal-h"><span class="meal-ic d">${icon('moon')}</span><b>شام</b><span class="pill d">${J.fa(sel.dinner?1:0)} پرس</span></div>
        ${rows('dinner')}
      </div>
      <div class="sum-actions">
        <button type="button" class="btn text-danger" id="sCancel">لغو</button>
        <button type="button" class="btn ghost" id="sEdit">ویرایش</button>
        <button type="button" class="btn primary btn-lg" id="sOk">${busy?'در حال ثبت سفارش…':'تأیید و ثبت نهایی'}</button>
      </div>
    </div>
  </div>`;
}
function bindSummary(){
  const b=id=>document.getElementById(id);
  b('sCancel').addEventListener('click',()=>go(3));
  b('sEdit').addEventListener('click',()=>go(3));
  b('sOk').addEventListener('click',()=>{
    if(busy)return; busy=true;b('sOk').textContent='در حال ثبت سفارش…';
    setTimeout(()=>{
      const sel=Store.daySel(person.pid,dayKey);
      const n=Store.submitOrders(person,locId,dayKey,sel);
      busy=false;
      toast(`رزرو با موفقیت ثبت و برای مدیر ارسال شد — ${J.fa(n)} پرس`,'ok');
      go(5);
    },550);
  });
}

/* ——— مرحله ۵: موفقیت ——— */
function vDone(){
  return `
  <div class="page narrow">
    <div class="success-wrap">
      <div class="ok-circle">${icon('check')}</div>
      <h2>رزرو با موفقیت ثبت شد</h2>
      <p>سفارش شما در سامانه مرکزی ذخیره شد و برای مدیر واحد تغذیه ارسال گردید. وضعیت دریافت را می‌توانید از «تاریخچه سفارش‌ها» ثبت کنید.</p>
      <div class="done-actions">
        <button type="button" class="btn ghost" id="okHist">${icon('clock')}تاریخچه سفارش‌ها</button>
        <button type="button" class="btn primary btn-lg" id="okNew">${icon('plus')}رزرو جدید</button>
      </div>
    </div>
  </div>`;
}
function bindDone(){
  document.getElementById('okNew').addEventListener('click',()=>go(2));
  document.getElementById('okHist').addEventListener('click',historyModal);
}

/* ——— مودال تاریخچه ——— */
function historyModal(){
  const st={from:null,to:null};
  const m=modal('<div id="histBody"></div>',{
    wide:true,title:'تاریخچه سفارش‌های من',sub:'غذاها و وضعیت دریافت‌های پیشین شما — وضعیت هر سفارش را می‌توانید ثبت کنید',titleIcon:'clock',
  });
  function draw(){
    const list=Store.orders()
      .filter(o=>o.pid===person.pid)
      .filter(o=>(!st.from||o.key>=st.from)&&(!st.to||o.key<=st.to))
      .sort((a,b)=>(a.key===b.key)?(a.meal<b.meal?-1:1):(a.key<b.key?1:-1));
    const rows=list.map((o,i)=>{
      const f=o.feedback;
      const stChip=f?(f.status==='ok'?'<span class="st ok">✓ دریافت شد</span>':'<span class="st issue">✕ مشکل داشت</span>'):'<span class="st none">ثبت نشده</span>';
      const btn=f?'<span class="muted">—</span>':`<span class="fb-btns"><button type="button" class="btn mini ok" data-fb="ok" data-id="${o.id}">دریافت شد</button><button type="button" class="btn mini danger" data-fb="issue" data-id="${o.id}">مشکل داشت</button></span>`;
      return `<tr>
        <td>${J.fa(i+1)}</td>
        <td>${esc(o.fn)} ${esc(o.ln)}</td>
        <td>${J.weekday(o.key)}</td>
        <td>${J.fmtShort(o.key)}</td>
        <td><span class="pill ${o.meal==='lunch'?'l':'d'}">${o.meal==='lunch'?'ناهار':'شام'}</span></td>
        <td>${esc(o.dish)}</td>
        <td>${locName(o.loc)}</td>
        <td>${stChip}</td>
        <td>${btn}</td>
      </tr>`;
    }).join('');
    document.getElementById('histBody').innerHTML=`
      <div class="rf-line" id="histRf"></div>
      ${list.length?`<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>#</th><th>نام پرسنل</th><th>روز</th><th>تاریخ</th><th>وعده</th><th>غذا</th><th>لوکیشن</th><th>وضعیت دریافت</th><th>ثبت وضعیت</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
      <div class="tbl-foot">${J.fa(list.length)} سفارش</div>`
      :`<div class="empty">${icon('clock')}سفارشی در این بازه ثبت نشده است</div>`}`;
    const st2={from:st.from,to:st.to};
    const rf=J.rangeFilter(st2,()=>{st.from=st2.from;st.to=st2.to;draw();});
    document.getElementById('histRf').appendChild(rf);
    document.getElementById('histBody').querySelectorAll('[data-fb]').forEach(b=>b.addEventListener('click',()=>{
      Store.setFeedback(+b.dataset.id,b.dataset.fb);
      toast(b.dataset.fb==='ok'?'وضعیت «دریافت شد» ثبت شد':'وضعیت «مشکل داشت» ثبت شد',b.dataset.fb==='ok'?'ok':'err');
      draw();
    }));
  }
  draw();
}

/* ——— مودال ورود مدیر ——— */
function adminModal(){
  const m=modal(`
    <div class="adm-login">
      <div class="adm-logo">${ICONS.logo('lg-md')}</div>
      <h3>ورود مدیر سامانه</h3>
      <p>نام کاربری و رمز اختصاصی خود را وارد کنید</p>
      <form id="admForm" novalidate>
        <div class="field with-ic">${icon('user')}<input class="inp" id="aU" autocomplete="off" placeholder="نام کاربری" value=""></div>
        <div class="field with-ic">${icon('key')}<input class="inp" id="aP" type="password" placeholder="رمز اختصاصی"></div>
        <div class="cfm-actions">
          <button type="button" class="btn ghost" id="aCancel">انصراف</button>
          <button type="submit" class="btn primary btn-lg grow">ورود</button>
        </div>
      </form>
      <p class="adm-note">${icon('shield')}دسترسی هر مدیر محدود به دسترسی‌هایی است که مدیر ارشد برای او تعیین کرده است</p>
    </div>`,{cls:'sm'});
  m.el.querySelector('#aCancel').addEventListener('click',m.close);
  m.el.querySelector('#aU').focus();
  m.el.querySelector('#admForm').addEventListener('submit',e=>{
    e.preventDefault();
    const u=m.el.querySelector('#aU').value, p=m.el.querySelector('#aP').value;
    const a=Store.checkAdmin(u,p);
    if(!a){m.el.querySelector('.modal, .adm-login').classList.add('shake');toast('نام کاربری یا رمز عبور اشتباه است','err');return;}
    Store.loginAdmin(a.id);
    Store.log('ورود به پنل مدیریت','ورود موفق',a.fullName);
    m.close();
    toast(`خوش آمدید ${a.fullName}`,'ok');
    openAdmin();
  });
}

/* ——— رندر ——— */
function render(){
  const v={1:vHome,2:vLoc,3:vMenu,4:vSummary,5:vDone}[step]||vHome;
  view.innerHTML=v();
  ({1:bindHome,2:bindLoc,3:bindMenu,4:bindSummary,5:bindDone}[step]||(()=>{}))();
}

function openAdmin(){
  document.getElementById('app').hidden=true;
  document.getElementById('adminRoot').hidden=false;
  window.scrollTo({top:0});
  Admin.render();
}
function closeAdmin(){
  document.getElementById('adminRoot').hidden=true;
  document.getElementById('app').hidden=false;
  updateTop();render();
}

function init(){
  setTheme(localStorage.getItem('pikfood_theme')||'light');
  person=Store.person.get();
  dayKey=defaultDay();
  document.getElementById('brandLink').addEventListener('click',e=>{e.preventDefault();go(1);});
  if(Store.currentAdmin()){openAdmin();return;}
  updateTop();render();
}

window.App={init,go,render,openAdmin,closeAdmin,toggleTheme,
  get adminMode(){return !document.getElementById('adminRoot').hidden;}};
})();
