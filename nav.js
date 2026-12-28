// Schnell zwischen den Werkzeugen wechseln
(function(){
  var L=[['index.html','🏠','Start'],['sitzplan.html','🪑','Sitzplan'],['zufall.html','🎲','Gruppen'],['werkzeuge.html','🎡','Zufall'],['noten.html','📊','Noten'],['kurzbefehle.html','⚡','Kurzbefehle'],['https://neuland-lap.github.io/arcade/','🎮','Arcade']];
  var hier=location.pathname.split('/').pop(),z=document.querySelector('.zurueck');if(!z)return;
  var n=document.createElement('nav');n.className='schnell';n.setAttribute('aria-label','Werkzeug wechseln');
  L.forEach(function(l){var a=document.createElement('a');a.href=l[0];a.textContent=l[1]+' '+l[2];if(l[0]===hier)a.setAttribute('aria-current','page');n.appendChild(a);});
  z.after(n);
  var akt=n.querySelector('[aria-current]');if(akt)n.scrollLeft=akt.offsetLeft-n.offsetLeft-12;
})();
