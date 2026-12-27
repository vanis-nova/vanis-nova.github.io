(function(root,factory){if(typeof module==='object')module.exports=factory();else root.LSPDCalc=factory()})(typeof window!=='undefined'?window:globalThis,function(){
function measure(e){
 if(!e.sanction)return null;
 let s=e.sanction.replace(/,/g,'.').replace(/[–—−]/g,'-');
 let m;if(e.law==='uk'){m=s.match(/\/\s*(\d+)\s*-\s*(\d+)/);if(!m)return null;return {type:'uk',lo:+m[1],hi:+m[2],note:e.detail||''}}
 if(!['ak','dk'].includes(e.law))return null;if(/за кг/.test(s)||/\d\s*\/\s*\d/.test(s))return {type:e.law,manual:true};
 s=s.replace(/^\$ тыс\.\s*/,'');m=s.match(/^(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?/);if(!m)return {type:e.law,manual:true};return {type:e.law,lo:Math.round(+m[1]*1000),hi:Math.round(+(m[2]||m[1])*1000)}
}
function total(entries,combine=false){let uk=[],ak=[],dk=[],manual=[],stars=0;for(let e of entries){let m=measure(e);if(!m||m.manual){manual.push(e);continue}if(m.type==='uk'){uk.push(m);stars=Math.max(stars,+(e.sanction.match(/(\d)★/)?.[1]||0))}else if(m.type==='ak')ak.push(m);else dk.push(m)}
 const add=(arr,cap=Infinity)=>[Math.min(cap,arr.reduce((a,b)=>a+b.lo,0)),Math.min(cap,arr.reduce((a,b)=>a+b.hi,0))];
 const maximum=arr=>[Math.max(0,...arr.map(m=>m.lo)),Math.max(0,...arr.map(m=>m.hi))];
 // Different express jurisdictions block addition; dual jurisdiction needs actual confirmation outside calculator.
 const fixed=new Set(entries.filter(e=>e.law==='uk').map(e=>e.jur).filter(x=>x==='Ф'||x==='Р'));
 const limited=combine&&fixed.size>1;
 return {years:combine&&!limited?add(uk,10):maximum(uk),ak:add(ak),dk:add(dk,50000),stars,manual,limited,combined:combine&&!limited,criminal:uk.length>0,admin:ak.length>0,road:dk.length>0};
}
return {measure,total};
});
