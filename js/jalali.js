/* تاریخ شمسی — مبتنی بر تقویم فارسی استاندارد مرورگر */
(function(){
'use strict';
const WEEK=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
const MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const DOW=['ش','ی','د','س','چ','پ','ج'];

const fmt=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Tehran'});

function fa(s){return String(s).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);}
function en(s){return String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));}
function pad(n){return String(n).padStart(2,'0');}

function parts(date){
  const p={};
  for(const x of fmt.formatToParts(date)) p[x.type]=x.value;
  return {y:+p.year,m:+p.month,d:+p.day};
}
function key(date){const p=parts(date);return `${p.y}-${pad(p.m)}-${pad(p.d)}`;}
function todayKey(){return key(new Date());}
function split(k){const a=k.split('-');return {y:+a[0],m:+a[1],d:+a[2]};}

function g(k){
  const t=split(k);
  let d=new Date(); d.setHours(12,0,0,0);
  let c=parts(d);
  let diff=(t.y-c.y)*365+(t.m-c.m)*30+(t.d-c.d);
  d.setDate(d.getDate()+diff);
  for(let i=0;i<800;i++){
    c=parts(d);
    const cv=c.y*10000+c.m*100+c.d, tv=t.y*10000+t.m*100+t.d;
    if(cv===tv) return d;
    d.setDate(d.getDate()+(tv>cv?1:-1));
  }
  return d;
}
function add(k,n){const d=g(k);d.setDate(d.getDate()+n);return key(d);}
function weekday(k){return WEEK[g(k).getDay()];}
function isPast(k){return k<todayKey();}
function fmtShort(k){const p=split(k);return fa(p.d)+' '+MONTHS[p.m-1];}
function fmtFull(k){const p=split(k);return weekday(k)+' '+fa(p.d)+' '+MONTHS[p.m-1]+' '+fa(p.y);}
function monthTitle(y,m){return MONTHS[m-1]+' '+fa(y);}

/* تقویم بازشو */
function picker(anchor,{current,onPick,disablePast,minYearOffset=-8,maxYearOffset=8}={}){
  document.querySelectorAll('.jcal').forEach(e=>e.remove());
  const cur=current?split(current):parts(new Date());
  let vy=cur.y,vm=cur.m,sel=current||null;
  const pop=document.createElement('div');pop.className='jcal';
  document.body.appendChild(pop);

  function close(){pop.remove();document.removeEventListener('mousedown',out,true);document.removeEventListener('keydown',escKey,true);}
  function out(e){if(!pop.contains(e.target)&&e.target!==anchor&&!anchor.contains(e.target))close();}
  function escKey(e){if(e.key==='Escape')close();}

  function draw(){
    const first=g(`${vy}-${pad(vm)}-1`);
    let lead=(first.getDay()+1)%7;
    const cells=[];
    let dnum=1;
    for(let i=0;i<42;i++){
      if(i<lead){cells.push(null);continue;}
      const kk=key(new Date(first.getFullYear(),first.getMonth(),first.getDate()+dnum));
      const p=split(kk);
      if(p.m!==vm||p.y!==vy){cells.push(null);continue;}
      cells.push(kk);dnum++;
    }
    const tK=todayKey();
    let h=`<div class="jc-head"><button type="button" class="jc-nav" data-nav="-1" aria-label="ماه قبل">${'‹'}</button><span class="jc-title">${monthTitle(vy,vm)}</span><button type="button" class="jc-nav" data-nav="1" aria-label="ماه بعد">${'›'}</button></div>`;
    h+='<div class="jc-grid">';
    for(const w of DOW) h+=`<span class="jc-dow">${w}</span>`;
    for(const c of cells){
      if(!c){h+='<span></span>';continue;}
      const cls=['jc-day'];
      if(c===tK)cls.push('today');
      if(c===sel)cls.push('sel');
      if(disablePast&&isPast(c))cls.push('dis');
      h+=`<button type="button" class="${cls.join(' ')}" data-k="${c}">${fa(split(c).d)}</button>`;
    }
    h+='</div>';
    pop.innerHTML=h;
    pop.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{
      vm+=+b.dataset.nav;
      if(vm>12){vm=1;vy++;} if(vm<1){vm=12;vy--;}
      draw();
    }));
    pop.querySelectorAll('.jc-day:not(.dis)').forEach(b=>b.addEventListener('click',()=>{close();onPick(b.dataset.k);}));
  }
  draw();
  const r=anchor.getBoundingClientRect();
  if(window.innerWidth<540){pop.classList.add('sheet');}
  else{
    pop.style.top=(r.bottom+8)+'px';
    const pw=300;
    let left=r.left+r.width-pw; if(left<8)left=8; if(left+pw>window.innerWidth-8)left=window.innerWidth-8-pw;
    pop.style.left=left+'px';
    const ph=pop.offsetHeight||360;
    if(r.bottom+8+ph>window.innerHeight-8) pop.style.top=Math.max(8,r.top-ph-8)+'px';
  }
  setTimeout(()=>{document.addEventListener('mousedown',out,true);document.addEventListener('keydown',escKey,true);},0);
  return {close};
}

/* فیلتر بازه تاریخی */
function rangeFilter(st,onChange,label){
  const wrap=document.createElement('div');wrap.className='rf';
  function draw(){
    const has=st.from||st.to;
    wrap.innerHTML=`
      <span class="rf-lb">${ICONS.icon('calendar')}${label||'بازه تاریخی:'}</span>
      <button type="button" class="rf-btn${st.from?' on':''}" data-k="from">${st.from?fmtShort(st.from):'از ابتدا'}</button>
      <span class="rf-sep">—</span>
      <button type="button" class="rf-btn${st.to?' on':''}" data-k="to">${st.to?fmtShort(st.to):'تا امروز'}</button>
      ${has?`<button type="button" class="rf-clear" data-k="c">${ICONS.icon('x')}حذف بازه</button>`
          :`<span class="rf-hint">بدون محدودیت — همه روزها</span>`}`;
    wrap.querySelectorAll('.rf-btn').forEach(b=>b.addEventListener('click',()=>{
      picker(b,{current:st[b.dataset.k],disablePast:false,onPick:v=>{
        st[b.dataset.k]=v;
        if(st.from&&st.to&&st.from>st.to){const t=st.from;st.from=st.to;st.to=t;}
        onChange&&onChange(v);
        draw();
      }});
    }));
    const c=wrap.querySelector('.rf-clear');
    if(c)c.addEventListener('click',()=>{st.from=null;st.to=null;onChange&&onChange(null);draw();});
  }
  draw();
  wrap.refresh=draw;
  return wrap;
}

window.J={fa,en,WEEK,MONTHS,parts,key,todayKey,split,g,add,weekday,isPast,fmtShort,fmtFull,monthTitle,picker,rangeFilter};
})();
