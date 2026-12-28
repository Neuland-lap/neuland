// Namen einer Klasse speichern, egal in welchem Werkzeug man sie ändert
window.NeulandKlasse=function(feld,knopf,gewaehlt,neuLaden){
  var KEY='sitzplan-v2',vorher=null;
  function schreib(id,text){
    try{var s=JSON.parse(localStorage.getItem(KEY));
      var c=s.classes.filter(function(x){return x.id===id;})[0];if(!c)return;
      if(vorher===null)vorher={id:id,text:c.names||''};
      c.names=text;localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}
    knopf.hidden=!(vorher&&vorher.text!==text);
  }
  feld.addEventListener('input',function(){if(gewaehlt())schreib(gewaehlt(),feld.value);});
  knopf.addEventListener('click',function(){
    if(!vorher)return;var alt=vorher.text;schreib(vorher.id,alt);knopf.hidden=true;neuLaden();
  });
  // nach dem Klassenwechsel gibt es nichts mehr zurückzunehmen
  return function(){vorher=null;knopf.hidden=true;};
};
// Kommt man mit „Zurück“ auf die Seite, frisch laden
window.addEventListener('pageshow',function(e){if(e.persisted)location.reload();});
