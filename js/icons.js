/* آیکون‌های خطی سامانه — SVG اختصاصی */
(function(){
'use strict';
const P={
  factory:'<path d="M2.5 20.5v-11l5.5 3.5V9.5l5.5 3.5V9.5l5.5 3.5v7.5z"/><path d="M2.5 20.5h19"/><path d="M6 16.5h2M11 16.5h2M16 16.5h2"/>',
  tent:'<path d="M12 4 2.5 20h19L12 4z"/><path d="M9.5 20c.5-3 1.9-5 2.5-5s2 2 2.5 5"/>',
  office:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h.01M13 7h.01M15 7h.01M9 11h.01M13 11h.01M15 11h.01M9 15h.01M13 15h.01M15 15h.01M10 21v-3.5h4V21"/>',
  drop:'<path d="M12 3.5S6.5 9.5 6.5 13.5a5.5 5.5 0 0 0 11 0C17.5 9.5 12 3.5 12 3.5z"/><path d="M9.5 13.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  box:'<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
  moon:'<path d="M20 13.5A8 8 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5z"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  logout:'<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M9 8l-4 4 4 4M5 12h11"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.5 3.6-5 7-5s6.2 1.5 7 5"/>',
  users:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.7-3 3-4.5 5.5-4.5s4.8 1.5 5.5 4.5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17 14.7c2 .6 3.3 1.9 3.8 4.3"/>',
  shield:'<path d="M12 3 5 5.5v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10v-5L12 3z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/>',
  key:'<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M15.5 7.5l2.5 2.5M13 10l2 2"/>',
  chevL:'<path d="M14 6l-6 6 6 6"/>',
  chevR:'<path d="M10 6l6 6-6 6"/>',
  chevD:'<path d="M6 9.5l6 6 6-6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkC:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
  edit:'<path d="M4 20h4L20 8l-4-4L4 16v4z"/><path d="M13 7l4 4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  calendar:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  chart:'<path d="M4 20h16"/><rect x="6" y="12" width="3.5" height="8" rx="1"/><rect x="11" y="7" width="3.5" height="13" rx="1"/><rect x="16" y="10" width="3.5" height="10" rx="1"/>',
  gauge:'<path d="M5 18.5a8.5 8.5 0 1 1 14 0"/><path d="M12 13.5 16 9"/><circle cx="12" cy="14" r="1.5"/><path d="M5 18.5h14"/>',
  sliders:'<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="8" cy="17" r="1.8"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
  filter:'<path d="M4 5h16l-6.2 7.2V19l-3.6 2v-8.8L4 5z"/>',
  alert:'<path d="M12 3.5 2.5 20h19L12 3.5z"/><path d="M12 9.5v5M12 17.5h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v4h-4"/>',
  activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  utensils:'<path d="M6.5 3v6a2.5 2.5 0 0 0 5 0V3M9 3v18"/><path d="M17.5 12c-1.7 0-3-1.6-3-3.6S15.8 4.4 17.5 3.4c1.7 1 3 3 3 5s-1.3 3.6-3 3.6zM17.5 12v9"/>',
  download:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19h14"/>',
  home:'<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4v-8.5z"/>',
  message:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-13z"/>',
  database:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6"/><path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3"/>',
  back:'<path d="M20 12H4M10 6l-6 6 6 6"/>',
  forward:'<path d="M4 12h16M14 6l6 6-6 6"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  pin:'<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  dot:'<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
};

let logoSeq=0;
function logo(cls){
  const id='lg'+(++logoSeq);
  return `<svg class="logo ${cls||''}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#13324b"/>
    <circle cx="24" cy="24" r="14.5" fill="#fff"/>
    <path d="M24 12.5c3.6 4.6 6.2 7.3 6.2 10.8a6.2 6.2 0 1 1-12.4 0c0-3.5 2.6-6.2 6.2-10.8z" fill="url(#${id})"/>
    <path d="M18 27.5c1.9-2 4-2.9 6-2.9s4.1.9 6 2.9" stroke="#2f7fd6" stroke-width="1.7" stroke-linecap="round"/>
    <defs><linearGradient id="${id}" x1="24" y1="12" x2="24" y2="30" gradientUnits="userSpaceOnUse">
      <stop stop-color="#2aa06d"/><stop offset="1" stop-color="#0d6b52"/></linearGradient></defs>
  </svg>`;
}

function icon(name,cls){
  return `<svg class="ic ${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]||''}</svg>`;
}

window.ICONS={icon,logo};
})();
