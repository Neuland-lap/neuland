(function(){
  var $=function(i){return document.getElementById(i);};
  var HK='neuland-werk-v1',RED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W0=['Walze','Countdown','Spotlight','Roulette'],A0=['Walzen','Schatztruhen','Bandit'];
  var S={wanim:'',aanim:'',tab:0,cls:'',text:'',rep:false,dm:0,dc:2,dt:6,rf:'Pizza\nPasta\nBurger\nSalat',rrem:false,af:'',anot:true,amulti:false,ah:{}};
  try{var o=JSON.parse(localStorage.getItem(HK));if(o&&typeof o==='object')for(var k in S)if(k in o)S[k]=o[k];}catch(e){}
  if(W0.indexOf(S.wanim)<0)S.wanim='';if(A0.indexOf(S.aanim)<0)S.aanim='';
  S.tab=[0,1,2,3].indexOf(S.tab)>=0?S.tab:0;S.dm=S.dm===1?1:0;S.dc=Math.max(1,Math.min(6,Math.round(+S.dc)||2));S.dt=[6,12,20].indexOf(+S.dt)>=0?+S.dt:6;
  if(!S.ah||typeof S.ah!=='object'||Array.isArray(S.ah))S.ah={};
  var COL=['#d32f2f','#1976d2','#2e7d32','#b88700','#e65100','#7b1fa2','#c2185b','#00838f','#6d4c41','#616161','#689f38','#3949ab'];
  var T=[],absent={},done0=[],rotCur=0;
  function save(){try{localStorage.setItem(HK,JSON.stringify(S));}catch(e){}}
  function say(m){$('status').textContent=m;}
  function rnd(a,b){return a+Math.random()*(b-a);}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
  function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function lines(t){return String(t).split('\n').map(function(x){return x.trim();}).filter(Boolean);}
  function clearT(){T.forEach(function(t){clearTimeout(t);});T=[];}
  function pop(el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
  function classes(){try{var s=JSON.parse(localStorage.getItem('sitzplan-v2'));return (s&&Array.isArray(s.classes))?s.classes:[];}catch(e){return [];}}
  function parse(t){var seen={},out=[];String(t).split('\n').forEach(function(l){l.split(/\s*(?:\+|&|,|;|\/)\s*|\s+und\s+/).forEach(function(x){x=x.trim();if(x&&!seen[x]){seen[x]=1;out.push(x);}});});return out;}
  function people(){return parse($('wn').value).filter(function(n){return !absent[n];});}
  // Text läuft wie eine Walze durch und bleibt langsam beim Ergebnis stehen
  function spin(el,pool,dur,fin,cb){
    var t0=Date.now();el.classList.add('spin');
    (function tick(){
      var e=Date.now()-t0;
      if(e>=dur){el.classList.remove('spin');el.textContent=fin;pop(el);if(cb)cb();return;}
      el.textContent=pool[Math.floor(Math.random()*pool.length)];
      T.push(setTimeout(tick,70+Math.pow(e/dur,2)*330));
    })();
  }

  // ---- Reiter ----
  function showTab(n){
    S.tab=n;save();
    for(var i=0;i<4;i++)$('w'+i).hidden=i!==n;
    $('wnames').hidden=!(n===0||n===3);
    Array.prototype.forEach.call($('wtabs').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.w===n));});
  }
  $('wtabs').onclick=function(e){var b=e.target.closest('button');if(b){clearT();showTab(+b.dataset.w);say('');}};

  // ---- Namen ----
  function chips(){
    var box=$('wchips'),all=parse($('wn').value);box.innerHTML='';
    all.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',String(!absent[n]));b.onclick=function(){absent[n]=!absent[n];chips();};box.appendChild(b);});
    $('wc').textContent=people().length+' von '+all.length+' da';rest0();
  }
  function fillCls(){
    var sel=$('wk'),cs=classes();sel.innerHTML='';
    cs.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.name||'Ohne Namen';sel.appendChild(o);});
    var o=document.createElement('option');o.value='';o.textContent='Eigene Liste';sel.appendChild(o);
    sel.value=(S.cls&&cs.some(function(c){return c.id===S.cls;}))?S.cls:(cs.length?cs[0].id:'');S.cls=sel.value;
  }
  var neuKlasse=NeulandKlasse($('wn'),$('wundo'),function(){return S.cls;},function(){loadList();});
  function loadList(){var c=classes().filter(function(x){return x.id===S.cls;})[0];$('wn').value=c?(c.names||''):S.text;absent={};done0=[];chips();}
  $('wk').onchange=function(){clearT();S.cls=this.value;save();neuKlasse();loadList();};
  $('wn').addEventListener('input',function(){if(!S.cls){S.text=this.value;save();}chips();});

  // ---- 1. Wer ist dran? ----
  function rest0(){
    var P=people();
    $('wrest0').textContent=S.rep?'':(P.filter(function(n){return done0.indexOf(n)<0;}).length+' von '+P.length+' noch nicht dran');
    var box=$('wdone0');box.innerHTML='';
    done0.forEach(function(n){var s=document.createElement('span');s.className='chip rg';s.textContent=n;box.appendChild(s);});
  }
  $('wrep').onchange=function(){S.rep=this.checked;save();rest0();};
  $('wreset0').onclick=function(){clearT();done0=[];$('wres0').textContent='?';rest0();say('Neu gestartet. Alle sind wieder dabei.');};
  $('wgo0').onclick=function(){
    clearT();var P=people();
    if(!P.length){say('Wähl mindestens eine Person aus.');return;}
    var pool=S.rep?P:P.filter(function(n){return done0.indexOf(n)<0;}),el=$('wres0');
    if(!pool.length){el.textContent='Alle waren dran!';say('Alle waren schon dran. Mit „Neu starten“ geht es von vorn los.');return;}
    var w=pool[Math.floor(Math.random()*pool.length)];
    function fin(){if(!S.rep&&done0.indexOf(w)<0)done0.push(w);rest0();say(w+' ist dran.');}
    if(RED){el.textContent=w;fin();return;}
    var nm=W0.indexOf(S.wanim)>=0?S.wanim:W0[Math.floor(Math.random()*W0.length)];
    say('Animation: '+nm);$('wstage0').hidden=true;$('wstage0').innerHTML='';
    function show(){el.textContent=w;pop(el);fin();}
    if(nm==='Walze')spin(el,P,2200,w,fin);
    else if(nm==='Countdown'){var seq=['3','2','1'],i=0;(function nx(){if(i<3){el.textContent=seq[i++];pop(el);T.push(setTimeout(nx,650));}else show();})();}
    else if(nm==='Spotlight')aSpot(P,w,show);
    else aRoul(P,w,show);
  };
  // Spotlight: Ein Lichtkegel springt von Name zu Name und bleibt beim Gewinner stehen
  function aSpot(P,w,done){
    var st=$('wstage0'),tiles,wi=P.indexOf(w),seq=[],cur=-1,i;
    st.hidden=false;st.className='wstage spot';st.innerHTML='';
    tiles=P.map(function(n){var d=document.createElement('span');d.className='tile'+((!S.rep&&done0.indexOf(n)>=0)?' gone':'');d.textContent=n;st.appendChild(d);return d;});
    for(i=0;i<14+Math.floor(rnd(0,6));i++){var nx;do{nx=Math.floor(Math.random()*P.length);}while(P.length>1&&nx===cur);seq.push(nx);cur=nx;}
    seq.push(wi);i=0;
    (function hop(){
      tiles.forEach(function(t){t.classList.remove('lit');});tiles[seq[i]].classList.add('lit');
      if(i===seq.length-1){tiles[wi].classList.add('win');T.push(setTimeout(done,600));return;}
      T.push(setTimeout(hop,90+Math.pow(i/seq.length,2)*420));i++;
    })();
  }
  // Roulette: Namen im Kreis, eine Kugel rollt innen und bleibt vor dem Gewinner stehen
  function aRoul(P,w,done){
    var st=$('wstage0'),n=P.length,wi=P.indexOf(w),seg=360/n,size,R,chips=[],i;
    st.hidden=false;st.className='wstage roul';st.innerHTML='';size=st.clientWidth||300;R=size*.37;
    for(i=0;i<n;i++){
      var c=document.createElement('span'),nm=P[i];c.className='rchip';c.textContent=(n>12&&nm.length>7)?nm.slice(0,6)+'…':nm;
      c.style.transform='translate(-50%,-50%) rotate('+(i*seg)+'deg) translateY(-'+R+'px) rotate('+(-i*seg)+'deg)';
      st.appendChild(c);chips.push(c);
    }
    var b=document.createElement('div'),ball=document.createElement('i');b.className='rball';ball.style.top=(size/2-R*.62-8)+'px';b.appendChild(ball);st.appendChild(b);
    var to=360*(4+Math.floor(rnd(0,2)))+wi*seg,a=b.animate([{transform:'rotate(0deg)'},{transform:'rotate('+to+'deg)'}],{duration:4200,easing:'cubic-bezier(.15,.7,.1,1)',fill:'forwards'});
    T.push(setTimeout(function(){b.style.transform='rotate('+to+'deg)';try{a.cancel();}catch(e){}chips[wi].classList.add('win');T.push(setTimeout(done,600));},4230));
  }

  // ---- 2. Würfel und Münze ----
  var FACE={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
  function tf(f){return 'rotateX('+f[0]+'deg) rotateY('+f[1]+'deg)';}
  function dsync(){
    Array.prototype.forEach.call($('dmode').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.d===S.dm));});
    $('dopt').hidden=S.dm===1;$('dnum').textContent=S.dc+(S.dc===1?' Würfel':' Würfel');$('dt').value=String(S.dt);
    $('dgo').textContent=S.dm===1?'Werfen':'Würfeln';
  }
  $('dmode').onclick=function(e){var b=e.target.closest('button');if(!b)return;clearT();S.dm=+b.dataset.d;save();dsync();$('dstage').innerHTML='';$('dsum').textContent='';};
  $('dminus').onclick=function(){S.dc=Math.max(1,S.dc-1);save();dsync();};
  $('dplus').onclick=function(){S.dc=Math.min(6,S.dc+1);save();dsync();};
  $('dt').onchange=function(){S.dt=+this.value;save();};
  function coin(st){
    var head=Math.random()<.5,dur=2200,end=(head?0:180)+360*(5+Math.floor(rnd(0,3)));
    st.innerHTML='<div class="coinw"><div class="coin"><i class="cf">Kopf</i><i class="cf z">Zahl</i></div></div>';
    var w=st.firstChild,c=w.firstChild;
    function fin(){c.style.transform='rotateY('+(head?0:180)+'deg)';$('dsum').textContent=head?'Kopf!':'Zahl!';pop($('dsum'));say(head?'Kopf.':'Zahl.');}
    if(RED){fin();return;}
    var a=c.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+end+'deg)'}],{duration:dur,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
    w.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-110px) scale(1.5)',offset:.45},{transform:'translateY(0) scale(1)'}],{duration:dur,easing:'ease-out'});
    T.push(setTimeout(function(){fin();try{a.cancel();}catch(e){}},dur+30));
  }
  $('dgo').onclick=function(){
    clearT();say('');var st=$('dstage');st.innerHTML='';$('dsum').textContent='';
    if(S.dm===1){coin(st);return;}
    var n=S.dc,t=S.dt,vals=[],i,pending=n,sum=0,pool=[];
    for(i=0;i<n;i++){vals.push(1+Math.floor(Math.random()*t));sum+=vals[i];}
    for(i=1;i<=t;i++)pool.push(String(i));
    function one(){pending--;if(!pending){$('dsum').textContent=n>1?'Summe: '+sum:'';say('Gewürfelt: '+vals.join(', ')+'.');}}
    vals.forEach(function(v,i){
      var dur=1300+i*180+rnd(0,300);
      if(t===6){
        var h=document.createElement('div');
        h.innerHTML='<div class="cw"><div class="cube"><i class="f f1">1</i><i class="f f2">2</i><i class="f f3">3</i><i class="f f4">4</i><i class="f f5">5</i><i class="f f6">6</i></div></div>';
        var w=h.firstChild,cu=w.firstChild,f=FACE[v];st.appendChild(w);
        if(RED){cu.style.transform=tf(f);one();return;}
        var a=cu.animate([{transform:tf([rnd(0,360),rnd(0,360)])},{transform:tf([f[0]+360*(2+Math.floor(rnd(0,2))),f[1]+360*(2+Math.floor(rnd(0,2)))])}],{duration:dur,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
        w.animate([{transform:'translateY(0)'},{transform:'translateY(-60px)',offset:.35},{transform:'translateY(0)'},{transform:'translateY(-14px)',offset:.8},{transform:'translateY(0)'}],{duration:dur,easing:'ease-out'});
        T.push(setTimeout(function(){cu.style.transform=tf(f);try{a.cancel();}catch(e){}one();},dur+30));
      }else{
        var d=document.createElement('div');d.className='dnum';d.textContent='?';st.appendChild(d);
        if(RED){d.textContent=String(v);one();return;}
        spin(d,pool,dur,String(v),one);
      }
    });
  };

  // ---- 3. Glücksrad ----
  function wheel(){
    var F=lines($('rf').value).slice(0,24),n=F.length,svg=$('rsvg');
    svg.innerHTML='';rotCur=0;svg.style.transform='';
    if(n<2){say('Trag mindestens 2 Felder ein.');return;}
    var seg=2*Math.PI/n,R=100,h='',i;
    for(i=0;i<n;i++){
      var a0=i*seg,a1=(i+1)*seg,mid=(i+.5)*seg*180/Math.PI,txt=F[i].length>12?F[i].slice(0,11)+'…':F[i];
      h+='<path d="M0 0L'+(R*Math.sin(a0)).toFixed(2)+' '+(-R*Math.cos(a0)).toFixed(2)+'A'+R+' '+R+' 0 '+(seg>Math.PI?1:0)+' 1 '+(R*Math.sin(a1)).toFixed(2)+' '+(-R*Math.cos(a1)).toFixed(2)+'Z" fill="'+COL[i%12]+'" stroke="#fff" stroke-width="1.5"/>';
      h+='<text transform="rotate('+(mid-90).toFixed(2)+')" x="'+(n>12?22:18)+'" y="4" fill="#fff" font-size="'+(n>16?7:n>10?9:11)+'" font-weight="700">'+esc(txt)+'</text>';
    }
    svg.innerHTML=h;
  }
  $('rf').addEventListener('input',function(){S.rf=this.value;save();wheel();});
  $('rrem').onchange=function(){S.rrem=this.checked;save();};
  $('rgo').onclick=function(){
    clearT();var F=lines($('rf').value).slice(0,24),n=F.length;
    if(n<2){say('Trag mindestens 2 Felder ein.');return;}
    var i=Math.floor(Math.random()*n),seg=360/n,target=-((i+.5)*seg+rnd(-.4,.4)*seg);
    var to=rotCur+((target-rotCur)%360+360)%360+360*(5+Math.floor(rnd(0,3))),dur=4500+rnd(0,1500),svg=$('rsvg'),el=$('rres');
    el.textContent='';
    function fin(){
      svg.style.transform='rotate('+to+'deg)';rotCur=to;el.textContent=F[i];pop(el);say('Das Rad sagt: '+F[i]+'.');
      if(S.rrem){var L=lines($('rf').value),k=L.indexOf(F[i]);if(k>=0){L.splice(k,1);S.rf=L.join('\n');save();T.push(setTimeout(function(){$('rf').value=S.rf;wheel();},1800));}}
    }
    if(RED){fin();return;}
    var a=svg.animate([{transform:'rotate('+rotCur+'deg)'},{transform:'rotate('+to+'deg)'}],{duration:dur,easing:'cubic-bezier(.12,.7,.1,1)',fill:'forwards'});
    say('Das Rad dreht sich …');
    T.push(setTimeout(function(){fin();try{a.cancel();}catch(e){}},dur+30));
  };

  // ---- 4. Ämter verteilen ----
  $('af').addEventListener('input',function(){S.af=this.value;save();});
  $('anot').onchange=function(){S.anot=this.checked;save();};
  function parseAmt(l){
    var m=l.match(/^(.*?)\s*[x×]\s*(\d{1,2})$/i)||l.match(/^(.*?)\s*(\d{1,2})\s*[x×]$/i),c=1,n=l;
    if(m&&m[1].trim()){c=+m[2];n=m[1].trim();}
    else{m=l.match(/^(\d{1,2})\s*[x×]\s*(.+)$/i);if(m){c=+m[1];n=m[2].trim();}}
    return {n:n,c:Math.max(1,Math.min(10,c))};
  }
  function pick(P,slots,multi){
    var cnt={},res=[],used={};P.forEach(function(p){cnt[p]=0;});
    slots.forEach(function(s){
      var cand=P.filter(function(p){return !(used[s.ai]&&used[s.ai].indexOf(p)>=0);}),pool;
      if(!cand.length)cand=P.slice();
      if(multi)pool=cand;
      else{var mn=Math.min.apply(null,cand.map(function(p){return cnt[p];}));pool=cand.filter(function(p){return cnt[p]===mn;});}
      var w=pool[Math.floor(Math.random()*pool.length)];
      cnt[w]++;(used[s.ai]=used[s.ai]||[]).push(w);res.push(w);
    });
    return res;
  }
  $('amulti').onchange=function(){S.amulti=this.checked;save();};
  $('ago').onclick=function(){
    clearT();var P=people(),L=lines($('af').value).slice(0,40).map(parseAmt);
    if(!L.length){say('Trag zuerst Ämter ein, eins pro Zeile.');return;}
    if(!P.length){say('Wähl mindestens eine Person aus.');return;}
    var slots=[];L.forEach(function(a,ai){for(var c=0;c<a.c;c++)slots.push({ai:ai});});
    var key=S.cls||'eigen',last=Array.isArray(S.ah[key])?S.ah[key]:[],best=null,bs=1e9,t;
    for(t=0;t<(S.anot?300:1);t++){
      var asg=pick(P,slots,S.amulti),sc=asg.filter(function(n,i){return last.indexOf(L[slots[i].ai].n+'|'+n)>=0;}).length;
      if(sc<bs){bs=sc;best=asg;}if(sc===0)break;
    }
    S.ah[key]=slots.map(function(s,i){return L[s.ai].n+'|'+best[i];});save();
    var box=$('alist'),par=Math.random()<.5,si=0,nm=A0.indexOf(S.aanim)>=0?S.aanim:A0[Math.floor(Math.random()*A0.length)];box.innerHTML='';
    L.forEach(function(a){
      var r=document.createElement('div'),l=document.createElement('span'),v=document.createElement('span');
      r.className='arow';l.className='al';l.textContent=a.n;v.className='av';
      for(var c=0;c<a.c;c++){
        var n=document.createElement('span'),idx=si++;n.className='avn';n.textContent=RED?best[idx]:'?';v.appendChild(n);
        if(!RED)revealA(nm,n,P,best[idx],idx,par);
      }
      r.appendChild(l);r.appendChild(v);box.appendChild(r);
    });
    say((slots.length>P.length&&!S.amulti?'Es gibt mehr Plätze als Personen, manche bekommen mehrere. ':'Verteilt. ')+(RED?'':'Animation: '+nm+'.'));
  };

  // Ämter: Walzen, Schatztruhen oder Einarmiger Bandit
  function revealA(nm,n,P,fin,idx,par){
    var d=par?rnd(0,400):idx*900;
    if(nm==='Walzen'){T.push(setTimeout(function(){spin(n,P,par?1600+rnd(0,1200):1200,fin,null);},d));}
    else if(nm==='Schatztruhen'){
      n.textContent='📦';
      T.push(setTimeout(function(){n.classList.add('shake');T.push(setTimeout(function(){n.classList.remove('shake');n.textContent=fin;pop(n);},650));},d+300));
    }else{
      var reel=document.createElement('span'),strip=document.createElement('span'),cnt=12,i;
      reel.className='reel';strip.className='strip';n.textContent='';
      for(i=0;i<cnt;i++){var it=document.createElement('i');it.textContent=(i===cnt-1)?fin:P[Math.floor(Math.random()*P.length)];strip.appendChild(it);}
      reel.appendChild(strip);n.appendChild(reel);
      T.push(setTimeout(function(){
        var h=strip.firstChild.offsetHeight||26,dur=1500+rnd(0,600)+(par?idx*250:0);
        var a=strip.animate([{transform:'translateY(0)'},{transform:'translateY('+(-(cnt-1)*h)+'px)'}],{duration:dur,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
        T.push(setTimeout(function(){try{a.cancel();}catch(e){}n.textContent=fin;pop(n);},dur+30));
      },d));
    }
  }

  // ---- Kurzanleitung ----
  NeulandTour.init([
    {sel:['h1'],t:'Willkommen bei den Zufallswerkzeugen',x:'Hier findest du vier Werkzeuge: Wer ist dran?, Würfel und Münze, Glücksrad sowie Ämter und Dienste. Diese kurze Tour zeigt dir, wo was ist. Mit „Weiter“ und „Zurück“ gehst du durch, mit ✕ beendest du sie.'},
    {sel:['#tourbtn','#e-knopf'],t:'Hilfe und Einstellungen',x:'Das i startet diese Tour. Im Zahnrad stellst du Dunkelmodus, Textgröße und mehr ein.'},
    {sel:['#wtabs'],t:'Werkzeug wählen',x:'Tipp oben auf ein Werkzeug. Darunter siehst du dann seine Einstellungen.'},
    {sel:['#wk','#wn','#wchips'],before:function(){showTab(0);},t:'Klasse und Namen',x:'Wer ist dran? und Ämter nutzen deine Klassen aus dem Sitzplan. Tipp einen Namen an, wenn jemand fehlt. Mit „Eigene Liste“ tippst du Namen selbst ein.'},
    {sel:['#wrep','#wanim','#wgo0','#wreset0','#wres0'],before:function(){showTab(0);},t:'Wer ist dran?',x:'Zieht einen Namen mit Animation. Ohne Zurücklegen kommt jeder nur einmal dran, unten steht, wer schon dran war. „Neu starten“ holt alle zurück. Bei „Animation“ wählst du Walze, Countdown, Spotlight oder Roulette oder lässt den Zufall entscheiden.'},
    {sel:['#dmode','#dopt','#dgo'],before:function(){showTab(1);},t:'Würfel und Münze',x:'Wähl Würfel oder Münze. Bei Würfeln stellst du ein, wie viele (1 bis 6) und welche Art: W6, W12 oder W20. Bei mehreren siehst du auch die Summe.'},
    {sel:['#rf','#rrem','#rgo'],before:function(){showTab(2);},t:'Glücksrad',x:'Schreib deine Felder untereinander, eins pro Zeile. Das Rad baut sich sofort um. Mit „Gezogenes Feld danach entfernen“ kommt jedes Feld nur einmal dran.'},
    {sel:['#af','#anot','#amulti','#aanim','#ago','#wchips'],before:function(){showTab(3);},t:'Ämter und Dienste verteilen',x:'Schreib Ämter und Dienste wie Tafeldienst untereinander. Brauchst du ein Amt mehrmals, schreib „x2“ dahinter, zum Beispiel „Tafeldienst x2“. Die Personen kommen aus der Klasse oben. „Nicht wie letztes Mal“ vermeidet, dass jemand sein Amt gleich wieder bekommt. Als Animation gibt es Walzen, Schatztruhen und den Einarmigen Bandit.'}
  ]);
  W0.forEach(function(a){var o=document.createElement('option');o.value=a;o.textContent=a;$('wanim').appendChild(o);});
  A0.forEach(function(a){var o=document.createElement('option');o.value=a;o.textContent=a;$('aanim').appendChild(o);});
  $('wanim').value=S.wanim;$('aanim').value=S.aanim;
  $('wanim').onchange=function(){S.wanim=this.value;save();};$('aanim').onchange=function(){S.aanim=this.value;save();};
  fillCls();$('wn').value='';$('rf').value=S.rf;$('af').value=S.af;$('wrep').checked=!!S.rep;$('rrem').checked=!!S.rrem;$('anot').checked=!!S.anot;$('amulti').checked=!!S.amulti;
  dsync();loadList();wheel();showTab(S.tab);
})();
