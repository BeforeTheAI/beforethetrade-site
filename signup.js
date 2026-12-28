/* Free 7-day course sign-up: goes to the same list as free.beforethetrade.com */
(function(){
 'use strict';
 var ENDPOINT='https://script.google.com/macros/s/AKfycbwxZamp1yyyJY3cIsv75ue1ZaXGPOrernw5LNVe5iRDvc6sMRe-GYqYYHAQ27QekqIYjQ/exec';
 document.querySelectorAll('[data-signup]').forEach(function(f){f.addEventListener('submit',function(ev){ev.preventDefault();
  var n=f.elements.name.value.trim(),m=f.elements.email.value.trim(),err=f.querySelector('.err'),b=f.querySelector('button'),label=b.textContent;err.textContent='';
  if(f.elements.website.value)return;
  if(!n){err.textContent='Enter your first name.';f.elements.name.focus();return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){err.textContent='Enter a full email address, like you@email.com.';f.elements.email.focus();return;}
  b.disabled=true;b.textContent='Sending';
  fetch(ENDPOINT,{method:'POST',mode:'no-cors',body:new URLSearchParams({name:n.slice(0,60),email:m.slice(0,120),src:'bttsite'})}).then(function(){f.hidden=true;f.parentNode.querySelector('.done').hidden=false;})
  .catch(function(){b.disabled=false;b.textContent=label;err.textContent="That didn't go through. Check your connection and try again.";});});});
})();
