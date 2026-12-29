/* Sign-up forms: the free 7-day course (same list as free.beforethetrade.com) and, with data-list="news", the Sunday newsletter */
(function(){
 'use strict';
 var ENDPOINT='https://beforetheai-signup.superflyjoshua.workers.dev/';
 var KEY='0x4AAAAAAHGbVW0mBXJIVNZ2',loading;
 function bots(){return window.turnstile?Promise.resolve(window.turnstile):loading||(loading=new Promise(function(ok,no){window.onTurnstile=function(){ok(window.turnstile);};var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstile&render=explicit';s.async=true;s.onerror=function(){loading=null;no(new Error('bot'));};document.head.appendChild(s);}));}
 function check(f){return bots().then(function(t){if(f.dataset.w===undefined){var d=document.createElement('div');d.style.margin='0 0 14px';f.insertBefore(d,f.querySelector('button'));f.dataset.w=t.render(d,{sitekey:KEY,appearance:'interaction-only',theme:'light',size:'flexible'});}return t;});}
 function token(f){return check(f).then(function(t){return new Promise(function(ok,no){var n=0;(function look(){var k=t.getResponse(f.dataset.w);if(k)ok(k);else if(++n>60)no(new Error('bot'));else setTimeout(look,250);})();});});}
 function fail(f,x){if(window.turnstile&&f.dataset.w!==undefined)turnstile.reset(f.dataset.w);return x.message==='bot'?"We couldn't confirm you're a person. If you see a check box, tick it and try again. If not, pause your ad blocker and reload.":"That didn't go through, so you're not signed up yet. Please try again.";}
 document.querySelectorAll('[data-signup]').forEach(function(f){f.addEventListener('focusin',function(){check(f).catch(function(){});},{once:true});f.addEventListener('submit',function(ev){ev.preventDefault();
  var n=f.elements.name.value.trim(),m=f.elements.email.value.trim(),err=f.querySelector('.err'),b=f.querySelector('button'),label=b.textContent;err.textContent='';
  if(f.elements.website.value)return;
  if(!n){err.textContent='Enter your first name.';f.elements.name.focus();return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){err.textContent='Enter a full email address, like you@email.com.';f.elements.email.focus();return;}
  b.disabled=true;b.textContent='Sending';
  token(f).then(function(k){return fetch(ENDPOINT,{method:'POST',body:new URLSearchParams({name:n.slice(0,60),email:m.slice(0,120),src:f.dataset.src?(new URLSearchParams(location.search).get('src')||f.dataset.src).replace(/[^a-z0-9_-]/gi,'').slice(0,30):'bttsite',list:f.dataset.list||'',token:k})});})
  .then(function(r){if(!r.ok)throw new Error(r.status===403?'bot':'send');f.hidden=true;f.parentNode.querySelector('.done').hidden=false;})
  .catch(function(x){b.disabled=false;b.textContent=label;err.textContent=fail(f,x);});});});
})();
