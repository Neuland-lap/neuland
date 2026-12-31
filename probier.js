// „Ausprobieren“: alles grau außer der Stelle, die man antippen soll. Weiter geht es durch eigenes Tippen.
(function(){
var T={
 noten:[['[data-a="rolle"][data-v="s"]','Tippe auf Schüler.'],['[data-a="fach"]','Tippe ein Fach an.'],['[data-a="weiter"]','Weiter zur Schule.'],['[data-a="weiter"]','Hier passen Bundesland und Spalten. Tippe auf Weiter.'],['[data-a="laden"]','Hier lädst du deine Excel-Tabelle.']],
 kurz:[['section.kachel details summary','Tippe auf Anleitung.'],['section.kachel a.kbtn','Hier lädst du das Paket herunter.']],
 gruppen:[['#gn','Schreib einen Namen dazu. Er landet auch in deiner Klasse, „Zurücknehmen“ macht es rückgängig.','text'],['#gdraw','Tippe hier und lose die Gruppen aus.']],
 schnell:[['.schnell a[href="zufall.html"]','Tippe hier und du springst direkt zu den Gruppen.']],
 dran:[['#wtabs [data-w="0"]','Tippe auf „Wer ist dran?“.'],['#wgo0','Tippe hier und lass auslosen.']],
 duell:[['#s','Tippe auf Start. Wartet auf Grün, dann tippt auf euer Feld. Nach dem Sieg bleibt die Animation kurz stehen.']],
 regeln:[['details summary','Tippe auf „So geht’s“ für die Erklärung.']],
 phase10:[['textarea','Schreib zwei Namen, jeden in eine Zeile.','text'],['[data-a="start"]','Starte das Spiel.'],['[data-a="win"]','Tippe an, wer fertig geworden ist.'],['[data-a="ok"]','Tippe an, wer seine Phase geschafft hat.']],
 skyjo:[['textarea','Schreib zwei Namen, jeden in eine Zeile.','text'],['[data-a="start"]','Starte das Spiel.'],['[data-a="wer"]','Tippe an, wer die Runde beendet hat.'],['input[data-i="0"]','Trag die Punkte ein.','text']],
 bombe:[['#s','Ton an, dann zünde die Bombe.']],
 redo:[['textarea','Schreib zwei Namen, jeden in eine Zeile.','text'],['[data-a="start"]','Starte den Block.'],['.pt','Trag eine Zahl ein.','text'],['[data-a="add"]','Trag die Runde ein.'],['[data-a="undo"]','Nimm die Runde zurück.'],['[data-a="redo"]','Und jetzt hol sie wieder.']],
 sich:[['#sa','Hier speicherst du deine Spielstände als Datei.']]
};
var q=new URLSearchParams(location.search),id=q.get('probier'),S=T[id];
if(!S)return;
q.delete('probier');try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}catch(e){}
var i=-1,ziel=null,takt,warte,tipp;
var st=document.createElement('style');
st.textContent='.pb-g{position:fixed;background:rgba(0,0,0,.68);z-index:9000;touch-action:none}.pb-r{position:fixed;z-index:9001;border:3px solid #ffd23f;border-radius:14px;pointer-events:none}.pb-p{position:fixed;z-index:9002;font-size:2.4rem;line-height:1;pointer-events:none;animation:pb .7s ease-in-out infinite alternate}.pb-t{position:fixed;z-index:9003;left:12px;right:12px;max-width:440px;margin:0 auto;background:#fff;color:#111;border-radius:14px;padding:12px 44px 12px 14px;font:600 1rem/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)}.pb-x{position:absolute;top:6px;right:6px;width:34px;height:34px;min-height:0;padding:0;border:0;border-radius:50%;background:#eee;color:#111;font-size:1rem}@keyframes pb{to{transform:translateY(10px)}}@media (prefers-reduced-motion:reduce){.pb-p{animation:none}}';
document.head.appendChild(st);
function neu(c){var d=document.createElement('div');d.className=c;document.body.appendChild(d);return d}
var g=[neu('pb-g'),neu('pb-g'),neu('pb-g'),neu('pb-g')],ring=neu('pb-r'),pfeil=neu('pb-p'),box=neu('pb-t');
box.setAttribute('role','status');box.innerHTML='<span></span><button type="button" class="pb-x" aria-label="Tour beenden">✕</button>';
var alle=g.concat(ring,pfeil,box);
function sicht(an){alle.forEach(function(e){e.style.display=an?'':'none'})}
function ende(){clearInterval(takt);clearTimeout(warte);clearTimeout(tipp);alle.forEach(function(e){e.remove()});document.removeEventListener('click',klick,true);document.removeEventListener('input',eingabe,true);ziel=null}
function fertig(){var t=neu('pb-t');t.style.bottom='20px';t.textContent='✅ Geschafft! Jetzt kannst du es selbst.';t.style.paddingRight='14px';ende();setTimeout(function(){t.remove()},2800)}
function finde(sel){var l=document.querySelectorAll(sel);for(var k=0;k<l.length;k++){var r=l[k].getBoundingClientRect();if(r.width&&r.height&&!l[k].disabled)return l[k]}return null}
function male(){
 if(i<0||!S[i])return;var el=finde(S[i][0]);if(!el)return;ziel=el;
 var r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight,p=6,x=Math.max(0,r.left-p),y=Math.max(0,r.top-p),x2=Math.min(W,r.right+p),y2=Math.min(H,r.bottom+p);
 function s(e,l,t,w,h){e.style.left=l+'px';e.style.top=t+'px';e.style.width=Math.max(0,w)+'px';e.style.height=Math.max(0,h)+'px'}
 s(g[0],0,0,W,y);s(g[1],0,y2,W,H-y2);s(g[2],0,y,x,y2-y);s(g[3],x2,y,W-x2,y2-y);s(ring,x-3,y-3,x2-x,y2-y);
 var unten=y2+170<H;
 pfeil.textContent=unten?'👆':'👇';pfeil.style.left=Math.min(W-48,Math.max(8,(x+x2)/2-20))+'px';pfeil.style.top=(unten?y2+8:y-56)+'px';
 if(unten){box.style.top=(y2+62)+'px';box.style.bottom=''}else{box.style.top='';box.style.bottom=Math.max(8,H-y+66)+'px'}
}
function schritt(){
 i++;ziel=null;sicht(false);clearInterval(takt);
 if(i>=S.length){fertig();return}
 var seit=Date.now();
 (function suche(){
  var el=finde(S[i][0]);
  // fehlt die Stelle (z. B. weil schon ein Spiel läuft), wird der Schritt übersprungen
  if(!el){if(Date.now()-seit>1500){schritt();return}warte=setTimeout(suche,150);return}
  ziel=el;el.scrollIntoView({block:'center'});box.firstChild.textContent=S[i][1];sicht(true);male();takt=setInterval(male,150);
 })();
}
var gesperrt=false;
function weiter(){if(gesperrt)return;gesperrt=true;sicht(false);clearInterval(takt);setTimeout(function(){gesperrt=false;schritt()},350)}
function klick(e){if(e.target.closest('.pb-x'))return;if(i>=0&&S[i]&&S[i][2]!=='text'){var el=finde(S[i][0])||ziel;if(el&&el.contains(e.target))weiter()}}
function eingabe(e){if(i>=0&&S[i]&&S[i][2]==='text'&&e.target===ziel){clearTimeout(tipp);tipp=setTimeout(function(){if(ziel&&ziel.value.trim()){ziel.blur();weiter()}},1800)}}
document.addEventListener('click',klick,true);document.addEventListener('input',eingabe,true);
box.querySelector('.pb-x').addEventListener('click',ende);
addEventListener('scroll',male,{passive:true});addEventListener('resize',male);
setTimeout(schritt,500);
})();
