// „Neu in der Arcade“: zeigt alles, was man noch nicht gesehen hat
(function(){
var NEU=[
 [1,'Spiele',[['⚡ Reaktionsduell: Siegeranimation bleibt 2 Sekunden stehen','party.html?g=duell'],['❓ „So geht’s“ bei jedem Spiel','kniffel.html'],['🃏 Phase 10 mit Kacheln','phase10.html']]],
 [2,'Mehr Komfort',[['🟦 Skyjo-Punkteblock','skyjo.html'],['🔊 Töne, abschaltbar','party.html?g=bombe'],'📴 Offline spielen','💡 Bildschirm bleibt an',['↪ Runde wiederholen','block.html'],['🙋 Wer fängt an?','https://neuland-lap.github.io/neuland/werkzeuge.html?von=arcade'],'ℹ️ Anleitung für den Home-Bildschirm']],
 [3,'Sichern und neues Symbol',[['💾 Sicherung für Spielstände und Bestenliste','#sich'],'🎮 Neues App-Symbol','🆕 Diese Übersicht']]
];
function punktli(x){var t=typeof x==='string'?x:x[0];return '<li>'+t+(typeof x==='string'?'':' <a class="probier" href="'+x[1]+'" style="display:inline-block;margin:4px 0;padding:6px 12px;border-radius:999px;background:#1d6b4f;color:#fff;font-weight:700;text-decoration:none;white-space:nowrap">Ausprobieren ›</a>')+'</li>'}
var KEY='arcade-gesehen',letzte=NEU[NEU.length-1][0],gesehen=0,hatDaten=false;
try{gesehen=+localStorage.getItem(KEY)||0;
 for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('arcade-')===0&&k!==KEY)hatDaten=true}}catch(e){return}
function merken(){try{localStorage.setItem(KEY,letzte)}catch(e){}}
var app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
function liste(ab,alles){return NEU.filter(function(n){return alles||n[0]>ab}).reverse().map(function(n){return '<h3>'+n[1]+(alles&&n[0]>ab?' <span style="color:#d00036">● neu</span>':'')+'</h3><ul>'+n[2].map(function(x){return punktli(x)}).join('')+'</ul>'}).join('')}
var glocke=document.createElement('button'),punkt=document.createElement('span'),stand=gesehen;
glocke.type='button';glocke.id='glocke';glocke.textContent='🔔';
glocke.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);right:66px;z-index:5;width:44px;height:44px;padding:0;border-radius:50%';
punkt.style.cssText='position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#ff2d55;border:2px solid #fff';
glocke.appendChild(punkt);document.body.appendChild(glocke);
function zeige(){var neu=stand<letzte;punkt.hidden=!neu;punkt.style.display=neu?'block':'none';glocke.setAttribute('aria-label',neu?'Neuigkeiten, es gibt Neues':'Neuigkeiten')}
function gelesen(){merken();stand=letzte;zeige()}
glocke.onclick=function(){
 var b=document.createElement('div');b.id='news';b.setAttribute('role','dialog');b.setAttribute('aria-label','Was ist neu');
 b.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(20,8,55,.92);overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 24px) 16px 24px';
 b.innerHTML='<div class="card" style="margin:0 auto"><h2>🔔 Was ist neu</h2>'+liste(stand,true)+'<button type="button" class="main">Schließen</button></div>';
 document.body.appendChild(b);b.querySelector('button').onclick=function(){b.remove()};b.addEventListener('click',function(e){if(e.target.closest('.probier'))b.remove()});gelesen();
};
zeige();
if(gesehen>=letzte)return;
if(!gesehen&&!hatDaten&&!app){gelesen();return}
var h=liste(gesehen);
var d=document.createElement('div');d.id='neu';d.setAttribute('role','dialog');d.setAttribute('aria-label','Neu in der Arcade');
d.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(20,8,55,.92);overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 24px) 16px 24px';
d.innerHTML='<div class="card" style="margin:0 auto"><h2>🆕 Neu in der Arcade</h2>'+h+
'<h3>📲 Du willst das neue Symbol?</h3><p><b>Erst sichern!</b> Beim Löschen der Web-App können Spielstände verloren gehen.</p><ol><li>Sicherung speichern und in „Dateien“ nachsehen.</li><li>Altes Symbol löschen.</li><li>Arcade in Safari öffnen, <b>Teilen</b> → <b>Zum Home-Bildschirm</b>.</li><li>Neues Symbol öffnen und unten <b>Sicherung laden</b>.</li></ol>'+
'<button type="button" class="main" id="neusich">💾 Zur Sicherung</button><button type="button" id="neuzu" style="margin-top:8px;width:100%">Alles gesehen</button></div>';
document.body.appendChild(d);
d.addEventListener('click',function(e){if(e.target.closest('.probier'))zu()});
function zu(){gelesen();d.remove()}
d.querySelector('#neuzu').onclick=zu;
d.querySelector('#neusich').onclick=function(){zu();document.getElementById('sich').scrollIntoView({behavior:'smooth',block:'center'})};
})();
