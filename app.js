(function(){
  var KEY='sitzplan-v2', STEP=45, D2R=Math.PI/180;
  var FEEDBACK_KEY='07740f5a-370c-4ecb-8bb3-c4585332b09d';
  var room=document.getElementById('room'), namesEl=document.getElementById('names');
  var statusEl=document.getElementById('status'), countEl=document.getElementById('count');
  var auswahl=document.getElementById('auswahl');
  var sel=document.getElementById('klasse'), knameEl=document.getElementById('kname'), kdel=document.getElementById('kdel'), skipBtn=document.getElementById('skip');
  var store=load(), state=cur(), selected=null;

  function uid(){return 't'+Math.random().toString(36).slice(2,9);}
  function defaults(){
    var t=[{id:uid(),type:'pult',cx:0.5,cy:0.09,rot:0,name:'Pult'}];
    for(var r=0;r<2;r++)for(var c=0;c<3;c++)t.push({id:uid(),type:'tisch',cx:0.2+c*0.3,cy:0.34+r*0.2,rot:0,name:''});
    return {tables:t,names:''};
  }
  function load(){
    var th=null;
    try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&(s.theme==='light'||s.theme==='dark'||s.theme==='auto'))th=s.theme;if(s&&Array.isArray(s.classes)&&s.classes.length)return s;if(s&&Array.isArray(s.tables)){s.id=uid();s.name='Klasse 1';return {classes:[s],current:s.id};}}catch(e){}
    var c=newClass('Klasse 1');
    try{var o=JSON.parse(localStorage.getItem('sitzplan-v1'));if(o&&o.names)c.names=o.names;}catch(e){}
    var r={classes:[c],current:c.id};if(th)r.theme=th;return r;
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(store));return true;}catch(e){return false;}}
  function newClass(name){var d=defaults();return {id:uid(),name:name,tables:d.tables,names:'',size:0,zoom:100};}
  function cur(){return store.classes.filter(function(c){return c.id===store.current;})[0]||store.classes[0];}
  function zoom(){return (state.zoom||100)/100;}
  var wheels={}, queue=[], timers=[], animOn=false, seq=false, seqDur=1500;
  function mode(){return store.modus||0;}
  function readable(r){r=((r%360)+360)%360;if(r>180)r-=360;if(r>90)r-=180;else if(r<=-90)r+=180;return r;}
  function tilted(){return store.schrift===1;}
  function labelGeom(l,t,side){
    var z=zoom(),d=dims(t),a=t.rot*D2R,c=Math.cos(a),s=Math.sin(a),o=side*d.w/4,bw=side?d.w/2:d.w,tl=tilted();
    l.dataset.side=side;
    l.style.left=(d.w/2+o*c)+'px';l.style.top=(d.h/2+o*s)+'px';
    var lim=tl?bw:Math.min(bw/Math.max(Math.abs(c),.001),d.h/Math.max(Math.abs(s),.001));
    l.style.maxWidth=Math.max((tl?30:64)*z,Math.min(80*z,lim-6*z))+'px';
    l.style.setProperty('--lr',tl?readable(t.rot)+'deg':'0deg');
  }
  function restyleLabels(el,t){Array.prototype.forEach.call(el.querySelectorAll('.label'),function(l){labelGeom(l,t,+l.dataset.side);});}
  function mkLabel(txt,side,muted,t){
    var l=document.createElement('div');l.className='label'+(muted?' fr':'');
    l.textContent=txt;labelGeom(l,t,side);return l;
  }
  function openTables(){return state.tables.filter(function(t){return t.type!=='pult'&&!t.leer;});}
  function freeSeats(){return openTables().reduce(function(n,t){return n+(t.type==='doppel'?2:1);},0);}
  function named(){return state.tables.filter(function(t){return t.type!=='pult'&&(t.name||t.name2);});}
  var VORL=[['reihen','Reihen mit Einzeltischen'],['doppel','Reihen mit Doppeltischen'],['gruppen','Gruppentische mit je 4'],['u','U-Form'],['kreis','Kreis'],['fisch','Fischgräte'],['inseln','Fünf Gruppeninseln, Pult unten']];
  function tplLayout(key,n,W,H){
    var tw=88,th=56,dw=176,gx=96,gy=64,m=12,it=[],needH,need=n,needW=0,cap=0;
    var y0=m+th+22+th/2;
    it.push({type:'pult',x:W/2,y:m+th/2,rot:0});
    needH=y0+th/2+m;
    function grid(cnt,cols,cw,gap,type){
      var rows=Math.ceil(cnt/cols),width=cols*gap-(gap-cw),x0=(W-width)/2+cw/2;
      for(var i=0;i<cnt;i++)it.push({type:type,x:x0+(i%cols)*gap,y:y0+Math.floor(i/cols)*gy,rot:0});
      needH=y0+(rows-1)*gy+th/2+m;
    }
    if(key==='reihen')grid(n,Math.min(6,Math.max(1,Math.floor((W-2*m+8)/gx))),tw,gx,'tisch');
    else if(key==='doppel'){need=Math.ceil(n/2)*2;grid(Math.ceil(n/2),Math.min(3,Math.max(1,Math.floor((W-2*m+16)/(dw+16)))),dw,dw+16,'doppel');}
    else if(key==='gruppen'){
      var iw=2*gx-8,ih=2*gy-8,gix=34,giy=26,icols=Math.min(3,Math.max(1,Math.floor((W-2*m+gix)/(iw+gix)))),isl=Math.ceil(n/4);
      var xs0=(W-(icols*iw+(icols-1)*gix))/2;
      for(var k=0;k<isl;k++){
        var ox=xs0+(k%icols)*(iw+gix),oy=y0-th/2+Math.floor(k/icols)*(ih+giy);
        for(var j=0;j<4&&k*4+j<n;j++)it.push({type:'tisch',x:ox+tw/2+(j%2)*gx,y:oy+th/2+Math.floor(j/2)*gy,rot:0});
      }
      needH=y0-th/2+Math.ceil(isl/icols)*(ih+giy)-giy+m;
    }
    else if(key==='u'){
      var sideC=m+th/2,gs=92,yT=y0-th/2+tw/2;
      var kMax=Math.max(1,Math.floor((H-th/2-m-yT-tw/2-10-th/2)/gs)+1);
      var mBmax=n<4?n:Math.max(2,Math.min(n-2,Math.floor((W-2*(m+th)-2*m+8)/gx)));
      var mB=n<4?n:Math.min(mBmax,Math.max(3,Math.ceil(n/3)));
      if(n>=4&&Math.ceil((n-mB)/2)>kMax)mB=Math.max(2,Math.min(mBmax,n-2*kMax));
      var rest=Math.max(0,n-mB),kL=Math.min(kMax,Math.ceil(rest/2)),kR=Math.min(kMax,Math.floor(rest/2)),kk=Math.max(kL,kR,1);
      var halfB=mB*gx/2-4,xl=Math.max(sideC,W/2-halfB-th/2-8),xr=Math.min(W-sideC,W/2+halfB+th/2+8);
      for(var a=0;a<kL;a++)it.push({type:'tisch',x:xl,y:yT+a*gs,rot:90});
      for(var b=0;b<kR;b++)it.push({type:'tisch',x:xr,y:yT+b*gs,rot:-90});
      var yB=yT+(kk-1)*gs+tw/2+10+th/2;
      for(var c=0;c<mB;c++)it.push({type:'tisch',x:W/2+(c-(mB-1)/2)*gx,y:yB,rot:0});
      needH=yB+th/2+m;
    }
    else if(key==='kreis'){
      var ryMax=(H-y0-th/2-m)/2,rxMax=W/2-tw/2-m;
      var RX=Math.max(40,Math.min(rxMax,1.5*ryMax)),RY=Math.max(40,Math.min(ryMax,1.5*RX));
      var per=function(p1,q1){return Math.PI*(3*(p1+q1)-Math.sqrt((3*p1+q1)*(p1+3*q1)));};
      var fitS=null;
      for(var s0=0.3;s0<=1.0001;s0+=0.02){if(per(s0*RX-th/2,s0*RY-th/2)>=n*(tw+6)){fitS=s0;break;}}
      var rx=(fitS||1)*RX,ry=(fitS||1)*RY;
      var cnt=fitS?n:Math.max(2,Math.floor(per(rx-th/2,ry-th/2)/(tw+6)));
      var cyc=y0+ry,N=720,exs=[],eys=[],cum=[0];
      for(var q=0;q<=N;q++){
        var u=-Math.PI/2+q*2*Math.PI/N;exs.push(rx*Math.cos(u));eys.push(ry*Math.sin(u));
        if(q>0)cum.push(cum[q-1]+Math.hypot(exs[q]-exs[q-1],eys[q]-eys[q-1]));
      }
      var tot=cum[N],qq=0;
      for(var e=0;e<cnt;e++){
        var Ls=e/cnt*tot;while(qq<N-1&&cum[qq+1]<Ls)qq++;
        var fr=(Ls-cum[qq])/Math.max(1e-6,cum[qq+1]-cum[qq]);
        var px=exs[qq]+(exs[qq+1]-exs[qq])*fr,py=eys[qq]+(eys[qq+1]-eys[qq])*fr;
        var ang=Math.atan2(py/(ry*ry),px/(rx*rx))*180/Math.PI;
        it.push({type:'tisch',x:W/2+px,y:cyc+py,rot:ang-90});
      }
      needH=cyc+ry+th/2+m;
    }
    else if(key==='inseln'){
      var IA=180,IB=200,ICY=105,IBY=232,IPD=76,igx=92,igy=60;
      var ISL=[[-IA,0,-37],[IA,0,37],[0,ICY,0],[-IB,IBY,-53],[IB,IBY,53]];
      var hxy=function(d){var q=Math.abs(d)*D2R,cq=Math.cos(q),sq=Math.sin(q);return {x:(180*cq+116*sq)/2,y:(180*sq+116*cq)/2};};
      var hTop=hxy(37).y,hBot=Math.max(hxy(53).y,IPD+th/2),wHalf=0,fx=1.5,fy;
      ISL.forEach(function(o){var hx=hxy(o[2]).x;wHalf=Math.max(wHalf,Math.abs(o[0])+hx);if(o[0])fx=Math.min(fx,(W/2-m-hx)/Math.abs(o[0]));});
      fx=Math.max(1,fx);
      fy=Math.max(1,Math.min(1.5,(H-2*m-hTop-hBot)/IBY));
      needW=2*(m+wHalf);needH=2*m+hTop+IBY+hBot;
      var yT=m+hTop;
      ISL.forEach(function(o){
        var cx=W/2+o[0]*fx,cy=yT+o[1]*fy,q=o[2]*D2R,cq=Math.cos(q),sq=Math.sin(q);
        [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(l){
          var lx=l[0]*igx/2,ly=l[1]*igy/2;
          it.push({type:'tisch',x:cx+lx*cq-ly*sq,y:cy+lx*sq+ly*cq,rot:o[2]});
        });
      });
      it[0].x=W/2;it[0].y=yT+IBY*fy+IPD;
      cap=20;need=Math.min(n,cap);
    }
    else if(key==='fisch'){
      var cpb=W>=500?2:1,gF=108,rF=80,aisle=44,perRow=2*cpb,rowsF=Math.ceil(n/perRow);
      for(var f=0;f<n;f++){
        var row=Math.floor(f/perRow),pos=f%perRow,left=pos<cpb,cc=left?pos:pos-cpb;
        var fx=left?W/2-aisle/2-gF/2-cc*gF:W/2+aisle/2+gF/2+cc*gF;
        it.push({type:'tisch',x:fx,y:y0+row*rF,rot:left?25:-25});
      }
      needH=y0+(rowsF-1)*rF+46+m;
    }
    var placed=it.reduce(function(a,o){return a+(o.type==='pult'?0:(o.type==='doppel'?2:1));},0);
    return {items:it,needH:needH,needW:needW,placed:placed,need:need,cap:cap};
  }
  function applyVorlage(key){
    var n=Math.max(2,names().length||freeSeats()||20);
    var wrapW=document.querySelector('.raumwrap').clientWidth,i=state.size||0,res,W,H;
    for(;;){
      W=wrapW*SIZES[i].w-4;H=SIZES[i].h;
      res=tplLayout(key,n,W,H);
      if((res.needH<=H&&(res.needW||0)<=W&&res.placed>=res.need)||i>=SIZES.length-1)break;
      i++;
    }
    var wasSize=state.size||0,fits=res.needH<=H&&(res.needW||0)<=W&&res.placed>=res.need,label=key;
    VORL.forEach(function(v){if(v[0]===key)label=v[1];});
    state.size=i;
    state.tables=res.items.map(function(o){return {id:uid(),type:o.type,cx:o.x/W,cy:o.y/H,rot:o.rot,name:o.type==='pult'?'Pult':'',name2:''};});
    selected=null;save();applySize();
    var nm=['Klein','Mittel','Groß','Sehr groß'];
    say('Vorlage „'+label+'“ angelegt ('+res.placed+' Plätze).'+(i>wasSize?' Das Feld ist auf „'+nm[i]+'“ gewachsen, damit alles passt.':'')+(fits?'':(res.placed<res.need?' Es passen nur '+res.placed+' von '+res.need+' Plätzen in diese Aufstellung. Nimm dafür eine andere Vorlage.':' Es passt nicht ganz aufs Feld.'))+(res.cap&&n>res.cap?(' Du hast '+n+' Namen, diese Aufstellung hat nur '+res.cap+' Plätze. Füg Tische hinzu oder nimm eine andere Vorlage.'):''));
  }
  var TOUR=[
    {sel:['h1'],t:'Willkommen bei Neuland',x:'Hier lost du Sitzplätze aus. Diese kurze Tour zeigt dir, wo was ist. Mit „Weiter“ und „Zurück“ gehst du durch, mit ✕ beendest du sie.'},
    {sel:['#themesw','#tourbtn'],t:'Hell und dunkel',x:'Die Seite öffnet sich so, wie dein Gerät eingestellt ist. Mit dem Schalter wechselst du. Stellst du ihn wieder passend zum Gerät, ist es wieder automatisch. Das i startet diese Tour.'},
    {sel:['#klasse','#kneu','#kname','#kdel'],t:'Klassen',x:'Jede Klasse hat ihren eigenen Sitzplan. Wähl eine Klasse, lege eine neue an und gib ihr darunter einen Namen.'},
    {sel:['#names','#count'],t:'Namen',x:'Ein Name pro Zeile. Zwei Namen mit + dazwischen, zum Beispiel „Anna + Tom“, kommen auf einen Doppeltisch. Darunter siehst du, wie viele Namen und Plätze es gibt.'},
    {sel:['#draw','.stepper'],t:'Auslosen',x:'Verteilt die Namen auf die Tische. Mit − und + stellst du ein, wie viele Runden hintereinander gelost werden.'},
    {sel:['#add','#addDoppel','#addPult','#fill'],t:'Tische',x:'Hier fügst du Tische, Doppeltische oder ein Pult hinzu. „Tische für alle Namen“ legt automatisch genug Tische an.'},
    {sel:['#vorlage','#vapply'],t:'Vorlagen',x:'Wähl eine fertige Aufstellung wie Reihen, U-Form oder Kreis. Die Vorlage ersetzt deine Tische und macht das Feld bei Bedarf größer.'},
    {sel:['#modus'],t:'Ablauf der Auslosung',x:'„Sofort“ zeigt die Namen direkt. Bei „Alle Räder“ dreht sich auf jedem Tisch ein Rad, bei „Rad für Rad“ drehen sie nacheinander.'},
    {sel:['#schrift'],t:'Schrift der Namen',x:'„Gerade“ schreibt die Namen immer waagerecht, auch auf gedrehten Tischen. „Mit Tisch gedreht“ dreht die Namen mit. Das gilt auch für das PDF.'},
    {sel:['#sizes','#zoom'],t:'Feldgröße und Zoom',x:'Für große Klassen wählst du ein größeres Feld. Mit dem Zoom machst du alles kleiner, damit du mehr siehst.'},
    {sel:['#feld'],t:'Das Feld',x:'Verschieb die Tische mit dem Finger. Wenn du einen Tisch antippst, wird er ausgewählt.'},
    {sel:['#auswahl','.item.sel'],needSel:true,t:'Tisch bearbeiten',x:'Bei einem ausgewählten Tisch kannst du ihn drehen, leer lassen oder entfernen. Leer gelassene Tische bleiben beim Auslosen frei.'},
    {sel:['#vbtn','#pdfbtn'],t:'Verlauf und PDF',x:'Im Verlauf stehen alle Auslosungen. Dort wählst du Runden aus, löschst sie oder machst ein PDF. „Als PDF“ speichert den aktuellen Plan.'},
    {sel:['#sicherung'],t:'Sichern',x:'Hier speicherst du alle Klassen und Pläne als Datei, zum Beispiel in der Dateien-App. Mit „Sicherung laden“ holst du sie zurück, auch auf einem anderen Gerät. Dabei wird nichts gelöscht, es kommt nur dazu.'},
    {sel:['#fb'],t:'Feedback',x:'Schreib mir, was dir gefällt, was fehlt oder was nervt.'}
  ];
  var tourI=-1,tourSel=false;
  function tourEls(st){return st.sel.map(function(q){return document.querySelector(q);}).filter(Boolean);}
  function tourDraw(){
    if(tourI<0)return;
    var W=window.innerWidth,H=window.innerHeight,pad=6,rr=10,d='M0 0H'+W+'V'+H+'H0Z',ring='';
    tourEls(TOUR[tourI]).forEach(function(el){
      var r=el.getBoundingClientRect();
      if(!r.width&&!r.height)return;
      var x=r.left-pad,y=r.top-pad,w=r.width+2*pad,h=r.height+2*pad;
      var q='M'+(x+rr)+' '+y+'H'+(x+w-rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+w)+' '+(y+rr)+'V'+(y+h-rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+w-rr)+' '+(y+h)+'H'+(x+rr)+'A'+rr+' '+rr+' 0 0 1 '+x+' '+(y+h-rr)+'V'+(y+rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+rr)+' '+y+'Z';
      d+=q;ring+=q;
    });
    document.getElementById('tdim').setAttribute('d',d);
    document.getElementById('tring').setAttribute('d',ring);
  }
  function tourShow(i){
    tourI=Math.max(0,Math.min(TOUR.length-1,i));
    var st=TOUR[tourI];
    if(st.needSel){
      var t0=state.tables.filter(function(x){return x.type!=='pult';})[0];
      if(t0){selected=t0.id;tourSel=true;syncSel();}
    }else if(tourSel){tourSel=false;select(null);}
    var els=tourEls(st);
    if(els[0]){els[0].scrollIntoView({block:'start'});window.scrollBy(0,-72);}
    document.getElementById('ttitle').textContent=st.t;
    document.getElementById('ttext').textContent=st.x;
    document.getElementById('tstep').textContent=(tourI+1)+' von '+TOUR.length;
    document.getElementById('tback').disabled=tourI===0;
    document.getElementById('tnext').textContent=tourI===TOUR.length-1?'Fertig':'Weiter';
    tourDraw();
  }
  function tourOpen(){document.getElementById('tour').hidden=false;document.body.classList.add('tourOn');tourShow(0);}
  function tourClose(){
    document.getElementById('tour').hidden=true;document.body.classList.remove('tourOn');tourI=-1;
    if(tourSel){tourSel=false;select(null);}
  }
  function assignRound(P){
    var tabs=openTables();
    state.tables.forEach(function(t){if(t.type!=='pult'){t.name='';t.name2='';}});
    var doubles=shuffle(tabs.filter(function(t){return t.type==='doppel';}));
    var rest=P.singles.slice();
    shuffle(P.pairs.slice()).forEach(function(pr){
      var d=doubles.shift();
      if(d){d.name=pr[0];d.name2=pr[1];}else rest.push(pr[0],pr[1]);
    });
    var seats=[];
    tabs.forEach(function(t){
      if(t.type==='doppel'){if(!t.name)seats.push([t,1],[t,2]);}else seats.push([t,1]);
    });
    shuffle(seats);shuffle(rest);
    var placed=0;
    rest.forEach(function(nm,i){var st=seats[i];if(!st)return;if(st[1]===1)st[0].name=nm;else st[0].name2=nm;placed++;});
    return {missing:rest.length-placed,free:seats.length-placed};
  }
  var play=null, afterAnim=null, vsel=[], varm=null;
  function cancelPlay(){if(play){clearTimeout(play.timer);play=null;}}
  function stopAll(){cancelPlay();stopAnim();}
  function applyNames(e){
    var m={},m2={};e.items.forEach(function(it){m[it.id]=it.name;m2[it.id]=it.name2;});
    state.tables.forEach(function(t){if(t.type!=='pult'){t.name=m[t.id]||'';t.name2=m2[t.id]||'';}});
  }
  function playRound(){
    if(!play)return;
    var my=play,e=my.batch[my.idx],total=my.batch.length;
    if(my.idx===0)my.msg=statusEl.textContent;
    applyNames(e);save();
    say('Runde '+(my.idx+1)+' von '+total);
    var list=state.tables.filter(function(t){return t.type!=='pult'&&(t.name||t.name2);});
    function next(){
      if(play!==my)return;
      if(my.idx>=total-1){play=null;skipBtn.hidden=true;say(my.msg||'Ausgelost.');return;}
      skipBtn.hidden=false;
      my.timer=setTimeout(function(){if(play!==my)return;my.idx++;playRound();},3000);
    }
    if(mode()>0&&list.length){animate(list);afterAnim=next;}
    else{render();next();}
  }
  function snap(label){
    return {ts:Date.now(),label:label,rw:room.clientWidth,rh:room.clientHeight,z:zoom(),
      items:state.tables.map(function(t){return {id:t.id,type:t.type,cx:t.cx,cy:t.cy,rot:t.rot,name:t.name,name2:t.name2,leer:t.leer};})};
  }
  function ordered(items,rh,z){
    return items.filter(function(t){return t.type!=='pult';})
      .map(function(t){return {t:t,b:Math.round(t.cy*rh/(50*z))};})
      .sort(function(a,b){return a.b-b.b||a.t.cx-b.t.cx;})
      .map(function(o){return o.t;});
  }
  function listText(e){
    return ordered(e.items,e.rh,e.z).map(function(t,i){
      var nm=t.leer?'leer':(t.type==='doppel'?((t.name||'frei')+' & '+(t.name2||'frei')):(t.name||'frei'));
      return (i+1)+' '+nm;
    }).join(' · ');
  }
  function showEntry(e){
    stopAnim();
    cancelPlay();state.tables=e.items.map(function(it){return {id:it.id,type:it.type,cx:it.cx,cy:it.cy,rot:it.rot,name:it.name,name2:it.name2,leer:it.leer};});
    selected=null;save();render();
    say('Sitzplan angezeigt: '+(e.label||'Auslosung')+'.');
  }
  function updV(){
    var h=state.history||[];
    document.getElementById('vcount').textContent=h.length?(vsel.length+' von '+h.length+' ausgewählt'):'';
    document.getElementById('vall').textContent=(h.length&&vsel.length===h.length)?'Auswahl aufheben':'Alle wählen';
  }
  function renderVerlauf(){
    var box=document.getElementById('vlist');box.innerHTML='';
    var h=state.history||[];
    vsel=vsel.filter(function(e){return h.indexOf(e)>=0;});
    updV();
    if(!h.length){box.textContent='Noch keine Auslosung. Der Verlauf füllt sich, sobald du auslost.';return;}
    h.forEach(function(e){
      var d=document.createElement('div');d.className='ve';
      var lab=document.createElement('label');lab.className='vt vchk';
      var cb=document.createElement('input');cb.type='checkbox';cb.checked=vsel.indexOf(e)>=0;
      cb.addEventListener('change',function(){
        var k=vsel.indexOf(e);
        if(cb.checked&&k<0)vsel.push(e);
        if(!cb.checked&&k>=0)vsel.splice(k,1);
        updV();
      });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode((e.label||'Auslosung')+' · '+new Date(e.ts).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})));
      var p=document.createElement('p');p.className='vp';p.textContent=listText(e);
      var b=document.createElement('div');b.className='row';
      var sb=document.createElement('button');sb.textContent='Auf dem Feld zeigen';sb.addEventListener('click',function(){showEntry(e);});
      var fb=document.createElement('button');fb.textContent='Als PDF';fb.addEventListener('click',function(){makePdf(e);});
      b.appendChild(sb);b.appendChild(fb);d.appendChild(lab);d.appendChild(p);d.appendChild(b);box.appendChild(d);
    });
  }
  function syncRunden(){var r=store.runden||1;document.getElementById('rcount').textContent=r+(r===1?' Runde':' Runden');}
  function makePdf(list){
    list=[].concat(list);
    var lib=window.jspdf&&window.jspdf.jsPDF;
    if(!lib){say('Der PDF-Export ist gerade nicht verfügbar. Prüf deine Verbindung.');return;}
    var doc=new lib({orientation:'landscape',unit:'mm',format:'a4'});
    list.forEach(function(e,i){if(i>0)doc.addPage();drawPage(doc,e,i,list.length);});
    doc.save('sitzplan'+(state.name?'-'+state.name.replace(/[^a-z0-9äöüß]+/gi,'-'):'')+(list.length>1?'-verlauf':'')+'.pdf');
  }
  function drawPage(doc,e,idx,total){
    
    
    
    var PW=297,PH=210,M=12,top=M+10;
    doc.setTextColor(0,0,0);doc.setFont('helvetica','bold');doc.setFontSize(16);
    doc.text('Sitzplan'+(state.name?' '+state.name:''),M,M+4);
    doc.setFont('helvetica','normal');doc.setFontSize(10);
    doc.text([e.label,new Date(e.ts).toLocaleDateString('de-DE')].filter(Boolean).join(' · '),PW-M,M+4,{align:'right'});
    var asp=e.rw/e.rh,W=PW-2*M,availH=PH-top-7-M,H=W/asp;
    if(H>availH){H=availH;W=H*asp;}
    var X=(PW-W)/2,Y=top+7,k=W/e.rw;
    doc.setFillColor(37,68,58);doc.rect(X,top,W,7,'F');
    doc.setTextColor(255,255,255);doc.setFontSize(10);doc.text('Tafel',X+W/2,top+4.7,{align:'center'});
    doc.setDrawColor(37,68,58);doc.setLineWidth(0.4);doc.rect(X,Y,W,H);
    e.items.forEach(function(it){
      var w=(it.type==='pult'?112:(it.type==='doppel'?176:88))*e.z*k,h=56*e.z*k,a=it.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      var hx=(w*Math.abs(c)+h*Math.abs(s))/2,hy=(w*Math.abs(s)+h*Math.abs(c))/2;
      var cx=X+clamp(it.cx*W,hx,Math.max(hx,W-hx)),cy=Y+clamp(it.cy*H,hy,Math.max(hy,H-hy));
      var p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(function(q){return [cx+q[0]*c-q[1]*s,cy+q[0]*s+q[1]*c];});
      if(it.type==='pult')doc.setFillColor(220,197,154);else doc.setFillColor(251,247,238);
      doc.setDrawColor(156,122,60);doc.setLineWidth(0.3);
      doc.lines([[p[1][0]-p[0][0],p[1][1]-p[0][1]],[p[2][0]-p[1][0],p[2][1]-p[1][1]],[p[3][0]-p[2][0],p[3][1]-p[2][1]]],p[0][0],p[0][1],[1,1],'FD',true);
      if(it.type==='doppel'){doc.setDrawColor(156,122,60);doc.line((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,(p[3][0]+p[2][0])/2,(p[3][1]+p[2][1])/2);}
      var slots=it.leer?[{t:'leer',o:0,e:true,w:w}]:(it.type==='pult'?[{t:'Pult',o:0,e:false,w:w}]:(it.type==='doppel'?[{t:it.name||'frei',o:-w/4,e:!it.name,w:w/2},{t:it.name2||'frei',o:w/4,e:!it.name2,w:w/2}]:[{t:it.name||'frei',o:0,e:!it.name,w:w}]));
      slots.forEach(function(sl){
        var fs=Math.max(5,Math.min(14,sl.w*0.2)),sx=cx+sl.o*c,sy=cy+sl.o*s;
        doc.setFontSize(fs);
        if(sl.e)doc.setTextColor(140,140,140);else doc.setTextColor(28,42,36);
        var tl=tilted(),tr=readable(it.rot),avail=(tl?sl.w:Math.min(sl.w/Math.max(Math.abs(c),.001),h/Math.max(Math.abs(s),.001)))-3;
        var lines,lh,words=sl.t.split(/\s+/).filter(Boolean);
        for(;;){
          doc.setFontSize(fs);lines=doc.splitTextToSize(sl.t,Math.max(avail,4));
          var intact=words.every(function(wd){return lines.some(function(L){return L.indexOf(wd)>=0;});});
          if((lines.length<=2&&intact)||fs<=3.5)break;
          fs-=0.5;
        }
        if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
        lh=fs*0.3528*1.15;
        lines.forEach(function(l,i){
          var kk=(i-(lines.length-1)/2)*lh;
          if(tl){var q=tr*Math.PI/180,cq=Math.cos(q),sq=Math.sin(q),cap=fs*0.3528*0.36,tw=doc.getTextWidth(l);doc.text(l,sx-kk*sq-cq*tw/2-sq*cap,sy+kk*cq-sq*tw/2+cq*cap,{angle:-tr});}
          else doc.text(l,sx,sy+kk,{align:'center',baseline:'middle'});
        });
      });
    });
    if(total>1){doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(120,120,120);doc.text('Seite '+(idx+1)+' von '+total,PW/2,PH-6,{align:'center'});}
  }
  function makeWheel(rot,side,t){
    var w=document.createElement('div');w.className='radwrap';
    if(side){var d=dims(t),q=t.rot*D2R,o=side*d.w/4;w.style.left=(d.w/2+o*Math.cos(q))+'px';w.style.top=(d.h/2+o*Math.sin(q))+'px';}
    var r=document.createElement('div');r.className='rad';r.style.transform='rotate('+rot+'deg)';
    var z=document.createElement('div');z.className='zeiger';
    w.appendChild(r);w.appendChild(z);return w;
  }
  function endAnim(){animOn=false;timers.forEach(clearTimeout);timers=[];queue=[];skipBtn.hidden=true;}
  function stopAnim(){endAnim();wheels={};afterAnim=null;}
  function finishWheel(id){
    delete wheels[id];
    var el=elFor(id);
    if(el){
      el.classList.remove('dreh');
      Array.prototype.forEach.call(el.querySelectorAll('.radwrap'),function(x){x.remove();});
      Array.prototype.forEach.call(el.querySelectorAll('.label'),function(l){l.classList.remove('pop');void l.offsetWidth;l.classList.add('pop');});
    }
    if(!Object.keys(wheels).length){endAnim();var cb=afterAnim;afterAnim=null;if(cb)cb();}
    else if(seq&&queue.length&&animOn)timers.push(setTimeout(nextSeq,300));
  }
  function startWheel(id,dur){var w=wheels[id];if(!w||w.start)return;w.start=performance.now();w.dur=dur;w.from=w.rot;w.turns=3+Math.random()*2;}
  function nextSeq(){if(animOn&&queue.length)startWheel(queue.shift(),seqDur);}
  function tick(now){
    Object.keys(wheels).forEach(function(id){
      var w=wheels[id];if(!w||!w.start)return;
      var p=(now-w.start)/w.dur;
      if(p>=1){finishWheel(id);return;}
      w.rot=w.from+w.turns*360*(1-Math.pow(1-Math.max(0,p),3));
      var el=elFor(id),rs=el?el.querySelectorAll('.rad'):[];
      Array.prototype.forEach.call(rs,function(r){r.style.transform='rotate('+w.rot+'deg)';});
    });
    if(animOn)requestAnimationFrame(tick);
  }
  function animate(list){
    stopAnim();
    if(!list.length)return;
    list.forEach(function(t){wheels[t.id]={rot:Math.random()*360};});
    animOn=true;skipBtn.hidden=false;render();
    seq=mode()===2;
    if(seq){queue=list.map(function(t){return t.id;});seqDur=Math.max(900,Math.min(2200,2400-list.length*50));nextSeq();}
    else list.forEach(function(t){startWheel(t.id,2400+Math.random()*1800);});
    requestAnimationFrame(tick);
  }
  function fillSelect(){
    sel.innerHTML='';
    store.classes.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.name||'Ohne Namen';o.selected=c.id===store.current;sel.appendChild(o);});
  }
  function loadClass(){
    stopAll();state=cur();selected=null;
    knameEl.value=state.name||'';namesEl.value=state.names==null?'':state.names;vsel=[];renderVerlauf();
    applySize();
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function say(m){statusEl.textContent=m;}
  var SIZES=[{w:1,h:360},{w:1.5,h:480},{w:2,h:640},{w:3,h:860}];
  function applySize(){
    var i=state.size||0,s=SIZES[i]||SIZES[0];
    var z=zoom();document.getElementById('feld').style.width=(s.w*z*100)+'%';
    room.style.height=(s.h*z)+'px';
    Array.prototype.forEach.call(document.querySelectorAll('#sizes button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.s===i));});
    document.getElementById('zl').textContent=(state.zoom||100)+' %';document.getElementById('zoom').value=state.zoom||100;render();
    state.tables.forEach(function(t){var el=elFor(t.id);if(el)place(el,t);});
  }
  function freeSpot(t){
    var W=room.clientWidth,H=room.clientHeight,h=half(t);
    var z=zoom();
    for(var y=h.y;y<=H-h.y;y+=64*z)for(var x=h.x;x<=W-h.x;x+=96*z){
      var ok=state.tables.every(function(o){var c=center(o),ho=half(o);return Math.abs(c.x-x)>=h.x+ho.x+4||Math.abs(c.y-y)>=h.y+ho.y+4;});
      if(ok)return {cx:x/W,cy:y/H};
    }
    return null;
  }
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x;}return a;}

  function dims(t){var z=zoom();return t.type==='pult'?{w:112*z,h:56*z}:(t.type==='doppel'?{w:176*z,h:56*z}:{w:88*z,h:56*z});}
  function half(t){
    var d=dims(t),a=t.rot*D2R,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
    return {x:(d.w*c+d.h*s)/2,y:(d.w*s+d.h*c)/2};
  }
  function center(t){
    var h=half(t),W=room.clientWidth,H=room.clientHeight;
    return {x:clamp(t.cx*W,h.x,Math.max(h.x,W-h.x)),y:clamp(t.cy*H,h.y,Math.max(h.y,H-h.y))};
  }
  function place(el,t){
    var d=dims(t),c=center(t);
    el.style.left=(c.x-d.w/2)+'px';
    el.style.top=(c.y-d.h/2)+'px';
  }
  function elFor(id){return room.querySelector('[data-id="'+id+'"]');}
  function current(){return state.tables.filter(function(t){return t.id===selected;})[0];}
  function parseNames(){
    var pairs=[],singles=[];
    namesEl.value.split('\n').forEach(function(line){
      line=line.trim();if(!line)return;
      var parts=line.split(/\s*(?:\+|&|,|;|\/)\s*|\s+und\s+/).map(function(x){return x.trim();}).filter(Boolean);
      if(parts.length>=2){pairs.push([parts[0],parts[1]]);parts.slice(2).forEach(function(x){singles.push(x);});}
      else if(parts.length===1)singles.push(parts[0]);
    });
    return {pairs:pairs,singles:singles};
  }
  function names(){var p=parseNames(),all=p.singles.slice();p.pairs.forEach(function(x){all.push(x[0],x[1]);});return all;}
  function tische(){return state.tables.filter(function(t){return t.type!=='pult';});}
  function updateCount(){countEl.textContent=names().length+' Namen, '+freeSeats()+' Plätze';}

  function syncSel(){
    Array.prototype.forEach.call(room.children,function(el){el.classList.toggle('sel',el.dataset.id===selected);});
    auswahl.classList.toggle('an',!!selected);
    var ct=current();document.getElementById('leerbtn').textContent=(ct&&ct.leer)?'Wieder nutzen':'Leer lassen';
  }
  function select(id){selected=id;syncSel();}

  function render(){
    room.innerHTML='';var nm={};ordered(state.tables,room.clientHeight,zoom()).forEach(function(t,i){nm[t.id]=i+1;});
    state.tables.forEach(function(t){
      var d=dims(t),el=document.createElement('div');
      el.className='item'+(t.type==='pult'?' pult':'')+(t.type==='doppel'?' doppel':'')+(t.leer?' gesperrt':'');
      el.dataset.id=t.id;
      el.style.width=d.w+'px';el.style.height=d.h+'px';el.style.setProperty('--z',zoom());el.style.fontSize=Math.max(8,13*zoom())+'px';
      var p=document.createElement('div');p.className='platte';p.style.transform='rotate('+t.rot+'deg)';
      var labs=t.type==='pult'?[mkLabel('Pult',0,false,t)]:(t.leer?[mkLabel('leer',0,true,t)]:(t.type==='doppel'?[mkLabel(t.name||'frei',-1,!t.name,t),mkLabel(t.name2||'frei',1,!t.name2,t)]:[mkLabel(t.name||'frei',0,!t.name,t)]));
      el.appendChild(p);labs.forEach(function(l){el.appendChild(l);});
      if(wheels[t.id]){el.classList.add('dreh');if(t.type==='doppel'){el.appendChild(makeWheel(wheels[t.id].rot,-1,t));el.appendChild(makeWheel(wheels[t.id].rot,1,t));}else el.appendChild(makeWheel(wheels[t.id].rot,0,t));}
      if(nm[t.id]){var nb=document.createElement('span');nb.className='nrn';nb.textContent=nm[t.id];el.appendChild(nb);}
      place(el,t);
      el.addEventListener('pointerdown',function(e){startDrag(e,t,el);});
      room.appendChild(el);
    });
    syncSel();updateCount();
  }

  function startDrag(e,t,el){
    e.stopPropagation();
    select(t.id);
    var sx=e.clientX,sy=e.clientY,c0=center(t),h=half(t),W=room.clientWidth,H=room.clientHeight;
    el.setPointerCapture(e.pointerId);
    function move(ev){
      var x=clamp(c0.x+ev.clientX-sx,h.x,Math.max(h.x,W-h.x));
      var y=clamp(c0.y+ev.clientY-sy,h.y,Math.max(h.y,H-h.y));
      t.cx=x/W;t.cy=y/H;place(el,t);
    }
    function up(){
      el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerup',up);
      el.removeEventListener('pointercancel',up);
      save();
    }
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',up);
    el.addEventListener('pointercancel',up);
  }

  function rotate(d){
    var t=current();if(!t)return;
    t.rot+=d;
    var c=center(t);t.cx=c.x/room.clientWidth;t.cy=c.y/room.clientHeight;
    var el=elFor(t.id);
    el.firstChild.style.transform='rotate('+t.rot+'deg)';
    place(el,t);restyleLabels(el,t);save();
  }

  room.addEventListener('pointerdown',function(){select(null);});
  document.getElementById('rl').addEventListener('click',function(){rotate(-STEP);});
  document.getElementById('rr').addEventListener('click',function(){rotate(STEP);});

  document.getElementById('add').addEventListener('click',function(){
    var t={id:uid(),type:'tisch',cx:0.5,cy:0.5,rot:0,name:''},s=freeSpot(t);
    if(!s){say('Das Feld ist voll. Wähl ein größeres Feld.');return;}
    t.cx=s.cx;t.cy=s.cy;
    state.tables.push(t);selected=t.id;save();render();say('Tisch hinzugefügt. Schieb ihn an seinen Platz.');
  });
  document.getElementById('addPult').addEventListener('click',function(){
    var t={id:uid(),type:'pult',cx:0.5,cy:0.5,rot:0,name:'Pult'},s=freeSpot(t);
    if(!s){say('Das Feld ist voll. Wähl ein größeres Feld.');return;}
    t.cx=s.cx;t.cy=s.cy;
    state.tables.push(t);selected=t.id;save();render();say('Pult hinzugefügt.');
  });
  VORL.forEach(function(v){var o=document.createElement('option');o.value=v[0];o.textContent=v[1];document.getElementById('vorlage').appendChild(o);});
  var tplArm=null;
  document.getElementById('vapply').addEventListener('click',function(){
    var key=document.getElementById('vorlage').value,b=this;
    if(!key){say('Wähl zuerst eine Vorlage aus.');return;}
    if(!tplArm){b.textContent='Wirklich ersetzen?';tplArm=setTimeout(function(){tplArm=null;b.textContent='Anwenden';},3000);return;}
    clearTimeout(tplArm);tplArm=null;b.textContent='Anwenden';
    stopAll();applyVorlage(key);
  });
  document.getElementById('tourbtn').addEventListener('click',tourOpen);
  document.getElementById('tnext').addEventListener('click',function(){if(tourI>=TOUR.length-1)tourClose();else tourShow(tourI+1);});
  document.getElementById('tback').addEventListener('click',function(){if(tourI>0)tourShow(tourI-1);});
  document.getElementById('tclose').addEventListener('click',tourClose);
  window.addEventListener('scroll',tourDraw,{passive:true});
  window.addEventListener('resize',tourDraw);
  document.addEventListener('keydown',function(e){
    if(tourI<0)return;
    if(e.key==='Escape')tourClose();
    else if(e.key==='ArrowRight')document.getElementById('tnext').click();
    else if(e.key==='ArrowLeft')document.getElementById('tback').click();
  });
  document.getElementById('addDoppel').addEventListener('click',function(){
    var t={id:uid(),type:'doppel',cx:0.5,cy:0.5,rot:0,name:'',name2:''},s=freeSpot(t);
    if(!s){say('Das Feld ist voll. Wähl ein größeres Feld.');return;}
    t.cx=s.cx;t.cy=s.cy;state.tables.push(t);selected=t.id;save();render();say('Doppeltisch hinzugefügt. Schieb ihn an seinen Platz.');
  });
  document.getElementById('leerbtn').addEventListener('click',function(){
    var t=current();if(!t)return;
    if(t.type==='pult'){say('Das Pult bleibt immer leer.');return;}
    t.leer=!t.leer;if(t.leer){t.name='';t.name2='';}
    save();render();
    say(t.leer?'Dieser Tisch bleibt beim Auslosen leer.':'Dieser Tisch wird wieder mit ausgelost.');
  });
  document.getElementById('del').addEventListener('click',function(){
    if(!selected)return;
    state.tables=state.tables.filter(function(t){return t.id!==selected;});
    selected=null;save();render();say('Entfernt.');
  });

  document.getElementById('draw').addEventListener('click',function(){
    stopAll();
    var P=parseNames(),total=names().length;
    if(!total){say('Trag zuerst Namen ein, einen pro Zeile.');return;}
    var rounds=Math.max(1,store.runden||1),batch=[],res;
    for(var rr=1;rr<=rounds;rr++){
      res=assignRound(P);
      batch.push(snap(rounds>1?('Runde '+rr+' von '+rounds):''));
    }
    state.history=batch.concat(state.history||[]).slice(0,40);
    if(!document.getElementById('verlauf').hidden)renderVerlauf();
    if(rounds>1){play={batch:batch,idx:0,timer:null,msg:''};setTimeout(playRound,0);}
    else{var anim=mode()>0?named():null;save();render();if(anim)animate(anim);}
    if(res.missing>0)say('Zu wenige Plätze: '+res.missing+(res.missing===1?' Name hat':' Namen haben')+' keinen Platz. Füg Tische hinzu.');
    else if(res.free>0)say('Ausgelost. '+res.free+(res.free===1?' Platz bleibt':' Plätze bleiben')+' frei.');
    else say(rounds>1?('Alle '+rounds+' Runden ausgelost, sie stehen im Verlauf.'):'Ausgelost. Jeder hat einen Platz.');
  });

  knameEl.value=state.name||'';fillSelect();
  namesEl.value=state.names||'';
  sel.addEventListener('change',function(){store.current=sel.value;save();loadClass();say('');});
  document.getElementById('kneu').addEventListener('click',function(){
    var c=newClass('Klasse '+(store.classes.length+1));
    store.classes.push(c);store.current=c.id;save();fillSelect();loadClass();
    knameEl.focus();knameEl.select();say('Neue Klasse angelegt. Gib ihr einen Namen.');
  });
  knameEl.addEventListener('input',function(){
    state.name=knameEl.value;save();
    var o=sel.options[sel.selectedIndex];if(o)o.textContent=state.name||'Ohne Namen';
  });
  var armed=null;
  function disarm(){clearTimeout(armed);armed=null;kdel.textContent='Klasse löschen';}
  kdel.addEventListener('click',function(){
    if(store.classes.length<2){say('Mindestens eine Klasse bleibt.');return;}
    if(!armed){kdel.textContent='Wirklich löschen?';armed=setTimeout(disarm,3000);return;}
    disarm();
    store.classes=store.classes.filter(function(c){return c.id!==state.id;});
    store.current=store.classes[0].id;save();fillSelect();loadClass();say('Klasse gelöscht.');
  });
  document.getElementById('zoom').addEventListener('input',function(e){state.zoom=+e.target.value;save();applySize();});
  function syncModus(){Array.prototype.forEach.call(document.querySelectorAll('#modus button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.m===mode()));});}
  document.getElementById('modus').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    store.modus=+b.dataset.m;save();syncModus();
    say(['Die Namen erscheinen sofort auf den Tischen.','Auf jedem Tisch dreht sich ein Rad, alle gleichzeitig.','Jeder Tisch hat ein Rad, sie drehen nacheinander.'][store.modus]);
  });
  syncModus();
  function syncSchrift(){Array.prototype.forEach.call(document.querySelectorAll('#schrift button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.n===(store.schrift||0)));});}
  document.getElementById('schrift').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    store.schrift=+b.dataset.n;save();syncSchrift();render();
    say(store.schrift===1?'Die Namen drehen sich mit dem Tisch, auch im PDF.':'Die Namen stehen immer gerade, auch im PDF.');
  });
  syncSchrift();
  skipBtn.addEventListener('click',function(){
    var p=play;cancelPlay();
    Object.keys(wheels).forEach(finishWheel);endAnim();
    if(p){applyNames(p.batch[p.batch.length-1]);save();render();}
    say('Ausgelost.');
  });
  syncRunden();
  document.getElementById('rminus').addEventListener('click',function(){store.runden=Math.max(1,(store.runden||1)-1);save();syncRunden();});
  document.getElementById('rplus').addEventListener('click',function(){store.runden=Math.min(10,(store.runden||1)+1);save();syncRunden();});
  document.getElementById('vbtn').addEventListener('click',function(){
    var v=document.getElementById('verlauf');v.hidden=!v.hidden;
    room.classList.toggle('zeigNr',!v.hidden);
    if(!v.hidden){renderVerlauf();v.scrollIntoView({block:'nearest'});}
  });
  document.getElementById('vall').addEventListener('click',function(){
    var h=state.history||[];
    vsel=(h.length&&vsel.length===h.length)?[]:h.slice();
    renderVerlauf();
  });
  function vdisarm(){clearTimeout(varm);varm=null;document.getElementById('vdel').textContent='Auswahl löschen';}
  document.getElementById('vdel').addEventListener('click',function(){
    if(!vsel.length){say('Wähle zuerst Einträge im Verlauf aus.');return;}
    if(!varm){this.textContent='Wirklich löschen?';varm=setTimeout(vdisarm,3000);return;}
    vdisarm();
    var n=vsel.length;
    state.history=(state.history||[]).filter(function(e){return vsel.indexOf(e)<0;});
    vsel=[];save();renderVerlauf();
    say(n+(n===1?' Eintrag':' Einträge')+' gelöscht.');
  });
  document.getElementById('vpdfsel').addEventListener('click',function(){
    if(!vsel.length){say('Wähle zuerst Einträge im Verlauf aus.');return;}
    makePdf((state.history||[]).filter(function(e){return vsel.indexOf(e)>=0;}));
  });
  document.getElementById('vpdfall').addEventListener('click',function(){
    var h=state.history||[];
    if(!h.length){say('Der Verlauf ist noch leer.');return;}
    makePdf(h);
  });
  document.getElementById('pdfbtn').addEventListener('click',function(){makePdf(snap(''));});
  function effTheme(){
    var t=store.theme;if(t==='light'||t==='dark')return t;
    return (window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
  }
  function applyTheme(){
    var t=store.theme,root=document.documentElement;
    if(t==='light'||t==='dark')root.setAttribute('data-theme',t);else root.removeAttribute('data-theme');
    document.getElementById('themesw').setAttribute('aria-checked',String(effTheme()==='dark'));
  }
  document.getElementById('themesw').addEventListener('click',function(){
    var nx=effTheme()==='dark'?'light':'dark',sys=(mq&&mq.matches)?'dark':'light';
    store.theme=(nx===sys)?'auto':nx;save();applyTheme();
    say(store.theme==='auto'?'Die Seite folgt wieder deinem Gerät.':(nx==='dark'?'Dunkelmodus.':'Heller Modus.'));
  });
  var mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
  if(mq&&mq.addEventListener)mq.addEventListener('change',applyTheme);
  applyTheme();
  var SAFE_TYPES={tisch:1,doppel:1,pult:1};
  function num(v,d,a,b){v=+v;if(!isFinite(v))return d;return (a!=null&&b!=null)?clamp(v,a,b):v;}
  function str(v,max){return typeof v==='string'?v.slice(0,max):'';}
  function cleanTable(t){
    if(!t||typeof t!=='object'||!SAFE_TYPES[t.type])return null;
    var o={id:str(t.id,40)||uid(),type:t.type,cx:num(t.cx,0.5),cy:num(t.cy,0.5),rot:num(t.rot,0),name:str(t.name,200),name2:str(t.name2,200)};
    if(t.leer)o.leer=true;
    return o;
  }
  function cleanEntry(e){
    if(!e||typeof e!=='object'||!Array.isArray(e.items))return null;
    return {ts:num(e.ts,Date.now()),label:str(e.label,80),rw:num(e.rw,600),rh:num(e.rh,360),z:num(e.z,1),items:e.items.map(cleanTable).filter(Boolean)};
  }
  function cleanClass(c){
    if(!c||typeof c!=='object'||!Array.isArray(c.tables))return null;
    return {id:str(c.id,40)||uid(),name:str(c.name,120),names:str(c.names,20000),size:Math.round(num(c.size,0,0,3)),zoom:Math.round(num(c.zoom,100,40,130)),
      tables:c.tables.map(cleanTable).filter(Boolean),
      history:(Array.isArray(c.history)?c.history:[]).slice(0,40).map(cleanEntry).filter(Boolean)};
  }
  function sst(m){document.getElementById('sstatus').textContent=m;}
  function syncBackup(){
    document.getElementById('slast').textContent=store.lastBackup?('Letzte Sicherung: '+new Date(store.lastBackup).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})+' Uhr'):'Noch keine Sicherung gemacht.';
  }
  function backupSave(){
    var txt=JSON.stringify({app:'neuland',format:1,exported:new Date().toISOString(),data:{classes:store.classes,current:store.current}},null,1);
    var d=new Date(),p2=function(n){return (n<10?'0':'')+n;};
    var name='neuland-sicherung-'+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'.json';
    function done(){store.lastBackup=Date.now();save();syncBackup();sst('Sicherung erstellt: '+name+'. Bewahr die Datei gut auf.');}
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
    var j;try{j=JSON.parse(txt);}catch(e){sst('Diese Datei lässt sich nicht lesen. Es wurde nichts verändert.');return;}
    var d=(j&&j.data&&Array.isArray(j.data.classes))?j.data:((j&&Array.isArray(j.classes))?j:null);
    if(!d){sst('Das ist keine Neuland-Sicherung. Es wurde nichts verändert.');return;}
    var have={},same={};
    store.classes.forEach(function(c){have[c.id]=1;same[c.id]=JSON.stringify(cleanClass(c));});
    var added=[],dup=0,bad=0;
    d.classes.forEach(function(raw){
      var c=cleanClass(raw);if(!c){bad++;return;}
      if(have[c.id]){
        if(same[c.id]===JSON.stringify(c)){dup++;return;}
        c.id=uid();c.name=(c.name||'Klasse')+' (Sicherung)';
      }
      have[c.id]=1;added.push(c);
    });
    if(!added.length){sst(dup?'Alles aus dieser Sicherung war schon da. Es wurde nichts verändert.':'Die Sicherung enthält keine Klassen, die sich übernehmen lassen.');return;}
    added.forEach(function(c){store.classes.push(c);});
    store.current=added[0].id;
    var ok=save();fillSelect();loadClass();
    sst(ok?(added.length+(added.length===1?' Klasse':' Klassen')+' hinzugefügt'+(dup?', '+dup+' waren schon da':'')+(bad?', '+bad+' ließen sich nicht lesen':'')+'. Deine bisherigen Daten blieben unverändert.'):'Die Klassen sind geladen, konnten aber nicht dauerhaft gespeichert werden. Der Speicher im Browser ist voll.');
  }
  document.getElementById('ssave').addEventListener('click',backupSave);
  document.getElementById('sload').addEventListener('click',function(){document.getElementById('sfile').click();});
  document.getElementById('sfile').addEventListener('change',function(){
    var inp=this,f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>20*1024*1024){sst('Diese Datei ist zu groß für eine Sicherung.');inp.value='';return;}
    var r=new FileReader();
    r.onload=function(){backupLoad(String(r.result));inp.value='';};
    r.onerror=function(){sst('Die Datei konnte nicht gelesen werden.');inp.value='';};
    r.readAsText(f);
  });
  syncBackup();
  if(location.hash==='#fb'){var fbd=document.getElementById('fb');if(fbd){fbd.open=true;setTimeout(function(){fbd.scrollIntoView({block:'start'});},0);}}
  document.getElementById('fbsend').addEventListener('click',function(){
    var btn=this,st=document.getElementById('fbstatus');
    var txt=document.getElementById('fbtext').value.trim();
    var who=document.getElementById('fbwho').value.trim();
    if(!txt){st.textContent='Schreib bitte erst eine Nachricht.';return;}
    if(!FEEDBACK_KEY){st.textContent='Das Feedback-Formular ist noch nicht verbunden.';return;}
    var log=[],now=Date.now();
    try{log=JSON.parse(localStorage.getItem('sitzplan-fb')||'[]').filter(function(x){return now-x<86400000;});}catch(e){}
    if(log.length>=3){st.textContent='Du hast heute schon dreimal Feedback gesendet. Versuch es morgen wieder.';return;}
    var isMail=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(who);
    btn.disabled=true;st.textContent='Wird gesendet…';
    fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({access_key:FEEDBACK_KEY,subject:'Feedback Sitzplan-Auslosung',from_name:'Sitzplan-Auslosung',name:isMail?'anonym':(who||'anonym'),email:isMail?who:undefined,message:txt,botcheck:document.getElementById('fbbot').checked})
    }).then(function(r){return r.json();}).then(function(d){
      if(d&&d.success){log.push(now);try{localStorage.setItem('sitzplan-fb',JSON.stringify(log));}catch(e){}document.getElementById('fbtext').value='';st.textContent='Danke für dein Feedback!';}
      else st.textContent='Das hat nicht geklappt. Vielleicht ist das Limit für diesen Monat erreicht. Versuch es später nochmal.';
    }).catch(function(){
      st.textContent='Das hat nicht geklappt. Prüf deine Verbindung und versuch es nochmal.';
    }).then(function(){btn.disabled=false;});
  });
  document.getElementById('fill').addEventListener('click',function(){
    var n=names().length,need=n-freeSeats();
    if(!n){say('Trag zuerst Namen ein.');return;}
    if(need<=0){say('Es gibt schon genug Tische.');return;}
    var added=0;
    while(added<need){
      var t={id:uid(),type:'tisch',cx:0.5,cy:0.5,rot:0,name:''},s=freeSpot(t);
      if(!s)break;
      t.cx=s.cx;t.cy=s.cy;state.tables.push(t);added++;
    }
    save();render();
    say(added<need?('Nur '+added+' Tische passten. Wähl ein größeres Feld.'):(added+' Tische angelegt.'));
  });
  document.getElementById('sizes').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    state.size=+b.dataset.s;save();applySize();
    var w=document.querySelector('.raumwrap');
    say('Feldgröße geändert.'+(w.scrollWidth>w.clientWidth+2?' Wisch seitlich, um alles zu sehen.':''));
  });
  applySize();
  namesEl.addEventListener('input',function(){state.names=namesEl.value;save();updateCount();});
  window.addEventListener('resize',function(){
    state.tables.forEach(function(t){var el=elFor(t.id);if(el)place(el,t);});
  });
  render();
})();
