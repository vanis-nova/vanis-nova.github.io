'use strict';
(()=>{
const el=id=>document.getElementById(id);let elapsed=0,runAt=null,started=false,stage=null,stageAt=null,logs=[];
const eventDefs={
 'lawyer-call':{label:'Запрос госадвоката',limit:300,pause:false,ref:'ПК 21 ч.3'},
 'lawyer-reply':{label:'Адвокат ответил / ожидание',limit:600,pause:true,ref:'ПК 21 ч.3'},
 'lawyer-arrived':{label:'Адвокат прибыл / разбирательство',limit:0,pause:true,ref:'ПК 21 ч.5'},
 'confidential':{label:'Конфиденциальная беседа',limit:600,pause:true,ref:'ПК 27 ч.1 д'},
 'interview':{label:'Допрос',limit:2700,pause:true,ref:'ПК 48; 25 ч.2'},
 'phone':{label:'Телефонный звонок',limit:180,pause:false,ref:'ПК 21 ч.6'},
 'prosecutor':{label:'Ожидание ответа ОГП / руководства',limit:900,pause:true,ref:'ПК 24; при ответе прокурора пауза до приезда'},
 'search':{label:'Обыск имущества',limit:0,pause:true,ref:'ПК 25 ч.2'}
};
const fmt=s=>String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')+':'+String(Math.floor(Math.max(0,s))%60).padStart(2,'0');
const now=()=>Date.now()/1000;const actual=()=>elapsed+(runAt===null?0:now()-runAt);
function stop(){if(runAt!==null){elapsed=actual();runAt=null}}
function start(){if(runAt===null){runAt=now();started=true}}
function log(t){logs.unshift(new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' · '+t);logs=logs.slice(0,40);let h=el('event-log');h.replaceChildren(...logs.map(s=>{let li=document.createElement('li');li.textContent=s;return li}))}
function update(){const a=actual();el('helper-clock').innerHTML=fmt(a)+' <span>/ 60:00</span>';el('helper-state').textContent=!started?'Не запущен':runAt===null?'Приостановлен (проверь основание)':'Время идёт';el('helper-limit').hidden=a<3600;el('phase-name').textContent=stage?stage.label:'Этап не начат';const b=stage?now()-stageAt:0;el('phase-clock').textContent=fmt(b)+(stage?.limit?' / '+fmt(stage.limit):'');el('phase-status').textContent=stage?(stage.ref+(stage.limit&&b>=stage.limit?' · Достигнут срок; проверь дальнейший порядок.':'')):'Используй кнопки ниже, когда событие действительно произошло.';el('mini-clock').textContent=fmt(a)+' / 60:00'+(runAt===null?' · пауза':'');el('mini-phase').textContent=stage?stage.label+' · '+fmt(b)+(stage.limit?' / '+fmt(stage.limit):''):'Нет этапа';el('phase-end').disabled=!stage&&runAt!==null}
function setEvent(key){if(!started){flash('Сначала запусти процессуальный таймер');return}if(stage)log('Окончен: '+stage.label);stage=eventDefs[key];stageAt=now();if(stage.pause)stop();log(stage.label+(stage.pause?' · процессуальное время на паузе':' · без автоматической паузы'));update()}
function endEvent(){if(stage)log('Окончен: '+stage.label);stage=null;stageAt=null;if(started){start();log('Процессуальное время возобновлено')}update()}
function showHelper(open=true){el('helper-body').hidden=!open;el('helper-toggle').textContent=open?'Свернуть':'Открыть';el('helper-toggle').setAttribute('aria-expanded',open)}
el('helper-toggle').onclick=()=>showHelper(el('helper-body').hidden);
el('quick-helper').onclick=()=>showHelper(true);
el('helper-checklist').onclick=()=>{openSteps(true);window.navigate?window.navigate('detention'):el('detention').scrollIntoView({block:'start'})};
el('helper-start').onclick=()=>{if(stage?.pause){flash('Заверши текущий этап перед возобновлением');return}start();log('Запущено процессуальное время');update()};
el('helper-pause').onclick=()=>{if(!started)return;stop();log('Ручная пауза — проверить основание ПК 25');update()};
el('helper-reset').onclick=()=>{if(!confirm('Сбросить таймер и журнал текущего задержания?'))return;elapsed=0;runAt=null;started=false;stage=null;stageAt=null;logs=[];el('event-log').innerHTML='<li>Нет записей.</li>';update()};
document.querySelectorAll('[data-event]').forEach(x=>x.onclick=()=>setEvent(x.dataset.event));
el('phase-end').onclick=endEvent;el('mini-end').onclick=endEvent;
el('helper-hud').onchange=e=>el('helper-mini').hidden=!e.target.checked;
el('mini-close').onclick=()=>{el('helper-mini').hidden=true;el('helper-hud').checked=false};
setInterval(update,500);update();
})();
