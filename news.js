/* Headlines: "3 hours ago" labels, the category filter, and a live refresh from the hourly list on joshsfinance.com.
   The page already contains the latest saved headlines, so it still works if this can't load. */
(function(){
 'use strict';
 var FEED='https://joshsfinance.com/data/news.json',LABEL={crypto:'Crypto',stocks:'Stocks',ai:'AI'};
 var all=function(s,r){return [].slice.call((r||document).querySelectorAll(s));},lists=all('[data-news]'),btns=all('[data-filter]'),pick='all';
 function times(){all('.news time,[data-last]').forEach(function(t){var m=Math.round((Date.now()-new Date(t.dateTime))/6e4);if(isNaN(m)||m<0)return;
  t.title=new Date(t.dateTime).toLocaleString();
  t.textContent=m<2?'just now':m<60?m+' minutes ago':m<120?'1 hour ago':m<1440?Math.floor(m/60)+' hours ago':m<2880?'yesterday':Math.floor(m/1440)+' days ago';});}
 function filter(){btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===pick);});if(btns.length)all('.news li').forEach(function(li){li.hidden=pick!=='all'&&li.dataset.cat!==pick;});}
 function el(tag,text,cls){var x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;}
 function row(i){var li=el('li'),a=el('a',i.title),p=el('p'),t=el('time');li.dataset.cat=i.cat;a.href=i.url;a.target='_blank';a.rel='noopener';t.dateTime=i.date;
  p.append(el('span',LABEL[i.cat],'tag '+i.cat),el('span',i.source),t);
  if(i.also&&i.also.length)p.append(el('span','Also covered by '+(i.also.length>1?i.also.slice(0,-1).join(', ')+' and '+i.also[i.also.length-1]:i.also[0])));
  li.append(a,p);return li;}
 function load(){if(document.hidden)return;fetch(FEED).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
  var ok=j.items.filter(function(i){return LABEL[i.cat]&&/^https:\/\//.test(i.url)&&i.title&&i.date;});
  lists.forEach(function(ol){if(!(j.updated>ol.dataset.updated))return;
   var got=[];ol.dataset.news.split(',').forEach(function(c){got=got.concat(ok.filter(function(i){return i.cat===c;}).slice(0,+ol.dataset.per));});
   if(got.length<3)return;got.sort(function(a,b){return b.score-a.score;});
   ol.replaceChildren.apply(ol,got.map(row));ol.dataset.updated=j.updated;});
  all('[data-last]').forEach(function(t){if(j.updated>t.dateTime)t.dateTime=j.updated;});times();filter();}).catch(function(){});}
 btns.forEach(function(b){b.addEventListener('click',function(){pick=b.dataset.filter;filter();});});
 times();load();setInterval(load,9e5);
})();
