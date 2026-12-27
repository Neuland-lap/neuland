// Bildschirm bleibt an, solange die Seite offen ist
(function(){
if(!navigator.wakeLock)return;
var sperre=null;
function an(){if(document.visibilityState!=='visible'||(sperre&&!sperre.released))return;navigator.wakeLock.request('screen').then(function(s){sperre=s}).catch(function(){})}
an();
document.addEventListener('visibilitychange',an);
document.addEventListener('click',an,true);
})();
