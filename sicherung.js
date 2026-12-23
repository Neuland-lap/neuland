// Neuland: Sichern und Wiederherstellen (Startseite).
// Gesichert werden Klassen, Sitzpläne und Verläufe (Sitzplan und Gruppen bilden). Regeln und Einstellungen nicht.
// Alte Sicherungsdateien (ohne Gruppen-Verlauf) lassen sich weiter laden. Beim Laden wird nichts gelöscht.
(function(){
  var KEY='sitzplan-v2',GK='neuland-gruppen-v1';
  function $(i){return document.getElementById(i);}
  if(!$('ssave'))return;
  var SAFE={tisch:1,doppel:1,pult:1};
  function uid(){return 't'+Math.random().toString(36).slice(2,9);}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function num(v,d,a,b){v=+v;if(!isFinite(v))return d;return (a!=null&&b!=null)?clamp(v,a,b):v;}
  function str(v,max){return typeof v==='string'?v.slice(0,max):'';}
  function cleanTable(t){
    if(!t||typeof t!=='object'||!SAFE[t.type])return null;
    var o={id:str(t.id,40)||uid(),type:t.type,cx:num(t.cx,0.5),cy:num(t.cy,0.5),rot:num(t.rot,0),name:str(t.name,200),name2:str(t.name2,200)};
    if(t.leer)o.leer=true;
    return o;
  }
  function cleanEntry(e){
    if(!e||typeof e!=='object'||!Array.isArray(e.items))return null;
    return {ts:num(e.ts,Date.now()),label:str(e.label,80),tf:e.tf==='unten'?'unten':'oben',rw:num(e.rw,600),rh:num(e.rh,360),z:num(e.z,1),items:e.items.map(cleanTable).filter(Boolean)};
  }
  function cleanClass(c){
    if(!c||typeof c!=='object'||!Array.isArray(c.tables))return null;
    return {id:str(c.id,40)||uid(),tafel:c.tafel==='unten'?'unten':'oben',name:str(c.name,120),names:str(c.names,20000),size:Math.round(num(c.size,0,0,3)),zoom:Math.round(num(c.zoom,100,40,130)),
      tables:c.tables.map(cleanTable).filter(Boolean),
      history:(Array.isArray(c.history)?c.history:[]).slice(0,40).map(cleanEntry).filter(Boolean)};
  }
  // Gruppen-Verlauf: Liste aus {ts, t (0 Farben, 2 Zahlen), g (Gruppen mit Namen), s (Sprecher je Gruppe)}. Ältere Einträge waren nur die Gruppen selbst.
  function cleanG(list){
    return (Array.isArray(list)?list:[]).slice(0,40).map(function(e){
      if(Array.isArray(e))e={ts:0,t:0,g:e};
      if(!e||typeof e!=='object'||!Array.isArray(e.g))return null;
      var g=[],s=[],hasS=Array.isArray(e.s);
      e.g.slice(0,60).forEach(function(x,i){
        var m=(Array.isArray(x)?x:[]).slice(0,60).map(function(n){return str(n,200);}).filter(Boolean);
        if(!m.length)return;g.push(m);s.push(hasS?str(e.s[i],200):'');
      });
      if(!g.length)return null;
      var o={ts:num(e.ts,0),t:e.t===2?2:0,g:g};
      if(hasS&&s.some(Boolean))o.s=s;
      if(e.o)o.o=1;
      return o;
    }).filter(Boolean);
  }
  function readJ(k){var raw=localStorage.getItem(k);if(raw===null)return {};var o=JSON.parse(raw);return (o&&typeof o==='object'&&!Array.isArray(o))?o:null;}
  function readStore(){try{var s=readJ(KEY);if(s===null)return null;if(!Array.isArray(s.classes))s.classes=[];return s;}catch(e){return null;}}
  function writeStore(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch(e){return false;}}
  function sst(m){$('sstatus').textContent=m;}
  function syncBackup(){
    var s=readStore(),lb=s&&s.lastBackup;
    $('slast').textContent=lb?('Letzte Sicherung: '+new Date(lb).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+' Uhr'):'Noch keine Sicherung gemacht.';
  }
  function backupSave(){
    var s=readStore();
    if(!s){sst('Der Speicher in diesem Browser lässt sich nicht lesen. Es wurde nichts gesichert.');return;}
    if(!s.classes.length){sst('Es gibt noch keine Klassen zum Sichern.');return;}
    var gh=null,gr={};
    try{gh=readJ(GK);}catch(e){gh=null;}
    if(gh&&gh.hist&&typeof gh.hist==='object')s.classes.forEach(function(c){var l=cleanG(gh.hist[c.id]);if(l.length)gr[c.id]=l;});
    var txt=JSON.stringify({app:'neuland',format:1,exported:new Date().toISOString(),data:{classes:s.classes,current:s.current,gruppen:gr}},null,1);
    var d=new Date(),p2=function(n){return (n<10?'0':'')+n;};
    var name='neuland-sicherung-'+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'.json';
    function done(){var s2=readStore();if(s2){s2.lastBackup=Date.now();writeStore(s2);}syncBackup();sst('Sicherung erstellt: '+name+'. Bewahr die Datei gut auf.');}
    function download(){
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;
      document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);done();
    }
    var file=null;try{file=new File([txt],name,{type:'application/json'});}catch(e){}
    var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    if(file&&touch&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:name}).then(done).catch(function(e){
        if(e&&e.name==='AbortError')sst('Abgebrochen. Es wurde nichts gesichert.');else download();
      });
      return;
    }
    download();
  }
  function backupLoad(txt){
    var s=readStore();
    if(!s){sst('Der Speicher in diesem Browser lässt sich nicht lesen. Es wurde nichts verändert.');return;}
    var j;try{j=JSON.parse(txt);}catch(e){sst('Diese Datei lässt sich nicht lesen. Es wurde nichts verändert.');return;}
    var d=(j&&j.data&&Array.isArray(j.data.classes))?j.data:((j&&Array.isArray(j.classes))?j:null);
    if(!d){sst('Das ist keine Neuland-Sicherung. Es wurde nichts verändert.');return;}
    var have={},same={},map={};
    s.classes.forEach(function(c){have[c.id]=1;same[c.id]=JSON.stringify(cleanClass(c));});
    var added=[],dup=0,bad=0;
    d.classes.forEach(function(raw){
      var c=cleanClass(raw);if(!c){bad++;return;}
      var old=c.id;
      if(have[c.id]){
        if(same[c.id]===JSON.stringify(c)){dup++;return;}
        c.id=uid();c.name=(c.name||'Klasse')+' (Sicherung)';
      }
      have[c.id]=1;map[old]=c.id;added.push(c);
    });
    if(!added.length){sst(dup?'Alles aus dieser Sicherung war schon da. Es wurde nichts verändert.':'Die Sicherung enthält keine Klassen, die sich übernehmen lassen.');return;}
    added.forEach(function(c){s.classes.push(c);});
    s.current=added[0].id;
    var ok=writeStore(s);
    if(ok&&d.gruppen&&typeof d.gruppen==='object'){
      var gh=null;try{gh=readJ(GK);}catch(e){gh=null;}
      if(gh){
        if(!gh.hist||typeof gh.hist!=='object'||Array.isArray(gh.hist))gh.hist={};
        Object.keys(map).forEach(function(o){var l=cleanG(d.gruppen[o]);if(l.length)gh.hist[map[o]]=l;});
        try{localStorage.setItem(GK,JSON.stringify(gh));}catch(e){}
      }
    }
    sst(ok?(added.length+(added.length===1?' Klasse':' Klassen')+' hinzugefügt'+(dup?', '+dup+' waren schon da':'')+(bad?', '+bad+' ließen sich nicht lesen':'')+'. Deine bisherigen Daten blieben unverändert.'):'Die Klassen sind geladen, konnten aber nicht dauerhaft gespeichert werden. Der Speicher im Browser ist voll.');
  }
  $('ssave').addEventListener('click',backupSave);
  $('sload').addEventListener('click',function(){$('sfile').click();});
  $('sfile').addEventListener('change',function(){
    var inp=this,f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>20*1024*1024){sst('Diese Datei ist zu groß für eine Sicherung.');inp.value='';return;}
    var r=new FileReader();
    r.onload=function(){backupLoad(String(r.result));inp.value='';};
    r.onerror=function(){sst('Die Datei konnte nicht gelesen werden.');inp.value='';};
    r.readAsText(f);
  });
  syncBackup();
})();
