/* Personal theme settings. No account data or shared state is modified. */
(function(){
  'use strict';
  const names={command:'Оперативный штаб',night:'Ночная смена',portal:'Правовой портал'};
  const colors={command:'#0c1421',night:'#12151b',portal:'#f4f6fb'};
  const buttons=[...document.querySelectorAll('[data-theme-choice]')];
  const trigger=document.getElementById('theme-trigger'), options=document.getElementById('theme-options');
  const root=document.documentElement;
  function setTheme(t,save=true){
    if(!Object.hasOwn(names,t))t='night';
    root.dataset.theme=t;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.themeChoice===t));
    trigger.title='Оформление: '+names[t];
    trigger.setAttribute('aria-label','Изменить оформление: '+names[t]);
    document.querySelector('meta[name=theme-color]').setAttribute('content',colors[t]);
    if(save){try{localStorage.setItem('lspd-theme-v1',t)}catch{}}
  }
  function toggle(open,focus=false){
    options.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
    if(open&&focus)(buttons.find(b=>b.getAttribute('aria-pressed')==='true')||buttons[0]).focus();
  }
  setTheme(root.dataset.theme,false);
  trigger.addEventListener('click',()=>toggle(options.hidden,true));
  buttons.forEach(b=>b.addEventListener('click',()=>{setTheme(b.dataset.themeChoice);toggle(false);trigger.focus()}));
  document.addEventListener('pointerdown',e=>{if(!options.hidden&&!e.target.closest('.theme-control'))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!options.hidden){toggle(false);trigger.focus();e.stopPropagation()}});
  const search=document.getElementById('home-search');
  search.addEventListener('submit',e=>{e.preventDefault();goSearch(document.getElementById('home-query').value.trim())});
  window.addEventListener('storage',e=>{if(e.key==='lspd-theme-v1'&&e.newValue)setTheme(e.newValue,false)});
})();
