(function(root,factory){if(typeof module==='object')module.exports=factory();else root.LPSDSearch=factory()})(typeof window!=='undefined'?window:globalThis,function(){
const norm=s=>String(s??'').toLowerCase().replace(/ё/g,'е').replace(/[–—−]/g,'-').replace(/\s+/g,' ').trim();
const lex=s=>norm(s).match(/[a-zа-я0-9]+(?:\.\d+)*/gi)||[];
const aliases={charter:['устав'],pk:['пк','процессуальный'],uk:['ук','уголовный'],ak:['ак','административный'],dk:['дк','дорожный'],lspd:['lspd','лспд'],inter:['взаим','юрисдикция'],warrant:['ордера','ордеры'],immunity:['иммун','неприкосновенность'],secret:['тайна'],const:['конст','конституция'],eth:['эк'],labor:['тк'],court:['судопроизводство'],emergency:['чп'],lawyer:['адвок'],fib:['fib','фиб'],usss:['usss'],ng:['ng'],prison:['кпз','bolingbroke'],sahp:['sahp','сахп'],tax:['налог'],weapon:['оружие'],media:['сми'],ems:['ems','емс'],prosecutor:['огп'],zones:['зоны'],congress:['конгресс'],gov:['gov']};
function articleNums(s){const txt=norm(s).replace(/(?:ч\.?|часть|п\.?|пункт)\s*\d+(?:-\d+)?/g,'');const expanded=txt.replace(/(\d+(?:\.\d+)+)\s*-\s*(\d+)(?![\d.])/g,(m,a,b)=>a+'-'+a.split('.').slice(0,-1).join('.')+'.'+b);const nums=new Set(expanded.match(/\d+(?:\.\d+)*/g)||[]);for(const m of expanded.matchAll(/(\d+(?:\.\d+)*)\s*-\s*(\d+(?:\.\d+)*)/g)){let a=m[1].split('.').map(Number),b=m[2].split('.').map(Number);if(a.length===b.length && a.slice(0,-1).join('.')===b.slice(0,-1).join('.') && b.at(-1)-a.at(-1)<=70){for(let i=a.at(-1);i<=b.at(-1);i++)nums.add([...a.slice(0,-1),i].join('.'))}}return nums}
function partMatch(ref,part){if(!part)return true;let matches=[...norm(ref).matchAll(/ч\.?\s*(\d+)(?:\s*[-–]\s*(\d+))?/g)];return !matches.length||matches.some(m=>+part>=+m[1]&&+part<=+(m[2]||m[1]))}
const synonyms={машина:'автомобиль транспорт тс',авто:'автомобиль транспорт тс',автомобиля:'автомобиль транспорт тс',госник:'госслужащий государственный служащий',наркота:'наркотики наркотических',наркотики:'наркотических наркотик',задержка:'задержание',угон:'завладение транспорт',розыск:'боло ориентировка',фото:'фотограф видео фиксация',видеозапись:'видеофиксация видео фиксация',адвокат:'защитник защита'};
function search(data,{query='',law='all',important=false,onlyFav=false,favs=[]}={}){
 const raw=norm(query); let terms=lex(raw.replace(/(?:ч\.?|часть)\s*\d+/g,'')); let detected=new Set();
 // Only consume unambiguous code tokens, or a full single-law query.
 for(const [id,names] of Object.entries(aliases)) for(const name of names){if(terms.includes(name)&&((name.length<=5||/^lspd|sahp|usss|fib|gov$/.test(name))||terms.length===1||terms.some(t=>/^\d/.test(t)))){if(['тайна','оружие','зоны','чп','кпз','налог','конгресс','неприкосновенность','юрисдикция'].includes(name)&&!terms.some(t=>/^\d/.test(t)))continue;detected.add(id);terms=terms.filter(t=>t!==name)}}
 const part=raw.match(/(?:ч\.?|часть)\s*(\d+)/)?.[1]; const qno=raw.match(/(?:^|\s)(\d+(?:\.\d+)+|\d+)(?=\s|$|[.,])/g)?.map(x=>x.trim())||[];
 
 terms=terms.filter(t=>!['ст','статья','статьи','часть','ч','п','пункт','кодекс','закона','закон','по','и','о','в','на','для'].includes(t));
 const nums=terms.filter(t=>/^\d+(?:\.\d+)*$/.test(t));
 const words=terms.filter(t=>!/^\d+(?:\.\d+)*$/.test(t));
 const ranks=[];const favor=new Set(favs);
 for(const e of data.entries){
  const L=data.laws.find(l=>l.id===e.law);if(law!=='all'&&e.law!==law)continue;if(detected.size&&!detected.has(e.law))continue;if(important&&!e.important)continue;if(onlyFav&&!favor.has(e.id))continue;
  const title=norm(e.title), a=articleNums(e.article);const ref=norm(e.article);const text=norm([e.title,e.detail,e.tags,e.group,L.title,L.code].join(' '));
  let score=0,ok=true;
  for(const n of nums){if(a.has(n)){score+=40;if(ref===n||ref.startsWith(n+' '))score+=20}else if([...a].some(x=>x.startsWith(n+'.'))){score+=12}else if(!detected.size&&law==='all'&&!n.includes('.')&&text.includes(n)){score+=2}else{ok=false;break}}
  if(!ok||!partMatch(e.article,part))continue;
  for(const w of words){const variants=[w,...lex(synonyms[w]||'')];let best=0;for(const z of variants){if(title.includes(z))best=Math.max(best,14);else if(text.includes(z))best=Math.max(best,7);else if(z.length>=4){let stem=z.slice(0,Math.max(4,z.length-3));if(lex(title).some(q=>q.startsWith(stem)))best=Math.max(best,5);if(lex(text).some(q=>q.startsWith(stem)))best=Math.max(best,3)}}if(!best){ok=false;break}score+=best}
  if(!ok)continue;if(part&&ref.includes('ч.'))score+=8;
  if(e.article==='Документ')score-=15; if(e.important)score+=1;
  ranks.push({e,score})
 }
 if(raw)ranks.sort((a,b)=>b.score-a.score);return ranks.map(x=>x.e)
}
return {search,norm,articleNums};
});
