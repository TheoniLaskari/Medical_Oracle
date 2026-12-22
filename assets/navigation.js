"use strict";
const button=document.querySelector(".menu-toggle");
const nav=document.querySelector("#primary-nav");
if(button&&nav){
  document.documentElement.classList.add("nav-ready");
  button.hidden=false;
  button.addEventListener("click",()=>{const open=button.getAttribute("aria-expanded")!=="true";button.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);});
  const groups=[...nav.querySelectorAll("details")];
  groups.forEach(group=>group.addEventListener("toggle",()=>{if(group.open)groups.forEach(other=>{if(other!==group&&other.open)other.open=false;});}));
  document.addEventListener("keydown",event=>{if(event.key!=="Escape")return;const opened=groups.find(group=>group.open);if(opened){opened.open=false;opened.querySelector("summary").focus();}else if(nav.classList.contains("open")){nav.classList.remove("open");button.setAttribute("aria-expanded","false");button.focus();}});
  document.addEventListener("click",event=>{if(!nav.contains(event.target)&&!button.contains(event.target))groups.forEach(group=>group.open=false);});
}

// Organization map opens the selected role activity without hiding other roles.
document.querySelectorAll('.org-branches a').forEach(link=>link.addEventListener('click',()=>{const role=document.querySelector(link.hash);if(role instanceof HTMLDetailsElement)role.open=true;}));

// Close a mobile navigation panel once a destination is chosen.
if(button&&nav){nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{if(nav.classList.contains("open")){nav.classList.remove("open");button.setAttribute("aria-expanded","false");}}));}
