// Zahnrad: Anzeige-Einstellungen für Neuland und Arcade (gemeinsam gespeichert)
(function(){
 var K='einstellungen-v1',T='sitzplan-v2',h=document.documentElement;
 function lies(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return null}}
 var SEL='.kacheln>.kachel',s=lies(K)||{},echt=window.matchMedia&&window.matchMedia.bind(window);
 if(s.ruhig&&echt)window.matchMedia=function(q){return echt(/prefers-reduced-motion/.test(q)?'all':q)};
 var neuland=location.pathname.indexOf('/arcade/')<0;
 var css=document.createElement('style');
 css.textContent='html.e-fett body *{font-weight:700!important}'
 +'html.e-ruhig *,html.e-ruhig *:before,html.e-ruhig *:after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001s!important;scroll-behavior:auto!important}'
 +'#e-inv{position:fixed;inset:-100px;background:#fff;mix-blend-mode:difference;pointer-events:none;z-index:2147483647}'
 +'html.e-mitleiste{padding-top:calc(env(safe-area-inset-top,0px) + 52px);scroll-padding-top:60px}'
 +'#e-leiste{position:fixed;top:0;left:0;right:0;display:flex;align-items:center;gap:6px;height:52px;padding:env(safe-area-inset-top,0px) 10px 0;z-index:50;font:700 18px system-ui,sans-serif;background:'+(neuland?'var(--bg,#fff);color:var(--ink,#111);border-bottom:1px solid var(--line,#ddd)':'#2b1a6b;color:#fff')+'}'
 +(neuland?'a.zurueck[href="index.html"]{display:none}':'')+'#e-titel{margin-right:auto;color:inherit;text-decoration:none;padding:8px 2px}'
 +'#e-leiste>button{position:relative!important;inset:auto!important;margin:0!important;width:44px;height:44px;flex:none}'
 +'#e-knopf{font-size:22px;background:none;border:0;padding:0;cursor:pointer}'
 +'#e-box{border:0;border-radius:16px;padding:16px;width:min(320px,86vw);background:#fff;color:#1d1640;font:16px/1.4 system-ui,sans-serif}#e-box::backdrop{background:rgba(0,0,0,.4)}'
 +'#e-box h2{margin:0 0 8px;font-size:20px}#e-box p{margin:12px 0 4px}#e-box button{font:inherit;color:inherit;background:#eee;border:2px solid transparent;border-radius:10px;padding:8px 10px;margin:0 4px 4px 0}#e-box button[aria-pressed=true]{border-color:#2b6a4d;background:#dff1e7}';
 css.textContent+='@keyframes e-rein{from{opacity:0;transform:translateY(12px)}}'
 +SEL+'{animation:e-rein .25s ease-out backwards;transition:transform .12s}'
 +[2,3,4,5,6,7].map(function(n){return SEL+':nth-child('+n+'){animation-delay:'+(n-1)*0.05+'s}'}).join('')
 +SEL+':active{transform:scale(.95)}'
 +'html.e-deko '+SEL+'{animation:none;transition:none;transform:none}'
 +'@media (prefers-reduced-motion:reduce){'+SEL+'{animation:none;transition:none}'+SEL+':active{transform:none}}';
 document.addEventListener('touchstart',function(){},{passive:true});
 css.textContent+='html,body{touch-action:pan-x pan-y}input,select,textarea{font-size:max(16px,1em)!important}';
 document.addEventListener('gesturestart',function(e){e.preventDefault()});
 h.appendChild(css);
 var G=[['groesse','Textgröße',[[0.9,'Klein'],[1,'Normal'],[1.15,'Groß'],[1.3,'Sehr groß']],1],
  ['fett','Schrift',[[0,'Normal'],[1,'Fett']],0],
  ['kontrast','Kontrast',[[0,'Wie Gerät'],[1,'Hoch']],0],
  ['invers','Farben umkehren',[[0,'Aus'],[1,'An']],0],
  ['ruhig','Bewegung reduzieren',[[0,'Wie Gerät'],['etwas','Etwas'],[1,'Alles aus']],0]];
 if(neuland)G.unshift(['theme','Dunkelmodus',[['auto','Wie Gerät'],['light','Hell'],['dark','Dunkel']],'auto']);
 function wert(g){if(g[0]==='ruhig')return s.ruhig?1:s.deko?'etwas':0;if(g[0]==='theme'){var t=(lies(T)||{}).theme;return t==='light'||t==='dark'?t:'auto'}return s[g[0]]===undefined?g[3]:s[g[0]]}
 var hk='{--ink:#000!important;--muted:#000!important;--line:#000!important;--bg:#fff!important;--card:#fff!important}',dk='{--ink:#fff!important;--muted:#fff!important;--line:#fff!important;--bg:#000!important;--card:#000!important}';
 var knopf=' .go,html.e-kontrast .box button{border:3px solid #000!important}';
 css.textContent+=(neuland?'html.e-kontrast'+hk+'html.e-kontrast[data-theme=dark]'+dk+'@media (prefers-color-scheme:dark){html.e-kontrast:not([data-theme=light])'+dk+'}':'html.e-kontrast'+knopf+'html.e-kontrast .card{background:#fff!important;color:#000!important}html.e-kontrast section,html.e-kontrast section h1{text-shadow:0 0 3px rgba(0,0,0,.35)}html.e-kontrast p{opacity:1!important}');
 function anwenden(){
  h.classList.toggle('e-kontrast',!!s.kontrast||!!(echt&&echt('(prefers-contrast: more)').matches));
  h.classList.toggle('e-fett',!!s.fett);h.classList.toggle('e-ruhig',!!s.ruhig);h.classList.toggle('e-deko',!!(s.ruhig||s.deko));
  if(neuland){var t=(lies(T)||{}).theme;if(t==='light'||t==='dark')h.setAttribute('data-theme',t);else h.removeAttribute('data-theme')}
  if(!document.body)return;
  document.body.style.zoom=s.groesse&&s.groesse!==1?s.groesse:'';
  var i=document.getElementById('e-inv');
  if(s.invers&&!i){i=document.createElement('div');i.id='e-inv';i.setAttribute('aria-hidden','true');h.appendChild(i)}
  else if(!s.invers&&i)i.remove();
 }
 function setze(k,v){
  if(k==='theme'){var d=lies(T);if(!d)return;if(v==='auto')delete d.theme;else d.theme=v;try{localStorage.setItem(T,JSON.stringify(d))}catch(e){}}
  else{var neu=0;if(k==='ruhig'){var a=v===1?1:0;neu=!!s.ruhig!==!!a;s.ruhig=a;s.deko=v==='etwas'?1:0}else s[k]=v;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}if(neu){location.reload();return}}
  anwenden();
 }
 function leiste(zahn,istStart){
  var l=document.createElement('div');l.id='e-leiste';
  var t=document.createElement(istStart?'span':'a');t.id='e-titel';t.textContent=(istStart?'':'‹ ')+(neuland?'Neuland':'Arcade');if(!istStart)t.href='index.html';l.appendChild(t);
  [].forEach.call(document.querySelectorAll('button'),function(x){var c=getComputedStyle(x),r=x.getBoundingClientRect();
   if(x.id!=='themesw'&&r.width&&r.top<60&&(c.position==='fixed'||c.position==='absolute'))l.appendChild(x)});
  l.appendChild(zahn);h.appendChild(l);h.classList.add('e-mitleiste');
  if(!neuland){var q=document.querySelector('section'),c=q&&getComputedStyle(q);
   if(q&&c.backgroundImage!=='none'&&q.getBoundingClientRect().top+window.scrollY<60){var o=c.paddingTop,u='(52px + env(safe-area-inset-top,0px))';q.style.marginTop='calc(-1 * '+u+')';q.style.paddingTop='calc('+o+' + '+u+')'}}
  if(!neuland){var f=function(){
   var y=window.scrollY>8?l.offsetHeight:1,col=[43,26,107];
   [].forEach.call(document.querySelectorAll('section'),function(a){var r=a.getBoundingClientRect();if(r.top>y||r.bottom<=y)return;
    var m=getComputedStyle(a).backgroundImage.match(/rgb\([^)]*\)/g);if(!m)return;
    var st=m.map(function(x){return x.match(/\d+/g).map(Number)}),t=Math.max(0,Math.min(1,(y-r.top)/r.height))*(st.length-1),k=Math.min(st.length-2,Math.floor(t));
    col=st.length<2?st[0]:st[k].map(function(v,n){return Math.round(v+(st[k+1][n]-v)*(t-k))})});
   var c='rgb('+col.join(',')+')';document.body.style.backgroundColor=c;
   l.style.background=window.scrollY>8?c:'transparent';l.style.textShadow='0 1px 4px rgba(0,0,0,.6)';
   var fu=document.querySelector('footer');if(fu)fu.style.backgroundColor='#2b1a6b';
  };window.addEventListener('scroll',f,{passive:true});f()}
 }
 function start(){
  anwenden();
  var istStart=/(\/|index\.html)$/.test(location.pathname);
  var alt=document.getElementById('themesw');if(alt)alt.style.display='none';
  var b=document.createElement('button');b.id='e-knopf';b.textContent='⚙️';b.setAttribute('aria-label','Einstellungen');
  var d=document.createElement('dialog');d.id='e-box';d.innerHTML='<h2>Einstellungen</h2>';
  G.forEach(function(g){var p=document.createElement('p');p.textContent=g[1];d.appendChild(p);
   g[2].forEach(function(o){var x=document.createElement('button');x.textContent=o[1];x.setAttribute('aria-pressed',wert(g)===o[0]);
    x.onclick=function(){setze(g[0],o[0]);[].forEach.call(d.querySelectorAll('[data-g="'+g[0]+'"]'),function(y){y.setAttribute('aria-pressed',y===x)})};x.setAttribute('data-g',g[0]);d.appendChild(x)})});
  var z=document.createElement('p');z.innerHTML='<button>Fertig</button>';z.firstChild.onclick=function(){d.close()};d.appendChild(z);
  b.onclick=function(){d.showModal()};document.body.appendChild(d);leiste(b,istStart);
 }
 anwenden();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 window.addEventListener('pageshow',function(e){if(e.persisted){s=lies(K)||{};anwenden()}});
})();
