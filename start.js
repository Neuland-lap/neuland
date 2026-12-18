// Startseite: nur der Hell/Dunkel-Schalter. Gleiche Einstellung wie in der Sitzplan-Auslosung.
(function(){
  var KEY='sitzplan-v2',sw=document.getElementById('themesw');
  var mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
  function readTheme(){
    try{var t=JSON.parse(localStorage.getItem(KEY)).theme;return (t==='light'||t==='dark')?t:null;}catch(e){return null;}
  }
  var theme=readTheme();
  function sys(){return (mq&&mq.matches)?'dark':'light';}
  function eff(){return theme||sys();}
  function apply(){
    var r=document.documentElement;
    if(theme)r.setAttribute('data-theme',theme);else r.removeAttribute('data-theme');
    sw.setAttribute('aria-checked',String(eff()==='dark'));
  }
  // Speichert nur die Hell/Dunkel-Wahl. Vorhandene Klassen und Pläne bleiben unangetastet. Ist der Speicher unlesbar, wird nichts überschrieben.
  function persist(){
    try{
      var raw=localStorage.getItem(KEY),s=raw===null?{}:JSON.parse(raw);
      if(s&&typeof s==='object'&&!Array.isArray(s)){
        s.theme=theme||'auto';
        localStorage.setItem(KEY,JSON.stringify(s));
      }
    }catch(e){}
  }
  sw.addEventListener('click',function(){
    var nx=eff()==='dark'?'light':'dark';
    theme=(nx===sys())?null:nx;
    persist();apply();
  });
  if(mq&&mq.addEventListener)mq.addEventListener('change',apply);
  apply();
})();
