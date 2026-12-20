// Neuland: Feedback-Formular auf der Startseite (gleiche Funktion wie im Sitzplan).
// Der Schlüssel darf öffentlich sein, er kann nur Nachrichten an die Postfach-Weiterleitung schicken.
(function(){
  var KEY='07740f5a-370c-4ecb-8bb3-c4585332b09d',$=function(i){return document.getElementById(i);};
  var box=$('fb');if(!box||!$('fbsend'))return;
  if(location.hash==='#fb'){box.open=true;setTimeout(function(){box.scrollIntoView({block:'start'});},0);}
  $('fbsend').addEventListener('click',function(){
    var btn=this,st=$('fbstatus'),txt=$('fbtext').value.trim(),who=$('fbwho').value.trim();
    if(!txt){st.textContent='Schreib bitte erst eine Nachricht.';return;}
    var log=[],now=Date.now();
    try{log=JSON.parse(localStorage.getItem('sitzplan-fb')||'[]').filter(function(x){return now-x<86400000;});}catch(e){}
    if(log.length>=3){st.textContent='Du hast heute schon dreimal Feedback gesendet. Versuch es morgen wieder.';return;}
    var isMail=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(who);
    btn.disabled=true;st.textContent='Wird gesendet…';
    fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:KEY,subject:'Feedback Neuland',from_name:'Neuland',name:isMail?'anonym':(who||'anonym'),email:isMail?who:undefined,message:txt,botcheck:$('fbbot').checked})
    }).then(function(r){return r.json();}).then(function(d){
      if(d&&d.success){log.push(now);try{localStorage.setItem('sitzplan-fb',JSON.stringify(log));}catch(e){}$('fbtext').value='';st.textContent='Danke für dein Feedback!';}
      else st.textContent='Das hat nicht geklappt. Vielleicht ist das Limit für diesen Monat erreicht. Versuch es später nochmal.';
    }).catch(function(){
      st.textContent='Das hat nicht geklappt. Prüf deine Verbindung und versuch es nochmal.';
    }).then(function(){btn.disabled=false;});
  });
})();
