// Glocke auf der Startseite: was ist neu, mit rotem Punkt
(function(){
  var NEU=[
    [1,'Notenrechner',[['📊 Eigene Excel-Tabelle für Schüler und Lehrkräfte','noten.html?probier=noten']]],
    [2,'Kurzbefehle',[['⚡ Für iPhone und iPad, kostenlos und mit Anleitung','kurzbefehle.html?probier=kurz']]],
    [3,'Bedienung',[['👥 Namen ändern in Gruppen und Zufall ändert die Klasse','zufall.html?probier=gruppen'],['🔁 Schnellwechsel zwischen den Werkzeugen','sitzplan.html?probier=schnell'],'👋 Begrüßung und Karten, die schweben']],
    [4,'Neues Aussehen',['🎡 Neues App-Symbol (vor dem Löschen des alten unten „Sichern“!)','🔔 Diese Glocke']],
    [5,'Neue Kurzbefehle',[['🗓️ Stundenplan, Rucksack-Check, Hausaufgaben und Akku-Ansage','kurzbefehle.html?probier=kurz']]],
    [6,'Einstellungen',['⚙️ Zahnrad: Dunkelmodus, Textgröße, Kontrast und mehr','📌 Leiste oben, die mitkommt','🌊 Bewegte Kacheln','📤 Neuland teilen']]
  ];
  function punktli(x){var t=typeof x==='string'?x:x[0];return '<li>'+t+(typeof x==='string'?'':' <a class="probier" href="'+x[1]+'" style="display:inline-block;margin:4px 0;padding:6px 12px;border-radius:999px;background:#1d6b4f;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap">Ausprobieren ›</a>')+'</li>'}
  var KEY='neuland-gesehen',letzte=NEU[NEU.length-1][0],stand=0,main=document.querySelector('main.start');
  if(!main)return;
  try{stand=+localStorage.getItem(KEY)||0;}catch(e){}
  var css=document.createElement('style');
  css.textContent='.glocke{position:absolute;top:2px;right:62px;width:44px;height:44px;padding:0;background:none;border:0;border-radius:50%;font-size:1.35rem;cursor:pointer}.glocke i{position:absolute;top:7px;right:7px;width:11px;height:11px;border-radius:50%;background:#ff2d55;border:2px solid var(--card)}.news{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 24px) 16px 24px}.news>div{max-width:480px;margin:0 auto;background:var(--card);color:var(--ink);border-radius:16px;padding:18px}.news em{color:#d00036;font-style:normal;font-size:.9rem}';
  document.head.appendChild(css);
  var g=document.createElement('button');g.type='button';g.className='glocke';g.textContent='🔔';
  var p=document.createElement('i');g.appendChild(p);main.appendChild(g);
  function zeige(){var neu=stand<letzte;p.style.display=neu?'block':'none';g.setAttribute('aria-label',neu?'Neuigkeiten, es gibt Neues':'Neuigkeiten');}
  g.addEventListener('click',function(){
    var d=document.createElement('div');d.className='news';d.setAttribute('role','dialog');d.setAttribute('aria-label','Was ist neu');
    var frisch=NEU.filter(function(x){return x[0]>stand;}).reverse();
    d.innerHTML='<div><h2>🔔 Was ist neu</h2>'+(frisch.length?frisch.map(function(n){return '<h3>'+n[1]+'</h3><ul>'+n[2].map(function(x){return punktli(x);}).join('')+'</ul>';}).join(''):'<p>Du bist auf dem neuesten Stand. 🎉</p>')+'<button type="button" class="primary">Schließen</button></div>';
    document.body.appendChild(d);
    d.querySelector('button').addEventListener('click',function(){d.remove();});
    stand=letzte;try{localStorage.setItem(KEY,letzte);}catch(e){}zeige();
  });
  zeige();
})();
