(function(){
var LAENDER=['Baden-Württemberg','Bayern','Berlin','Brandenburg','Bremen','Hamburg','Hessen','Mecklenburg-Vorpommern','Niedersachsen','Nordrhein-Westfalen','Rheinland-Pfalz','Saarland','Sachsen','Sachsen-Anhalt','Schleswig-Holstein','Thüringen'];
var FAECHER=['Deutsch','Mathe','Englisch','Französisch','Latein','Spanisch','Biologie','Chemie','Physik','Geschichte','Erdkunde','Politik und Wirtschaft','Religion / Ethik','Kunst','Musik','Sport','Informatik'];
var HAUPT=['Deutsch','Mathe','Englisch','Französisch','Latein','Spanisch'];
var S={rolle:'',faecher:[],eigene:[],anzahl:25,fach:'',land:'Hessen',punkte:false,ks:4,km:4,gew:{},gewL:50},schritt=0,msg='';
var box=document.getElementById('nw');
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function vorschlag(f){return f==='Sport'?0:HAUPT.indexOf(f)>=0?50:33}
function gew(f){return S.gew[f]===undefined?vorschlag(f):S.gew[f]}
function zahl(v,min,max,alt){v=Math.round(Number(v));return isFinite(v)&&String(v)!=='NaN'?Math.min(max,Math.max(min,v)):alt}
function knopf(a,v,an,text){return '<button type="button" data-a="'+a+'" data-v="'+esc(v)+'" aria-pressed="'+an+'">'+text+'</button>'}
function stepper(k,wert,einheit,name){return '<div class="stepper"><button type="button" data-a="schritt" data-k="'+k+'" data-v="-1" aria-label="'+esc(name)+' weniger">−</button><output>'+wert+einheit+'</output><button type="button" data-a="schritt" data-k="'+k+'" data-v="1" aria-label="'+esc(name)+' mehr">+</button></div>'}
function feld(titel,k,wert,einheit){return '<div class="feld"><b>'+esc(titel)+'</b>'+stepper(k,wert,einheit||'',titel)+'</div>'}
function aendere(k,d){
 if(k==='anzahl')S.anzahl=zahl(S.anzahl+d,1,40,S.anzahl);
 else if(k==='ks')S.ks=zahl(S.ks+d,1,8,S.ks);
 else if(k==='km')S.km=zahl(d>0?(S.km<10?S.km+1:Math.floor(S.km/5)*5+5):(S.km<=10?S.km-1:Math.ceil(S.km/5)*5-5),1,50,S.km);
 else{var f=k==='gewl'?null:S.faecher[+k.slice(1)],alt=f===null?S.gewL:gew(f),neu=zahl(d>0?Math.floor(alt/5)*5+5:Math.ceil(alt/5)*5-5,0,100,alt);if(f===null)S.gewL=neu;else S.gew[f]=neu}
}
function draw(){
 var h='';
 if(schritt===0)h='<h2>Wer bist du?</h2><div class="wahl">'+knopf('rolle','s',false,'🎒 Schüler')+knopf('rolle','l',false,'🧑‍🏫 Lehrkraft')+'</div>';
 else{
  h='<p class="punkte">Schritt '+schritt+' von 3</p>';
  if(schritt===1&&S.rolle==='s'){
   h+='<h2>Welche Fächer hast du?</h2><div class="wahl">'+FAECHER.concat(S.eigene).map(function(f){var an=S.faecher.indexOf(f)>=0;return knopf('fach',f,an,(an?'✓ ':'')+esc(f))}).join('')+'</div><label for="neu">Eigenes Fach</label><div class="row"><input id="neu" type="text" maxlength="30" placeholder="z. B. Darstellendes Spiel"><button type="button" data-a="plus">Hinzufügen</button></div>';
  }else if(schritt===1){
   h+='<h2>Deine Klasse</h2>'+feld('Anzahl Schüler','anzahl',S.anzahl)+'<label for="fachname">Fach oder Kurs (freiwillig)</label><input id="fachname" type="text" maxlength="30" value="'+esc(S.fach)+'" placeholder="z. B. Mathe 9b">';
  }else if(schritt===2){
   h+='<h2>Schule</h2><label for="land">Bundesland</label><select id="land">'+LAENDER.map(function(l){return '<option'+(l===S.land?' selected':'')+'>'+l+'</option>'}).join('')+'</select><label>Bewertung</label><div class="wahl">'+knopf('sys','n',!S.punkte,'Noten 1 bis 6')+knopf('sys','p',S.punkte,'Punkte 0 bis 15')+'</div>'+feld('Schriftliche Noten','ks',S.ks)+feld('Mündliche Noten','km',S.km);
  }else{
   h+='<h2>Wie viel zählt schriftlich?</h2><p>Der Rest ist mündlich. Das sind nur Vorschläge. Frag nach, was an deiner Schule gilt.</p>'+
   (S.rolle==='s'?S.faecher.map(function(f,i){return feld(f,'g'+i,gew(f),' %')}).join(''):feld('Schriftlich','gewl',S.gewL,' %'));
  }
  h+='<div class="row" style="margin-top:16px"><button type="button" data-a="zurueck">Zurück</button><button type="button" class="primary" data-a="'+(schritt<3?'weiter">Weiter':'laden">⬇️ Excel herunterladen')+'</button></div>';
 }
 box.innerHTML=h+'<p aria-live="polite">'+msg+'</p>';
}
box.addEventListener('input',function(e){if(e.target.id==='fachname')S.fach=e.target.value});
box.addEventListener('change',function(e){if(e.target.id==='land')S.land=e.target.value});
box.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='neu'){e.preventDefault();plus()}});
function plus(){var i=document.getElementById('neu'),f=i.value.trim();if(!f)return;
 if(FAECHER.concat(S.eigene).indexOf(f)<0)S.eigene.push(f);if(S.faecher.indexOf(f)<0)S.faecher.push(f);msg='';draw()}
box.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;var a=b.dataset.a,v=b.dataset.v;msg='';
 if(a==='rolle'){S.rolle=v;schritt=1}
 if(a==='fach'){var i=S.faecher.indexOf(v);if(i<0)S.faecher.push(v);else S.faecher.splice(i,1)}
 if(a==='plus'){plus();return}
 if(a==='schritt'){var k=b.dataset.k;aendere(k,+v);draw();var n=box.querySelector('[data-k="'+k+'"][data-v="'+v+'"]');if(n)n.focus({preventScroll:true});return}
 if(a==='sys')S.punkte=v==='p';
 if(a==='zurueck')schritt--;
 if(a==='weiter'){if(schritt===1&&S.rolle==='s'&&!S.faecher.length)msg='Wähl mindestens ein Fach.';else schritt++}
 if(a==='laden'){laden();return}
 draw();
 if(a==='rolle'||a==='weiter'||a==='zurueck')window.scrollTo(0,0);
});
function baue(){
 var wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Noten',{views:[{showGridLines:false}],pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
 wb.calcProperties.fullCalcOnLoad=true;
 var L=function(n){return ws.getColumn(n).letter},schueler=S.rolle==='s';
 var zeilen=schueler?S.faecher:Array.from({length:S.anzahl},function(_,i){return 'Schüler '+(i+1)});

 var cG=2+S.ks+S.km,cS=cG+1,cM=cG+2,cE=cG+3,von=6,bis=5+zeilen.length;
 function fuell(c,f){c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+f}}}
 function zelle(r,k,wert,f,fett,fmt){var c=ws.getCell(r,k),r1={style:'thin',color:{argb:'FFD9D3F0'}};c.value=wert;c.font={name:'Arial',bold:!!fett};c.border={top:r1,left:r1,bottom:r1,right:r1};c.alignment={vertical:'middle',horizontal:k===1?'left':'center',wrapText:true};if(f)fuell(c,f);if(fmt)c.numFmt=fmt;return c}
 ws.getCell('A1').value=(schueler?'Meine Noten':'Klassennoten'+(S.fach?' · '+S.fach:''))+' · '+S.land;ws.getCell('A1').font={name:'Arial',size:16,bold:true};
 ws.getCell('A2').value='Nur die gelben Felder ausfüllen'+(S.punkte?' (Punkte 0 bis 15).':' (Noten 1 bis 6, auch 2+ oder 2-).');ws.getCell('A2').font={name:'Arial',italic:true};
 if(!S.punkte){ws.getCell('A3').value='Plus/Minus zählt';ws.getCell('A3').font={name:'Arial',bold:true};zelle(3,2,0.25,'FFF2B3',true,'0.00').dataValidation={type:'decimal',operator:'between',formulae:[0,0.5],showErrorMessage:true,error:'Bitte 0 bis 0,5.'}}
 function kopf(r,k,t,f){var c=zelle(r,k,t,f,true);c.font={name:'Arial',bold:true,color:{argb:'FFFFFFFF'}};c.alignment={vertical:'middle',horizontal:'center',wrapText:true};return c}
 function gruppe(k1,k2,t,f){kopf(4,k1,t,f);for(var k=k1+1;k<=k2;k++)kopf(4,k,null,f);if(k2>k1)ws.mergeCells(4,k1,4,k2)}
 kopf(4,1,schueler?'Fach':'Name','1D1640');kopf(5,1,null,'1D1640');ws.mergeCells(4,1,5,1);
 gruppe(2,1+S.ks,'Schriftlich','3B5BA5');gruppe(2+S.ks,1+S.ks+S.km,'Mündlich','2E7D5B');gruppe(cG,cE,'Auswertung','1D1640');
 for(var i=1;i<=S.ks;i++)kopf(5,1+i,i,'3B5BA5');
 for(i=1;i<=S.km;i++)kopf(5,1+S.ks+i,i,'2E7D5B');
 ['Anteil schriftl.','Schnitt schriftl.','Schnitt mündl.','Gesamt'].forEach(function(t,n){kopf(5,cG+n,t,'1D1640')});
 ws.getRow(4).height=22;ws.getRow(5).height=32;
 zeilen.forEach(function(name,n){
  var r=von+n;ws.getRow(r).height=22;zelle(r,1,name,schueler?null:'FFF9D6');
  for(var k=2;k<cG;k++){
   var x=L(k)+r,pruef=S.punkte?{type:'decimal',operator:'between',formulae:[0,15],error:'Bitte 0 bis 15.'}:{type:'custom',formulae:['OR(AND(ISNUMBER('+x+'),ABS('+x+')>=0.7,ABS('+x+')<=6),AND(LEN('+x+')=2,ISNUMBER(FIND(LEFT('+x+',1),"123456")),ISNUMBER(FIND(RIGHT('+x+',1),"+-"))))'],error:'Bitte eine Note wie 2, 2+, 2- oder 2,3.'};
   pruef.allowBlank=true;pruef.showErrorMessage=true;zelle(r,k,null,'FFF9D6').dataValidation=pruef;
   // versteckte Hilfsspalte macht aus 2+ und 2- eine Zahl; manche Programme lesen "2-" als -2
   if(!S.punkte)ws.getCell(r,cE+k).value={formula:'IF('+x+'="","",IF(ISNUMBER('+x+'),IF('+x+'<0,-'+x+'+$B$3,'+x+'),LEFT('+x+',1)+IF(RIGHT('+x+',1)="+",-$B$3,$B$3)))'};
  }
  if(schueler||n===0)zelle(r,cG,(schueler?gew(name):S.gewL)/100,'FFF2B3',true,'0%');else zelle(r,cG,{formula:'$'+L(cG)+'$'+von},'F4F2FC',false,'0%');
  if(schueler||n===0)ws.getCell(r,cG).dataValidation={type:'decimal',operator:'between',formulae:[0,1],showErrorMessage:true,error:'Bitte 0 % bis 100 %.'};
  var o=S.punkte?0:cE,s=L(o+2)+r+':'+L(o+1+S.ks)+r,m=L(o+2+S.ks)+r+':'+L(o+1+S.ks+S.km)+r,a=L(cS)+r,b=L(cM)+r,g=L(cG)+r;
  zelle(r,cS,{formula:'IF(COUNT('+s+'),AVERAGE('+s+'),"")'},'F4F2FC',false,'0.00');
  zelle(r,cM,{formula:'IF(COUNT('+m+'),AVERAGE('+m+'),"")'},'F4F2FC',false,'0.00');
  zelle(r,cE,{formula:'IF(AND(ISNUMBER('+a+'),ISNUMBER('+b+')),'+a+'*'+g+'+'+b+'*(1-'+g+'),IF(ISNUMBER('+a+'),'+a+',IF(ISNUMBER('+b+'),'+b+',"")))'},'F4F2FC',true,'0.00');
 });
 var rng=L(cE)+von+':'+L(cE)+bis,x=L(cE)+von;
 var farben=S.punkte?[[x+'>=10','C8F7C5'],['AND('+x+'>=5,'+x+'<10)','FFE8A3'],[x+'<5','FFC2C2']]:[[x+'<=2.5','C8F7C5'],['AND('+x+'>2.5,'+x+'<=4)','FFE8A3'],[x+'>4','FFC2C2']];
 ws.addConditionalFormatting({ref:rng,rules:farben.map(function(f,i){return {type:'expression',priority:i+1,formulae:['AND(ISNUMBER('+x+'),'+f[0]+')'],style:{fill:{type:'pattern',pattern:'solid',bgColor:{argb:'FF'+f[1]}}}}})});
 var z=bis+2;
 zelle(z,1,schueler?'Gesamtschnitt':'Klassenschnitt','E9E5FA',true);zelle(z,2,{formula:'IF(COUNT('+rng+'),AVERAGE('+rng+'),"")'},null,true,'0.00');
 if(!schueler){
  zelle(z+2,1,S.punkte?'Punkte':'Note (gerundet)','E9E5FA',true);zelle(z+2,2,'Anzahl','E9E5FA',true);ws.mergeCells(z+2,3,z+2,8);zelle(z+2,3,'Verteilung','E9E5FA',true);
  var gr=S.punkte?[['13–15',12.5,99],['10–12',9.5,12.5],['7–9',6.5,9.5],['4–6',3.5,6.5],['1–3',.5,3.5],['0',-1,.5]]:[['1',0,1.5],['2',1.5,2.5],['3',2.5,3.5],['4',3.5,4.5],['5',4.5,5.5],['6',5.5,99]];
  gr.forEach(function(t,k){var r=z+3+k;zelle(r,1,t[0]);zelle(r,2,{formula:'COUNTIFS('+rng+',"'+(S.punkte?'>=':'>')+t[1]+'",'+rng+',"'+(S.punkte?'<':'<=')+t[2]+'")'});ws.mergeCells(r,3,r,8);var c=zelle(r,3,{formula:'REPT("■",B'+r+')'});c.alignment={horizontal:'left'};c.font={name:'Arial',color:{argb:'FF5B4BC4'}}});
  var h=ws.getCell(z+10,1);h.value='Schülernoten nur auf Geräten speichern, die deine Schule dafür erlaubt. Die Endnote bleibt deine Entscheidung.';h.font={name:'Arial',size:9,color:{argb:'FFB00020'}};
 }
 ws.getColumn(1).width=26;for(i=2;i<=cE;i++)ws.getColumn(i).width=i<cG&&S.km>8?7:12;
 if(!S.punkte)for(i=2;i<cG;i++)ws.getColumn(cE+i).hidden=true;
 return wb;
}
function laden(){
 if(!window.ExcelJS){msg='Die Seite ist noch nicht fertig geladen. Lad sie neu.';draw();return}
 var name=S.rolle==='s'?'Meine_Noten.xlsx':'Klassennoten.xlsx';
 baue().xlsx.writeBuffer().then(function(buf){
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);
  msg='✅ '+name+' wurde erstellt. Öffne die Datei in Excel.';draw();
 }).catch(function(){msg='Das hat nicht geklappt. Lad die Seite neu und versuch es nochmal.';draw()});
}
draw();
})();
