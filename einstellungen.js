// Zahnrad: Anzeige-Einstellungen für Neuland und Arcade (gemeinsam gespeichert)
(function(){
 var K='einstellungen-v1',T='sitzplan-v2',h=document.documentElement;
 function lies(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return null}}
 var s=lies(K)||{},echt=window.matchMedia&&window.matchMedia.bind(window);
 if(s.ruhig&&echt)window.matchMedia=function(q){return echt(/prefers-reduced-motion/.test(q)?'all':q)};
 var neuland=location.pathname.indexOf('/arcade/')<0;
 var css=document.createElement('style');
 css.textContent=(neuland?'#e-knopf{left:auto!important;right:8px}':'')+'html.e-fett body *{font-weight:700!important}'
 +'html.e-ruhig *,html.e-ruhig *:before,html.e-ruhig *:after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001s!important;scroll-behavior:auto!important}'
 +'#e-inv{position:fixed;inset:-100px;background:#fff;mix-blend-mode:difference;pointer-events:none;z-index:2147483647}'
 +'#e-knopf{position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:8px;font-size:22px;background:none;border:0;padding:8px;cursor:pointer;z-index:20}'
 +'#e-box{border:0;border-radius:16px;padding:16px;width:min(320px,86vw);background:#fff;color:#1d1640;font:16px/1.4 system-ui,sans-serif}#e-box::backdrop{background:rgba(0,0,0,.4)}'
 +'#e-box h2{margin:0 0 8px;font-size:20px}#e-box p{margin:12px 0 4px}#e-box button{font:inherit;color:inherit;background:#eee;border:2px solid transparent;border-radius:10px;padding:8px 10px;margin:0 4px 4px 0}#e-box button[aria-pressed=true]{border-color:#2b6a4d;background:#dff1e7}';
 h.appendChild(css);
 var G=[['groesse','Textgröße',[[0.9,'Klein'],[1,'Normal'],[1.15,'Groß'],[1.3,'Sehr groß']],1],
  ['fett','Schrift',[[0,'Normal'],[1,'Fett']],0],
  ['invers','Farben umkehren',[[0,'Aus'],[1,'An']],0],
  ['ruhig','Bewegung reduzieren',[[0,'Wie Gerät'],[1,'An']],0]];
 if(neuland)G.unshift(['theme','Dunkelmodus',[['auto','Wie Gerät'],['light','Hell'],['dark','Dunkel']],'auto']);
 function wert(g){if(g[0]==='theme'){var t=(lies(T)||{}).theme;return t==='light'||t==='dark'?t:'auto'}return s[g[0]]===undefined?g[3]:s[g[0]]}
 function anwenden(){
  h.classList.toggle('e-fett',!!s.fett);h.classList.toggle('e-ruhig',!!s.ruhig);
  if(neuland){var t=(lies(T)||{}).theme;if(t==='light'||t==='dark')h.setAttribute('data-theme',t);else h.removeAttribute('data-theme')}
  if(!document.body)return;
  document.body.style.zoom=s.groesse&&s.groesse!==1?s.groesse:'';
  var i=document.getElementById('e-inv');
  if(s.invers&&!i){i=document.createElement('div');i.id='e-inv';i.setAttribute('aria-hidden','true');h.appendChild(i)}
  else if(!s.invers&&i)i.remove();
 }
 function setze(k,v){
  if(k==='theme'){var d=lies(T);if(!d)return;if(v==='auto')delete d.theme;else d.theme=v;try{localStorage.setItem(T,JSON.stringify(d))}catch(e){}}
  else{var neu=k==='ruhig'&&s.ruhig!==v;s[k]=v;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}if(neu){location.reload();return}}
  anwenden();
 }
 function start(){
  anwenden();
  if(!/(\/|index\.html)$/.test(location.pathname))return;
  var alt=document.getElementById('themesw');if(alt)alt.style.display='none';
  var b=document.createElement('button');b.id='e-knopf';b.textContent='⚙️';b.setAttribute('aria-label','Einstellungen');
  var d=document.createElement('dialog');d.id='e-box';d.innerHTML='<h2>Einstellungen</h2>';
  G.forEach(function(g){var p=document.createElement('p');p.textContent=g[1];d.appendChild(p);
   g[2].forEach(function(o){var x=document.createElement('button');x.textContent=o[1];x.setAttribute('aria-pressed',wert(g)===o[0]);
    x.onclick=function(){setze(g[0],o[0]);[].forEach.call(d.querySelectorAll('[data-g="'+g[0]+'"]'),function(y){y.setAttribute('aria-pressed',y===x)})};x.setAttribute('data-g',g[0]);d.appendChild(x)})});
  var z=document.createElement('p');z.innerHTML='<button>Fertig</button>';z.firstChild.onclick=function(){d.close()};d.appendChild(z);
  b.onclick=function(){d.showModal()};document.body.appendChild(b);document.body.appendChild(d);
 }
 anwenden();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 window.addEventListener('pageshow',function(e){if(e.persisted){s=lies(K)||{};anwenden()}});
})();
