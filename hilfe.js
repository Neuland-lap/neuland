// Kurzanleitung für Notenrechner und Kurzbefehle
(function(){
 var noten=/noten/.test(location.pathname);
 var oben={sel:['#tourbtn','#e-knopf'],t:'Hilfe und Einstellungen',x:'Das i startet diese Tour. Im Zahnrad stellst du Dunkelmodus, Textgröße und mehr ein.'};
 NeulandTour.init(noten?[
  {sel:['h1'],t:'Notenrechner',x:'Du beantwortest ein paar Fragen und bekommst deine eigene Excel-Tabelle.'},oben,
  {sel:['#nw'],t:'Deine Angaben',x:'Wähle zuerst Schüler oder Lehrkraft und beantworte dann die Fragen. Alles passiert auf deinem Gerät.'}
 ]:[
  {sel:['h1'],t:'Kurzbefehle',x:'Hier lädst du Kurzbefehle für iPhone und iPad herunter.'},oben,
  {sel:['main h2','h2'],t:'Laden und einrichten',x:'Such dir einen Kurzbefehl aus, lade ihn und folge der Anleitung, die dabei ist.'}
 ]);
})();
