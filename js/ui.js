/* اجزای مشترک رابط کاربری — پیام، مودال، نمودار */
(function(){
'use strict';

/* پیام شناور */
function toast(msg,type){
  const host=document.getElementById('toastHost');
  const t=document.createElement('div');
  t.className='toast '+(type||'');
  t.innerHTML=msg;
  host.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('in'));
  setTimeout(()=>{t.classList.remove('in');setTimeout(()=>t.remove(),260);},3200);
}

/* مودال */
function modal(inner,opts){
  opts=opts||{};
  const host=document.getElementById('modalHost');
  const ov=document.createElement('div');
  ov.className='modal-ov';
  ov.innerHTML=`<div class="modal ${opts.wide?'wide':''} ${opts.cls||''}">
    ${opts.title?`<div class="modal-head"><div class="modal-tt">${opts.titleIcon?ICONS.icon(opts.titleIcon):''}<div><div class="modal-title">${opts.title}</div>${opts.sub?`<div class="modal-sub">${opts.sub}</div>`:''}</div></div><button type="button" class="modal-x" aria-label="بستن">${ICONS.icon('x')}</button></div>`:''}
    <div class="modal-body">${inner}</div>
  </div>`;
  host.appendChild(ov);
  requestAnimationFrame(()=>ov.classList.add('in'));
  function close(){ov.classList.remove('in');setTimeout(()=>ov.remove(),200);document.removeEventListener('keydown',esc);}
  function esc(e){if(e.key==='Escape')close();}
  ov.addEventListener('mousedown',e=>{if(e.target===ov)close();});
  const x=ov.querySelector('.modal-x'); if(x)x.addEventListener('click',close);
  document.addEventListener('keydown',esc);
  return {el:ov,close};
}

/* تأییدیه */
function confirmDlg(msg,opts){
  opts=opts||{};
  return new Promise(res=>{
    const m=modal(`
      <div class="cfm">
        <div class="cfm-ic ${opts.danger?'danger':''}">${ICONS.icon(opts.danger?'alert':'info')}</div>
        <div class="cfm-title">${opts.title||'تأیید عملیات'}</div>
        <div class="cfm-msg">${msg}</div>
        <div class="cfm-actions">
          <button type="button" class="btn ghost" data-a="no">انصراف</button>
          <button type="button" class="btn ${opts.danger?'danger':'primary'}" data-a="yes">${opts.okText||'تأیید'}</button>
        </div>
      </div>`,{cls:'sm'});
    m.el.querySelector('[data-a=no]').addEventListener('click',()=>{m.close();res(false);});
    m.el.querySelector('[data-a=yes]').addEventListener('click',()=>{m.close();res(true);});
  });
}

/* نمودار ستونی انباشته */
function stackedBars(items){
  const w=780,h=240,pad={t:26,b:34,l:14,r:44};
  const n=Math.max(items.length,1);
  const innerW=w-pad.l-pad.r, innerH=h-pad.t-pad.b;
  const max=Math.max(1,...items.map(i=>i.l+i.d));
  const bw=Math.min(44,innerW/n*0.5);
  let s='';
  for(let gi=0;gi<=4;gi++){
    const y=pad.t+innerH*gi/4;
    s+=`<line x1="${pad.l}" y1="${y}" x2="${w-pad.r}" y2="${y}" class="cg"/><text x="${w-pad.r+8}" y="${y+4}" class="cg-t">${J.fa(Math.round(max*(4-gi)/4))}</text>`;
  }
  items.forEach((it,i)=>{
    const cx=pad.l+innerW*(i+.5)/n;
    const hl=innerH*it.l/max, hd=innerH*it.d/max;
    const base=pad.t+innerH;
    if(hd>0)s+=`<rect x="${(cx-bw/2).toFixed(1)}" y="${(base-hl-hd).toFixed(1)}" width="${bw}" height="${hd.toFixed(1)}" rx="3" class="bar-d"/>`;
    if(hl>0)s+=`<rect x="${(cx-bw/2).toFixed(1)}" y="${(base-hl).toFixed(1)}" width="${bw}" height="${hl.toFixed(1)}" rx="3" class="bar-l"/>`;
    if(it.l+it.d>0)s+=`<text x="${cx.toFixed(1)}" y="${(base-hl-hd-7).toFixed(1)}" class="bv">${J.fa(it.l+it.d)}</text>`;
    s+=`<text x="${cx.toFixed(1)}" y="${h-10}" class="bx">${it.label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
}

/* نمودار دونات */
function donut(a,b,la,lb){
  const R=52,C=2*Math.PI*R,t=a+b;
  const fa1=t?a/t*C:0, fb1=t?b/t*C:0;
  return `<svg viewBox="0 0 160 160" class="chart donut">
    <circle cx="80" cy="80" r="${R}" fill="none" stroke="var(--line)" stroke-width="16"/>
    <circle cx="80" cy="80" r="${R}" fill="none" class="dn-l" stroke-dasharray="${fa1.toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(C*.25).toFixed(1)}" stroke-width="16" stroke-linecap="butt"/>
    <circle cx="80" cy="80" r="${R}" fill="none" class="dn-d" stroke-dasharray="${fb1.toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(C*.25-fa1).toFixed(1)}" stroke-width="16" stroke-linecap="butt"/>
    <text x="80" y="74" text-anchor="middle" class="dn-v">${J.fa(t)}</text>
    <text x="80" y="96" text-anchor="middle" class="dn-c">کل پرس</text>
  </svg>
  <div class="dn-lg">
    <span><i class="lg l"></i>${la} — ${J.fa(a)}</span>
    <span><i class="lg d"></i>${lb} — ${J.fa(b)}</span>
  </div>`;
}

/* میله‌های ریز برای کارت‌های آمار */
function spark(vals){
  if(!vals.length)return '';
  const w=90,h=30,max=Math.max(1,...vals);
  let s='';
  const bw=Math.max(4,(w-4)/vals.length-3);
  vals.forEach((v,i)=>{
    const bh=Math.max(2,h*v/max);
    s+=`<rect x="${(w-4-(bw+3)*(vals.length-i)+3).toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" class="sp"/>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" class="spark">${s}</svg>`;
}

/* درصد افقی */
function meter(v,total,cls){
  const p=total?Math.round(v/total*100):0;
  return `<div class="meter"><i class="${cls||''}" style="width:${p}%"></i><b>${J.fa(p)}٪</b></div>`;
}

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

window.UI={toast,modal,confirmDlg,stackedBars,donut,spark,meter,esc};
})();
