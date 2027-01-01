(function(){
  var $=function(i){return document.getElementById(i);};
  var HK='neuland-gruppen-v1',RED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S={ord:false,anim:'',mode:'size',num:4,rest:'even',theme:0,tempo:1,sp:true,neu:true,rules:[],hist:{},cls:'',text:''};
  try{var o=JSON.parse(localStorage.getItem(HK));if(o&&typeof o==='object')for(var k in S)if(k in o)S[k]=o[k];}catch(e){}
  S.theme=(S.theme===2)?2:0;
  if(['even','last','min'].indexOf(S.rest)<0)S.rest='even';
  S.num=Math.max(2,Math.min(12,Math.round(+S.num)||4));
  if(!Array.isArray(S.rules))S.rules=[];
  Object.keys(S.hist).forEach(function(k){
    var l=Array.isArray(S.hist[k])?S.hist[k]:[];
    if(l.length&&Array.isArray(l[0]))l=l.slice().reverse().map(function(g){return {ts:0,t:0,g:g};});
    S.hist[k]=l.filter(function(e){return e&&Array.isArray(e.g);}).slice(0,40);
  });
  S.rules=S.rules.filter(function(r){return r&&typeof r.a==='string'&&typeof r.b==='string'&&(r.t==='nie'||r.t==='immer');});
  if(!S.hist||typeof S.hist!=='object')S.hist={};
  var COL=[['Rot','#d32f2f'],['Blau','#1976d2'],['Grün','#2e7d32'],['Gelb','#b88700'],['Orange','#e65100'],['Lila','#7b1fa2'],['Pink','#c2185b'],['Türkis','#00838f'],['Braun','#6d4c41'],['Grau','#616161'],['Limette','#689f38'],['Indigo','#3949ab']];
  var absent={},run=null,forced=window.__forceAnim;
  function save(){try{localStorage.setItem(HK,JSON.stringify(S));}catch(e){}}
  function say(m){$('status').textContent=m;}
  function rnd(a,b){return a+Math.random()*(b-a);}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
  function classes(){try{var s=JSON.parse(localStorage.getItem('sitzplan-v2'));return (s&&Array.isArray(s.classes))?s.classes:[];}catch(e){return [];}}
  function parse(t){var seen={},out=[];String(t).split('\n').forEach(function(l){l.split(/\s*(?:\+|&|,|;|\/)\s*|\s+und\s+/).forEach(function(x){x=x.trim();if(x&&!seen[x]){seen[x]=1;out.push(x);}});});return out;}
  function people(){return parse($('gn').value).filter(function(n){return !absent[n];});}
  function gname(i,th){th=th==null?S.theme:th;return (th===0&&i<12)?COL[i][0]:'Gruppe '+(i+1);}

  // ---- Auswahl, Regeln ----
  function chips(){
    var box=$('chips'),all=parse($('gn').value);box.innerHTML='';
    all.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',String(!absent[n]));b.onclick=function(){absent[n]=!absent[n];chips();};box.appendChild(b);});
    $('gc').textContent=people().length+' von '+all.length+' da';
    ['ra','rb'].forEach(function(id,k){var s=$(id),v=s.value;s.innerHTML='';people().forEach(function(n){var o=document.createElement('option');o.textContent=n;o.value=n;s.appendChild(o);});if(v&&people().indexOf(v)>=0)s.value=v;else if(k===1&&people().length>1)s.selectedIndex=1;});
    rules();
  }
  function rules(){
    var box=$('rlist');box.innerHTML='';
    S.rules.forEach(function(r,i){var b=document.createElement('button');b.type='button';b.className='chip rg';b.textContent=r.a+' und '+r.b+(r.t==='nie'?' nie zusammen':' immer zusammen')+'  ✕';b.setAttribute('aria-label','Regel entfernen');b.onclick=function(){S.rules.splice(i,1);save();rules();};box.appendChild(b);});
  }
  function addRule(t){
    var a=$('ra').value,b=$('rb').value;
    if(!a||!b||a===b){say('Wähl zwei verschiedene Personen aus.');return;}
    if(S.rules.some(function(r){return (r.a===a&&r.b===b)||(r.a===b&&r.b===a);})){say('Für dieses Paar gibt es schon eine Regel.');return;}
    S.rules.push({t:t,a:a,b:b});save();rules();say('Regel hinzugefügt.');
  }

  // ---- Aufteilen ----
  function plan(n){
    var g,s=[],i;
    if(S.mode==='size'&&S.rest==='min')g=Math.max(1,Math.floor(n/S.num));
    else if(S.mode==='count')g=Math.min(S.num,n);else g=Math.ceil(n/S.num);
    if(S.mode==='size'&&S.rest==='last'){var f=Math.floor(n/S.num);for(i=0;i<f;i++)s.push(S.num);if(n%S.num)s.push(n%S.num);return s;}
    for(i=0;i<g;i++)s.push(Math.floor(n/g)+(i<n%g?1:0));
    return s;
  }
  function solve(P,sizes,rl){
    var par={};P.forEach(function(p){par[p]=p;});
    function f(x){while(par[x]!==x){par[x]=par[par[x]];x=par[x];}return x;}
    rl.forEach(function(r){if(r.t==='immer')par[f(r.a)]=f(r.b);});
    var bl={};P.forEach(function(p){var k=f(p);(bl[k]=bl[k]||[]).push(p);});
    var blocks=shuffle(Object.keys(bl).map(function(k){return bl[k];})).sort(function(a,b){return b.length-a.length;});
    var nie=rl.filter(function(r){return r.t==='nie';}),G=sizes.map(function(){return [];});
    for(var i=0;i<blocks.length;i++){
      var bk=blocks[i],c=[];
      G.forEach(function(g,gi){
        if(g.length+bk.length>sizes[gi])return;
        var bad=nie.some(function(r){return (bk.indexOf(r.a)>=0&&g.indexOf(r.b)>=0)||(bk.indexOf(r.b)>=0&&g.indexOf(r.a)>=0);});
        if(!bad)c.push(gi);
      });
      if(!c.length)return null;
      var t=c[Math.floor(Math.random()*c.length)];G[t]=G[t].concat(bk);
    }
    return G.map(shuffle);
  }
  function pk(a,b){return [a,b].sort().join('|');}
  function pairMap(H){var m={};H.forEach(function(d){d.forEach(function(g){for(var i=0;i<g.length;i++)for(var j=i+1;j<g.length;j++){var k=pk(g[i],g[j]);m[k]=(m[k]||0)+1;}});});return m;}
  function score(G,m){var s=0;G.forEach(function(g){for(var i=0;i<g.length;i++)for(var j=i+1;j<g.length;j++)s+=m[pk(g[i],g[j])]||0;});return s;}

  // ---- Anzeige und Animationen ----
  function build(G,th,ord){
    var grid=$('ggrid'),slots=[];grid.innerHTML='';grid.classList.toggle('mitnr',!!ord);
    G.forEach(function(g,gi){
      var c=document.createElement('section'),h=document.createElement('h2'),ul=document.createElement('ul'),row=[];
      c.className='gk';c.style.setProperty('--gc',COL[gi%12][1]);h.textContent=gname(gi,th);
      g.forEach(function(){var li=document.createElement('li');li.className='slot';ul.appendChild(li);row.push(li);});
      c.appendChild(h);c.appendChild(ul);grid.appendChild(c);slots.push(row);
    });
    return slots;
  }
  function fill(li,n){li.textContent=n;li.classList.remove('spin');li.classList.add('ok','pop');}
  function mark(li,n){li.textContent='★ '+n;li.classList.add('ok','sp','pop');}
  function later(r,ms,fn){r.timers.push(setTimeout(function(){if(!r.done)fn();},ms));}
  function endRun(r){r.done=true;keep(r.G,S.theme,S.ord,r.sp?r.G.map(function(g,i){return g[r.sp[i]];}):null);$('gskip').hidden=true;say('Ausgelost: '+r.G.length+(r.G.length===1?' Gruppe.':' Gruppen.')+(r.sp?' Die Sprecher sind mit ★ markiert.':''));}
  function finishRun(complete){
    var r=run;if(!r||r.done)return;
    r.done=true;r.timers.forEach(function(t){clearTimeout(t);clearInterval(t);});
    r.anims.forEach(function(a){try{a.cancel();}catch(e){}});r.clones.forEach(function(c){c.remove();});
    $('gskip').hidden=true;$('gbuehne').classList.remove('plinko');
    if(complete){r.items.forEach(function(it){fill(it.li,it.n);});r.slots.forEach(function(s){s.forEach(function(l){l.classList.remove('hl');});});
      if(r.sp)r.G.forEach(function(g,gi){mark(r.slots[gi][r.sp[gi]],g[r.sp[gi]]);});say('Ausgelost.');keep(r.G,S.theme,S.ord,r.sp?r.G.map(function(g,i){return g[r.sp[i]];}):null);}
  }
  function speakers(r,tempo){
    if(r.done)return;
    if(!r.sp){endRun(r);return;}
    var mx=0;
    r.G.forEach(function(g,gi){
      var sl=r.slots[gi],w=r.sp[gi],dur=tempo?900+gi*220:0;
      if(!dur){mark(sl[w],g[w]);return;}
      mx=Math.max(mx,dur);var k=0;
      var iv=setInterval(function(){sl.forEach(function(l){l.classList.remove('hl');});sl[k%sl.length].classList.add('hl');k++;},90);r.timers.push(iv);
      later(r,dur,function(){clearInterval(iv);sl.forEach(function(l){l.classList.remove('hl');});mark(sl[w],g[w]);});
    });
    later(r,mx+100,function(){endRun(r);});
  }
  function clone(r,it,cls){
    var sr=it.li.getBoundingClientRect(),br=$('gbuehne').getBoundingClientRect(),c=document.createElement('div');
    c.className='fly '+cls;c.textContent=it.n;c.style.width=sr.width+'px';c.style.height=sr.height+'px';
    $('gbuehne').appendChild(c);r.clones.push(c);
    return {c:c,x:sr.left-br.left,y:sr.top-br.top,w:sr.width,h:sr.height};
  }
  function go(r,c,fr){
    var T=fr[fr.length-1].t;
    var kf=fr.map(function(f,i){return {offset:Math.min(1,f.t/T),transform:'translate('+f.x+'px,'+f.y+'px) rotate('+(f.r||0)+'deg) scale('+(f.s==null?1:f.s)+')',opacity:f.o==null?1:f.o,easing:(fr[i+1]&&fr[i+1].e)||'ease-in-out'};});
    r.anims.push(c.animate(kf,{duration:T,fill:'forwards'}));return T;
  }
  function land(r,it,k,T){later(r,T,function(){fill(it.li,it.n);k.c.remove();});}
  function stage(){var b=$('gbuehne').getBoundingClientRect();return {W:b.width,H:b.height};}
  function aKarten(r,order,tempo){
    var n=order.length,st=stage(),cx=st.W/2,cy=Math.min(st.H/2,200),mx=0;
    order.forEach(function(it,i){
      var k=clone(r,it,''),px=cx-k.w/2,py=cy-k.h/2,fr=[],j,rr=rnd(-4,4);
      for(j=0;j<5;j++)fr.push({t:j*300,x:px+rnd(-80,80),y:py+rnd(-50,50),r:rnd(-35,35)});
      fr.push({t:1500,x:px,y:py,r:rr});
      var t0=1500+(tempo===1?i*50:i*Math.max(300,Math.min(600,9000/n)));
      if(t0>1500)fr.push({t:t0,x:px,y:py,r:rr});
      fr.push({t:t0+650,x:k.x,y:k.y,r:0,e:'cubic-bezier(.2,.8,.2,1)'});
      var T=go(r,k.c,fr);mx=Math.max(mx,T);land(r,it,k,T);
    });
    return mx;
  }
  function aLotto(r,order,tempo){
    var n=order.length,st=stage(),mx=0,hmax=Math.min(st.H,380);
    order.forEach(function(it,i){
      var k=clone(r,it,'kugel'),x=rnd(0,st.W-k.w),y=rnd(0,hmax-k.h),t=0,fr=[{t:0,x:x,y:y,r:0}];
      var t0=1300+(tempo===1?rnd(0,700):i*Math.max(250,Math.min(700,9000/n)));
      while(t+350<t0){t+=350;x=rnd(0,st.W-k.w);y=rnd(0,hmax-k.h);fr.push({t:t,x:x,y:y,r:rnd(-180,180),e:'cubic-bezier(.3,.6,.5,1)'});}
      fr.push({t:t0,x:x,y:y,r:0});
      fr.push({t:t0+550,x:k.x,y:k.y,r:0,e:'cubic-bezier(.45,0,.9,.55)'});
      fr.push({t:t0+700,x:k.x,y:k.y-16,r:0,e:'ease-out'});
      fr.push({t:t0+850,x:k.x,y:k.y,r:0,e:'ease-in'});
      var T=go(r,k.c,fr);mx=Math.max(mx,T);land(r,it,k,T);
    });
    return mx;
  }
  function aHut(r,order,tempo){
    var n=order.length,st=stage(),cx=st.W/2,cy=Math.min(st.H/2,170),mx=0;
    var step=tempo===1?160:Math.max(300,Math.min(900,10000/n)),hold=tempo===1?260:Math.max(120,step-420);
    order.forEach(function(it,i){
      var k=clone(r,it,'hut'),d=i*step,px=cx-k.w/2,py=cy-k.h/2,fr=[{t:0,x:px,y:py,s:0,o:0}];
      if(d>0)fr.push({t:d,x:px,y:py,s:0,o:0});
      fr.push({t:d+350,x:px,y:py,r:rnd(-6,6),s:2.2,o:1,e:'cubic-bezier(.3,1.6,.5,1)'});
      fr.push({t:d+350+hold,x:px,y:py,s:2.2,o:1});
      fr.push({t:d+350+hold+600,x:k.x,y:k.y,s:1,o:1,e:'cubic-bezier(.5,0,.2,1)'});
      var T=go(r,k.c,fr);mx=Math.max(mx,T);land(r,it,k,T);
    });
    return mx;
  }
  function aWalze(r,order,tempo){
    var n=order.length,all=r.items.map(function(i){return i.n;}),mx=0,step=Math.max(150,Math.min(700,8000/n));
    order.forEach(function(it,i){
      var st=tempo===1?rnd(0,300):i*step,dur=tempo===1?1400+rnd(0,1600):1100;
      later(r,st,function(){
        it.li.classList.add('spin');
        var iv=setInterval(function(){it.li.textContent=all[Math.floor(Math.random()*all.length)];},70);r.timers.push(iv);
        later(r,dur,function(){clearInterval(iv);fill(it.li,it.n);});
      });
      mx=Math.max(mx,st+dur);
    });
    return mx;
  }
  function aPlinko(r,order,tempo){
    var n=order.length,st=stage(),mx=0,g=$('gbuehne');g.classList.add('plinko');
    order.forEach(function(it,i){
      var k=clone(r,it,'kugel'),x=rnd(0,st.W-k.w),y=-k.h-4,t0=tempo===1?rnd(0,900):i*Math.max(250,Math.min(650,9000/n)),t,j,fr=[{t:0,x:x,y:y,o:0}];
      if(t0>0)fr.push({t:t0,x:x,y:y,o:0});
      t=t0+20;fr.push({t:t,x:x,y:y,o:1});
      for(j=0;j<6;j++){t+=230;x=Math.max(0,Math.min(st.W-k.w,x+(Math.random()<.5?-1:1)*rnd(25,55)));y+=rnd(38,58);fr.push({t:t,x:x,y:y,r:rnd(-30,30),e:'cubic-bezier(.3,.7,.5,1)'});}
      fr.push({t:t+560,x:k.x,y:k.y,r:0,e:'cubic-bezier(.45,0,.9,.55)'});
      var T=go(r,k.c,fr);mx=Math.max(mx,T);land(r,it,k,T);
    });
    later(r,mx+30,function(){g.classList.remove('plinko');});
    return mx;
  }
  function aDomino(r,order,tempo){
    var items=r.items.slice().sort(function(a,b){var A=a.li.getBoundingClientRect(),B=b.li.getBoundingClientRect();return (A.top-B.top)||(A.left-B.left);});
    var step=tempo===1?70:Math.max(120,Math.min(450,8000/items.length)),mx=0;
    items.forEach(function(it){it.li.classList.add('verdeckt');it.li.textContent='';});
    items.forEach(function(it,i){var d=400+i*step;later(r,d,function(){it.li.classList.remove('verdeckt');fill(it.li,it.n);it.li.classList.add('flip');});mx=Math.max(mx,d+500);});
    return mx;
  }
  function aKanonen(r,order,tempo){
    var n=order.length,mx=0,per={},br=$('gbuehne').getBoundingClientRect();
    order.forEach(function(it,i){
      var k=clone(r,it,''),hd=it.li.closest('.gk').querySelector('h2'),h=hd.getBoundingClientRect();
      var sx=h.left-br.left+h.width/2-k.w/2,sy=h.top-br.top+h.height/2-k.h/2,c=per[it.gi]=(per[it.gi]||0)+1;
      var t0=tempo===1?(c-1)*160+rnd(0,120):i*Math.max(260,Math.min(650,9000/n));
      var fr=[{t:0,x:sx,y:sy,s:.2,o:0}];
      if(t0>0)fr.push({t:t0,x:sx,y:sy,s:.2,o:0});
      fr.push({t:t0+40,x:sx,y:sy,s:.6,o:1});
      fr.push({t:t0+500,x:sx+(k.x-sx)*.5,y:sy-150,s:1.1,r:rnd(-25,25),e:'cubic-bezier(.2,.8,.4,1)'});
      fr.push({t:t0+1050,x:k.x,y:k.y,s:1,r:0,e:'cubic-bezier(.5,0,.9,.6)'});
      later(r,t0,function(){hd.classList.remove('boom');void hd.offsetWidth;hd.classList.add('boom');});
      var T=go(r,k.c,fr);mx=Math.max(mx,T);land(r,it,k,T);
    });
    return mx;
  }
  function aTeleport(r,order,tempo){
    var n=order.length,st=stage(),mx=0;
    order.forEach(function(it,i){
      var k=clone(r,it,''),x=rnd(0,st.W-k.w),y=rnd(0,Math.min(st.H,320)-k.h),t0=900+(tempo===1?rnd(0,700):i*Math.max(220,Math.min(520,8000/n)));
      var T=go(r,k.c,[{t:0,x:x,y:y,s:.2,o:0},{t:250,x:x,y:y,s:1,o:1,e:'cubic-bezier(.3,1.5,.5,1)'},{t:t0,x:x,y:y,s:1,o:1},{t:t0+350,x:x,y:y,s:1.8,o:0,r:rnd(-20,20),e:'ease-in'}]);
      later(r,T,function(){k.c.remove();fill(it.li,it.n);it.li.classList.add('blitz');});
      mx=Math.max(mx,T+500);
    });
    return mx;
  }
  var ANIM=[['Karten mischen',aKarten],['Lotto',aLotto],['Sortierhut',aHut],['Walzen',aWalze],['Plinko',aPlinko],['Domino-Welle',aDomino],['Kanonen',aKanonen],['Teleport',aTeleport]];
  function show(G){
    var slots=build(G,null,S.ord),sp=S.sp?G.map(function(g){return Math.floor(Math.random()*g.length);}):null,items=[];
    G.forEach(function(g,gi){g.forEach(function(n,si){items.push({n:n,gi:gi,si:si,li:slots[gi][si]});});});
    var r=run={timers:[],anims:[],clones:[],items:items,G:G,sp:sp,slots:slots,done:false},tempo=RED?0:S.tempo;
    if(!tempo){items.forEach(function(it){fill(it.li,it.n);});speakers(r,0);return;}
    var si=ANIM.map(function(a){return a[0];}).indexOf(S.anim),idx=forced!=null?forced:(si>=0?si:Math.floor(Math.random()*ANIM.length));
    say('Animation: '+ANIM[idx][0]);$('gskip').hidden=false;
    $('gbuehne').scrollIntoView({block:'start',behavior:'smooth'});
    var ms=ANIM[idx][1](r,shuffle(items.slice()),tempo);
    later(r,ms+150,function(){speakers(r,tempo);});
  }

  // ---- Auslosen ----
  $('gdraw').onclick=function(){
    finishRun(false);$('gsave').hidden=true;
    var P=people();
    if(P.length<2){say('Wähl mindestens 2 Personen aus.');return;}
    var sizes=plan(P.length),rl=S.rules.filter(function(r){return P.indexOf(r.a)>=0&&P.indexOf(r.b)>=0;});
    var key=S.cls||'eigen',H=S.neu?(S.hist[key]||[]).slice(0,6).map(function(e){return e.g;}):[],pm=pairMap(H),best=null,bs=1e9;
    for(var t=0;t<500;t++){
      var G=solve(P,sizes,rl);if(!G)continue;
      var sc=S.neu?score(G,pm):0;
      if(sc<bs){bs=sc;best=G;}
      if(!S.neu||sc===0||t>200&&best)break;
    }
    if(!best){say('Mit diesen Regeln klappt es nicht. Nimm eine Regel raus oder mach die Gruppen größer.');return;}
    S.hist[key]=[{ts:Date.now(),t:S.theme,o:S.ord?1:0,g:best.map(function(g){return g.slice();})}].concat(S.hist[key]||[]).slice(0,40);save();vlist();
    show(best);
    if(run&&run.sp){S.hist[key][0].s=run.G.map(function(g,gi){return g[run.sp[gi]];});save();vlist();}
  };
  $('gskip').onclick=function(){finishRun(true);};

  // ---- Bedienung ----
  function seg(id,attr,val){Array.prototype.forEach.call($(id).querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(String(b.dataset[attr])===String(val)));});}
  var RH={even:'Alle Gruppen sind möglichst gleich groß, manche etwas kleiner als eingestellt.',last:'Volle Gruppen und eine kleinere Restgruppe.',min:'Jede Gruppe hat mindestens so viele Personen wie eingestellt, einige eine mehr.'};
  function num(){$('grhint').textContent=S.mode==='size'?RH[S.rest]||'':'';$('gnum').textContent=S.num+(S.mode==='size'?' pro Gruppe':' Gruppen');$('grest').hidden=S.mode!=='size';}
  function sync(){seg('gm','m',S.mode);seg('gt','t',S.theme);seg('gp','p',S.tempo);$('gsp').checked=!!S.sp;$('gord').checked=!!S.ord;$('gnew').checked=!!S.neu;$('grest').value=S.rest;num();}
  $('gm').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.mode=b.dataset.m;save();sync();};
  $('gt').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.theme=+b.dataset.t;save();sync();};
  $('ganim').onchange=function(){S.anim=this.value;save();};
  $('gp').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.tempo=+b.dataset.p;save();sync();};
  $('gminus').onclick=function(){S.num=Math.max(2,S.num-1);save();num();};
  $('gplus').onclick=function(){S.num=Math.min(12,S.num+1);save();num();};
  $('grest').onchange=function(){S.rest=this.value;save();num();};
  $('gsp').onchange=function(){S.sp=this.checked;save();};
  $('gord').onchange=function(){S.ord=this.checked;save();};
  $('gnew').onchange=function(){S.neu=this.checked;save();};
  $('rnie').onclick=function(){addRule('nie');};
  $('rimmer').onclick=function(){addRule('immer');};
  function fillCls(){
    var sel=$('gk'),cs=classes();sel.innerHTML='';
    cs.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.name||'Ohne Namen';sel.appendChild(o);});
    var o=document.createElement('option');o.value='';o.textContent='Eigene Liste';sel.appendChild(o);
    sel.value=(S.cls&&cs.some(function(c){return c.id===S.cls;}))?S.cls:(cs.length?cs[0].id:'');S.cls=sel.value;
  }
  var neuKlasse=NeulandKlasse($('gn'),$('gundo'),function(){return S.cls;},function(){loadList();});
  function loadList(){var c=classes().filter(function(x){return x.id===S.cls;})[0];$('gn').value=c?(c.names||''):S.text;absent={};chips();}
  $('gk').onchange=function(){finishRun(false);S.cls=this.value;save();neuKlasse();loadList();vlist();};
  $('gn').addEventListener('input',function(){if(!S.cls){S.text=this.value;save();}chips();});

  // ---- Speichern als PDF oder Bild ----
  var last=null;
  function keep(G,th,ord,s,ts){
    var c=classes().filter(function(x){return x.id===S.cls;})[0];
    last={G:G.map(function(g){return g.slice();}),th:th,ord:ord,s:s,ts:ts===undefined?Date.now():ts,name:c?(c.name||''):''};
    $('gsave').hidden=false;
  }
  function draw(){
    var W=1240,M=60,GAP=30,n=last.G.length,cols=Math.min(3,Math.max(2,n)),cw=(W-2*M-(cols-1)*GAP)/cols,HH=72,LH=54,y=180,pos=[],i;
    for(i=0;i<n;i+=cols){
      var row=last.G.slice(i,i+cols),h=HH+24+LH*Math.max.apply(null,row.map(function(g){return g.length;}));
      row.forEach(function(g,k){pos.push({x:M+k*(cw+GAP),y:y,h:h});});
      y+=h+GAP;
    }
    var cv=document.createElement('canvas');cv.width=W;cv.height=y-GAP+M;
    var x=cv.getContext('2d');
    function text(t,px,py,max,size,col,bold){
      x.fillStyle=col;
      do{x.font=(bold?'700 ':'400 ')+size+'px -apple-system,Segoe UI,Arial,sans-serif';size-=2;}while(size>14&&x.measureText(t).width>max);
      x.fillText(t,px,py,max);
    }
    x.fillStyle='#fff';x.fillRect(0,0,W,cv.height);x.textBaseline='middle';
    text(last.name?'Gruppen: '+last.name:'Gruppen',M,82,W-2*M,54,'#111',true);
    var sub=[];
    if(last.ts)sub.push(new Date(last.ts).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}));
    if(last.s)sub.push('★ = Sprecher');
    text(sub.join('   '),M,136,W-2*M,28,'#666');
    last.G.forEach(function(g,gi){
      var p=pos[gi],col=(last.th===0&&gi<12)?COL[gi][1]:'#444';
      x.fillStyle=col;x.fillRect(p.x,p.y,cw,HH);
      x.strokeStyle=col;x.lineWidth=4;x.strokeRect(p.x+2,p.y+2,cw-4,p.h-4);
      text((last.ord?(gi+1)+'. ':'')+gname(gi,last.th),p.x+20,p.y+HH/2,cw-40,34,'#fff',true);
      g.forEach(function(name,k){
        var star=last.s&&last.s[gi]===name;
        text((last.ord?(k+1)+'  ':'')+(star?'★ ':'')+name,p.x+20,p.y+HH+39+k*LH,cw-40,32,'#111',star);
      });
    });
    return cv;
  }
  function fileName(end){
    var d=new Date(last.ts||Date.now()),z=function(v){return (v<10?'0':'')+v;};
    return 'gruppen'+(last.name?'-'+last.name.replace(/[^\wäöüÄÖÜß-]+/g,'-'):'')+'-'+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+end;
  }
  function download(blob,name){
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},60000);
  }
  function give(blob,name,type){
    var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    if(touch&&navigator.canShare&&window.File){
      var f=new File([blob],name,{type:type});
      if(navigator.canShare({files:[f]})){
        navigator.share({files:[f]}).catch(function(e){if(e.name!=='AbortError')download(blob,name);});
        return;
      }
    }
    download(blob,name);
  }
  $('gbild').onclick=function(){
    if(!last)return;
    var s=atob(draw().toDataURL('image/png').split(',')[1]),a=new Uint8Array(s.length),i;
    for(i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
    give(new Blob([a],{type:'image/png'}),fileName('.png'),'image/png');
  };
  $('gpdf').onclick=function(){
    if(!last)return;
    if(!window.jspdf){say('PDF konnte nicht geladen werden. Lade die Seite neu.');return;}
    var cv=draw(),doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    var f=Math.min(210/cv.width,297/cv.height);
    doc.addImage(cv.toDataURL('image/png'),'PNG',(210-cv.width*f)/2,0,cv.width*f,cv.height*f,undefined,'FAST');
    give(doc.output('blob'),fileName('.pdf'),'application/pdf');
  };

  // ---- Verlauf ----
  function vlist(){
    var box=$('gvlist'),h=S.hist[S.cls||'eigen']||[];box.innerHTML='';
    if(!h.length){box.textContent='Noch keine Auslosung. Der Verlauf füllt sich, sobald du auslost.';return;}
    h.forEach(function(e){
      var d=document.createElement('div'),t=document.createElement('div'),p=document.createElement('p'),r=document.createElement('div');
      d.className='ve';t.className='vt';p.className='vp';r.className='row';
      t.textContent=e.ts?new Date(e.ts).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Frühere Auslosung';
      p.textContent=e.g.map(function(g,i){return (e.o?(i+1)+'. ':'')+gname(i,e.t)+': '+g.map(function(n,k){return (e.o?(k+1)+' ':'')+(e.s&&e.s[i]===n?'★ ':'')+n;}).join(', ');}).join(' · ');
      var b1=document.createElement('button'),b2=document.createElement('button');
      b1.textContent='Auf dem Feld zeigen';b2.textContent='Löschen';
      b1.onclick=function(){finishRun(false);var sl=build(e.g,e.t,e.o);e.g.forEach(function(g,gi){g.forEach(function(n,si){fill(sl[gi][si],n);});});if(e.s)e.g.forEach(function(g,gi){var k=g.indexOf(e.s[gi]);if(k>=0)mark(sl[gi][k],g[k]);});keep(e.g,e.t,e.o,e.s||null,e.ts||0);say('Verlauf angezeigt.');$('gbuehne').scrollIntoView({block:'start'});};
      b2.onclick=function(){var l=S.hist[S.cls||'eigen'];l.splice(l.indexOf(e),1);save();vlist();};
      r.appendChild(b1);r.appendChild(b2);d.appendChild(t);d.appendChild(p);d.appendChild(r);box.appendChild(d);
    });
  }
  $('gvbtn').onclick=function(){var v=$('gverlauf');v.hidden=!v.hidden;if(!v.hidden){vlist();v.scrollIntoView({block:'nearest'});}};
  var varm=null;
  $('gvclear').onclick=function(){
    var b=this;
    if(!varm){b.textContent='Wirklich leeren?';varm=setTimeout(function(){varm=null;b.textContent='Verlauf leeren';},3000);return;}
    clearTimeout(varm);varm=null;b.textContent='Verlauf leeren';S.hist[S.cls||'eigen']=[];save();vlist();
  };
  // ---- Kurzanleitung ----
  NeulandTour.init([
    {sel:['h1'],t:'Willkommen bei Gruppen bilden',x:'Hier teilst du Personen zufällig in Gruppen ein. Diese kurze Tour zeigt dir, wo was ist. Mit „Weiter“ und „Zurück“ gehst du durch, mit ✕ beendest du sie.'},
    {sel:['#tourbtn','#e-knopf'],t:'Hilfe und Einstellungen',x:'Das i startet diese Tour. Im Zahnrad stellst du Dunkelmodus, Textgröße und mehr ein.'},
    {sel:['#gk','#gn'],t:'Klasse und Namen',x:'Wähl eine Klasse aus dem Sitzplan. Ihre Namen erscheinen darunter. Änderst du die Liste hier, wird die Klasse auch im Sitzplan geändert. Mit „Eigene Liste“ tippst du Namen selbst ein.'},
    {sel:['#chips','#gc'],t:'Wer ist da?',x:'Tipp einen Namen an, wenn jemand fehlt. Er wird dann nicht eingeteilt. Noch einmal antippen holt ihn zurück.'},
    {sel:['#gm','.stepper','#grest'],t:'Aufteilen',x:'Wähl, ob du sagst, wie viele Personen in eine Gruppe sollen oder wie viele Gruppen es geben soll. Mit − und + stellst du die Zahl ein. Geht es nicht auf, wählst du: „Möglichst gleich“ macht alle Gruppen fast gleich groß, „Rest als Gruppe“ legt eine kleinere Restgruppe an, „Mindestens“ gibt jeder Gruppe mindestens so viele Personen wie eingestellt.'},
    {sel:['#ra','#rb','#rnie','#rimmer','#rlist'],t:'Regeln',x:'Wähl zwei Personen aus. „Nie zusammen“ trennt sie, „Immer zusammen“ steckt sie in dieselbe Gruppe. Die Regeln siehst du darunter, mit ✕ nimmst du eine wieder raus.'},
    {sel:['#gt','#gsp','#gnew','#gord'],t:'Namen, Sprecher, Mischung, Reihenfolge',x:'Die Gruppen heißen Farben oder Zahlen. Bei „Sprecher auslosen“ wird in jeder Gruppe einer mit ★ gezogen. „Neue Mischung“ vermeidet, dass dieselben Personen wie zuletzt wieder zusammenkommen. „Reihenfolge festlegen“ nummeriert die Gruppen und die Personen darin.'},
    {sel:['#gp','#ganim'],t:'Tempo und Animation',x:'„Sofort“ zeigt das Ergebnis direkt. Bei „Alle gleichzeitig“ und „Nacheinander“ läuft eine Animation. Bei „Animation“ wählst du eine bestimmte oder lässt jedes Mal den Zufall entscheiden.'},
    {sel:['#gdraw','#gskip'],t:'Auslosen',x:'Teilt die Gruppen ein. Mit „Überspringen“ beendest du eine laufende Animation sofort. Danach kannst du das Ergebnis als PDF oder Bild speichern.'},
    {sel:['#gvbtn'],t:'Verlauf',x:'Hier stehen deine letzten Auslosungen dieser Klasse. Du kannst eine wieder auf dem Feld zeigen oder löschen. Sichern kannst du den Verlauf auf der Startseite.'}
  ]);
  ANIM.forEach(function(a){var o=document.createElement('option');o.value=a[0];o.textContent=a[0];$('ganim').appendChild(o);});
  var OLDA=['Karten mischen','Lotto','Sortierhut','Walzen','Plinko','Waschmaschine','Domino-Welle','Kanonen','Teleport'];
  if(/^\d+$/.test(String(S.anim)))S.anim=OLDA[+S.anim]||'';
  if(!ANIM.some(function(a){return a[0]===S.anim;}))S.anim='';$('ganim').value=S.anim;
  fillCls();sync();loadList();vlist();
})();
