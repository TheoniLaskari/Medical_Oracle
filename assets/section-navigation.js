"use strict";
(() => {
 const panel=document.querySelector(".section-nav");if(!panel)return;
 const items=[...panel.querySelectorAll("nav a")].map(link=>({link,target:document.getElementById(link.hash.slice(1))})).filter(x=>x.target);
 if(!items.length)return;
 const narrow=matchMedia("(max-width:1030px)");
 function responsive(){panel.open=!narrow.matches;}
 responsive();narrow.addEventListener("change",responsive);
 let pending=false;
 function active(){
   pending=false;const header=document.querySelector(".header");const offset=(header?header.getBoundingClientRect().height:80)+105;
   let current=items[0];for(const item of items){if(item.target.getBoundingClientRect().top<=offset)current=item;else break;}
   if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)current=items[items.length-1];
   items.forEach(item=>{if(item===current)item.link.setAttribute("aria-current","location");else item.link.removeAttribute("aria-current");});
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(active);}}
 window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);window.addEventListener("hashchange",schedule);
 items.forEach(({link})=>link.addEventListener("click",()=>{if(narrow.matches)panel.open=false; schedule();}));
 schedule();
})();