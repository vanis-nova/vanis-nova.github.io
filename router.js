'use strict';
const pages=['home','detention','helper','calculator','catalog','academy','departments','sources'];
function activePage(){let id=location.hash.slice(1).split(':')[0];return pages.includes(id)?id:'home'}
function displayPage(id,scroll=true){if(!pages.includes(id))id='home';for(const p of pages){document.getElementById(p).hidden=p!==id}document.getElementById('home-shortcuts').hidden=id!=='home';document.querySelectorAll('.topbar nav a').forEach(a=>{let on=a.getAttribute('href')==='#'+id;a.classList.toggle('nav-active',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});if(scroll)window.scrollTo({top:0,behavior:'auto'});}
function navigate(id){if(!pages.includes(id))id='home';if(location.hash!=='#'+id)history.pushState(null,'','#'+id);displayPage(id)}
window.navigate=navigate;
window.addEventListener('hashchange',()=>displayPage(activePage()));
window.addEventListener('popstate',()=>displayPage(activePage()));
document.querySelectorAll('a[href^="#"]').forEach(a=>{let href=a.getAttribute('href').slice(1);if(pages.includes(href)||href==='top'){a.addEventListener('click',e=>{if(e.defaultPrevented)return;e.preventDefault();navigate(href==='top'?'home':href)})}});
displayPage(activePage(),false);
