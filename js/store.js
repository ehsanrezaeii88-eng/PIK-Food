/* لایه داده — ذخیره‌سازی محلی مرورگر */
(function(){
'use strict';
const KEY='pikfood_db_v1', AKEY='pikfood_admin_session', PKEY='pikfood_person';

const LOCATIONS=[
  {id:'calaser', name:'کلاسر',      sub:'تأسیسات کلیدی کلاسر',        icon:'factory', tone:'amber'},
  {id:'camp',    name:'کمپ یاران',  sub:'اقامتگاه میدان نفتی یاران',   icon:'tent',    tone:'teal'},
  {id:'ahvaz',   name:'دفتر اهواز', sub:'ساختمان مرکزی اهواز',        icon:'office',  tone:'blue'},
  {id:'south',   name:'یاران جنوبی',sub:'سایت جنوبی میدان',           icon:'drop',    tone:'rose'},
  {id:'store',   name:'انبار یاران',sub:'انبار و پشتیبانی عملیات',    icon:'box',     tone:'violet'},
];

const PERMS=[
  {id:'menu',     label:'مدیریت منوی غذا'},
  {id:'orders',   label:'مدیریت سفارش‌ها'},
  {id:'feedback', label:'مدیریت وضعیت دریافت'},
  {id:'admins',   label:'مدیریت مدیران و دسترسی‌ها'},
];

function lcg(seed){let s=seed;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};}

const SEED_MENU=[ /* [فاصله از امروز، ناهار، شام] */
  [-3,['چلوکباب میکس','چلوخورشت قرمه‌سبزی','مرغ آب‌پز'],['ناگت مرغ','سالاد الویه']],
  [-2,['سبزی‌پلو با ماهی شوریده','چلوخورشت قیمه بادمجان','ماهی کبابی'],['کوفته تبریزی','جوجه چینی']],
  [-1,['چلوکباب کوبیده','چلوخورشت فسنجان','کوفته تبریزی'],['تاس‌کباب','خوراک جوجه‌کباب']],
  [0,['سبزی‌پلو با گوشت گوسفندی','چلوخورشت قیمه آلو','خوراک شنیتسل'],['بال و کتف زغالی','خوراک کوفته‌ریزه']],
  [1,['زرشک‌پلو با مرغ','چلوخورشت قیمه بادمجان','خوراک جوجه'],['اسنک فیله مرغ','خوراک قارچ و گوشت']],
  [2,['استامبولی پلو','چلوخورشت قلیه ماهی','گوشت آب‌پز'],['کوکو سیب‌زمینی','پیتزا قارچ و گوشت']],
  [3,['ته‌چین مرغ','چلوخورشت قرمه‌سبزی','میگو کبابی'],['کباب تابه‌ای','سالاد الویه']],
  [4,['چلوکباب کوبیده','چلوخورشت قیمه بادمجان','مرغ آب‌پز'],['کشک و بادمجان','خوراک جوجه']],
];

const PPL=[
  [10234,'علی','محمدی'],[10241,'رضا','احمدی'],[10312,'مریم','صالحی'],[10256,'حسین','کریمی'],
  [10388,'سمانه','نوروزی'],[10405,'مهدی','دلفارد'],[10277,'زهرا','حیدری'],[10512,'امین','عباسی'],
  [10321,'فاطمه','بهرامی'],[10468,'کیان','مرادی'],
];

function seed(){
  const T=J.todayKey();
  const db={v:1,seq:0,menu:[],orders:[],admins:[],activity:[],sel:{}};
  const menuBy={};
  for(const [off,lunch,dinner] of SEED_MENU){
    const k=J.add(T,off);
    const day={key:k,lunch:[...lunch],dinner:[...dinner],published:true};
    db.menu.push(day); menuBy[off]=day;
  }
  db.menu.sort((a,b)=>a.key<b.key?-1:1);

  db.admins=[
    {id:1,fullName:'مدیر ارشد سامانه',username:'admin',password:'pik1405',role:'super',perms:[]},
    {id:2,fullName:'مدیر واحد کلاسر',username:'kelaser',password:'kelaser123',role:'manager',perms:['orders','feedback']},
  ];

  const rnd=lcg(14050918);
  const counts=[[-3,12],[-2,14],[-1,11],[0,9],[1,6],[2,4]];
  for(const [off,cnt] of counts){
    const day=menuBy[off], k=day.key;
    const gd=J.g(k);
    for(let i=0;i<cnt;i++){
      const p=PPL[Math.floor(rnd()*PPL.length)];
      const loc=LOCATIONS[Math.floor(rnd()*LOCATIONS.length)];
      const meal=rnd()<.62?'lunch':'dinner';
      const list=day[meal];
      const dish=list[Math.floor(rnd()*list.length)];
      const at=new Date(gd.getFullYear(),gd.getMonth(),gd.getDate(),10+Math.floor(rnd()*2),Math.floor(rnd()*60)).getTime();
      const o={id:++db.seq,pid:String(p[0]),fn:p[1],ln:p[2],loc:loc.id,key:k,meal,dish,at,feedback:null};
      if(off<0&&rnd()<.55) o.feedback={status:rnd()<.8?'ok':'issue',at:at+3600e3*(2+rnd()*4)};
      db.orders.push(o);
    }
  }

  const log=(at,who,action,detail)=>db.activity.push({id:db.activity.length+1,at,who,action,detail});
  const now=Date.now();
  log(now-86400e3*6,'مدیر ارشد','ورود به پنل مدیریت','ورود موفق از مرورگر سازمانی');
  log(now-86400e3*5,'مدیر ارشد','ثبت منو','به‌روزرسانی منوی ناهار و شام هفته جاری');
  log(now-86400e3*4,'مدیر واحد کلاسر','ورود به پنل مدیریت','ورود موفق');
  log(now-86400e3*3,'مدیر واحد کلاسر','ثبت وضعیت دریافت','به‌روزرسانی وضعیت ۳ سفارش لوکیشن کلاسر');
  log(now-86400e3*2,'مدیر ارشد','مدیریت مدیران','ایجاد حساب مدیر برای رستوران');
  log(now-3600e3*26,'مدیر ارشد','ورود به پنل مدیریت','ورود موفق');
  log(now-3600e3*20,'مدیر واحد کلاسر','حذف سفارش','حذف یک سفارش تکراری (شماره پرسنلی ۱۰۴۰۵)');
  log(now-3600e3*3,'مدیر ارشد','ثبت منو','افزودن غذای شام برای روز جاری');

  return db;
}

let db=null;
function load(){
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){db=JSON.parse(raw); if(db&&db.v===1)return;}
  }catch(e){}
  db=seed(); save();
}
function save(){localStorage.setItem(KEY,JSON.stringify(db));}

function log(action,detail,who){
  db.activity.unshift({id:db.activity.length+1,at:Date.now(),who:who||adminName()||'سامانه',action,detail});
  if(db.activity.length>400)db.activity.length=400;
  save();
}

/* ——— منو ——— */
const menuDays=()=>db.menu;
function findDay(key){return db.menu.find(d=>d.key===key);}
function addMenuDays(startKey,count){
  let added=0, k=startKey;
  for(let i=0;i<count;i++){
    if(!findDay(k)){db.menu.push({key:k,lunch:[],dinner:[],published:false});added++;}
    k=J.add(k,1);
  }
  db.menu.sort((a,b)=>a.key<b.key?-1:1);
  save();return added;
}
function addDish(key,meal,name){
  const d=findDay(key); if(!d||!name.trim())return false;
  d[meal].push(name.trim()); save();return true;
}
function removeDish(key,meal,idx){
  const d=findDay(key); if(!d)return;
  d[meal].splice(idx,1); save();
}
function setPublished(key,val){
  const d=findDay(key); if(!d)return;
  d.published=!!val; save();
}
function removeDay(key){
  db.menu=db.menu.filter(d=>d.key!==key); save();
}

/* ——— سفارش‌ها ——— */
const orders=()=>db.orders;
function submitOrders(person,locId,dayKey,sel){
  const made=[];
  for(const meal of ['lunch','dinner']){
    const dish=sel[meal]; if(!dish)continue;
    made.push({id:++db.seq,pid:person.pid,fn:person.fn,ln:person.ln,loc:locId,key:dayKey,meal,dish,at:Date.now(),feedback:null});
  }
  db.orders.push(...made);
  if(db.sel[person.pid])delete db.sel[person.pid][dayKey];
  save();
  log('ثبت سفارش',`${made.length} پرس برای ${J.fmtFull(dayKey)} — ${person.fn} ${person.ln}`,person.fn+' '+person.ln+' (پرسنل)');
  return made.length;
}
function removeOrder(id){
  db.orders=db.orders.filter(o=>o.id!==id); save();
}

/* ——— بازخورد / وضعیت دریافت ——— */
function setFeedback(id,status){
  const o=db.orders.find(o=>o.id===id); if(!o)return;
  o.feedback={status,at:Date.now()}; save();
}
function clearFeedback(id){
  const o=db.orders.find(o=>o.id===id); if(!o)return;
  o.feedback=null; save();
}

/* ——— انتخاب‌های کاربر ——— */
function getSel(pid){
  return (db.sel[pid]||{})[arguments[1]];
}
function daySel(pid,key){
  return (db.sel[pid]&&db.sel[pid][key])||{};
}
function setSel(pid,key,meal,dish){
  db.sel[pid]=db.sel[pid]||{};
  db.sel[pid][key]=db.sel[pid][key]||{};
  if(dish==null)delete db.sel[pid][key][meal]; else db.sel[pid][key][meal]=dish;
  save();
}
function clearDaySel(pid,key){
  if(db.sel[pid])delete db.sel[pid][key]; save();
}

/* ——— مدیران ——— */
const admins=()=>db.admins;
function adminName(){
  const a=currentAdmin(); return a?a.fullName:null;
}
function currentAdmin(){
  const id=+localStorage.getItem(AKEY)||0;
  return db.admins.find(a=>a.id===id)||null;
}
function checkAdmin(u,p){
  u=String(u||'').trim().toLowerCase(); p=String(p||'');
  return db.admins.find(a=>a.username.toLowerCase()===u&&a.password===p)||null;
}
function loginAdmin(id){localStorage.setItem(AKEY,String(id));}
function logoutAdmin(){localStorage.removeItem(AKEY);}
function addAdmin(data){
  const a={id:++db.seq,fullName:data.fullName.trim(),username:data.username.trim(),password:data.password,role:data.role,perms:data.role==='super'?[]:[...(data.perms||[])]};
  db.admins.push(a); save(); return a;
}
function removeAdmin(id){
  db.admins=db.admins.filter(a=>a.id!==id); save();
}

/* ——— گزارش فعالیت ——— */
const activity=()=>db.activity;
function clearActivity(){db.activity=[];save();}

load();

window.Store={
  LOCATIONS,PERMS,
  menuDays,findDay,addMenuDays,addDish,removeDish,setPublished,removeDay,
  orders,submitOrders,removeOrder,
  setFeedback,clearFeedback,
  getSel,daySel,setSel,clearDaySel,
  admins,currentAdmin,checkAdmin,loginAdmin,logoutAdmin,addAdmin,removeAdmin,adminName,
  activity,log,clearActivity,
  person:{
    get(){try{return JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){return null}},
    set(p){localStorage.setItem(PKEY,JSON.stringify(p))},
    clear(){localStorage.removeItem(PKEY)},
  },
};
})();
