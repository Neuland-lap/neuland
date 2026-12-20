// Neuland: Kurzanleitung (Tour) für die neuen Seiten. Aufruf: NeulandTour.init([{sel:['#id'],t:'Titel',x:'Text',before:function(){}}, ...]). before ist optional, zum Beispiel um einen Reiter zu öffnen.
// Der Rest der Seite wird abgedunkelt, nur das Erklärte bleibt in voller Farbe.
(function(){
  var steps=[],I=-1;
  function $(i){return document.getElementById(i);}
  function build(){
    if($('tour'))return;
    var d=document.createElement('div');d.id='tour';d.hidden=true;
    d.innerHTML='<svg id="tsvg" aria-hidden="true"><path id="tdim"></path><path id="tring"></path></svg><div class="tour-card" role="dialog" aria-label="Kurzanleitung"><div class="tour-head"><button id="tback">Zurück</button><span id="tstep"></span><button id="tnext" class="primary">Weiter</button><button id="tclose" aria-label="Tour beenden">✕</button></div><div class="tour-body"><strong id="ttitle"></strong><p id="ttext"></p></div></div>';
    document.body.appendChild(d);
  }
  function els(st){return st.sel.map(function(q){return document.querySelector(q);}).filter(Boolean);}
  function draw(){
    if(I<0)return;
    var W=window.innerWidth,H=window.innerHeight,pad=6,rr=10,d='M0 0H'+W+'V'+H+'H0Z',ring='';
    els(steps[I]).forEach(function(el){
      var r=el.getBoundingClientRect();if(!r.width&&!r.height)return;
      var x=r.left-pad,y=r.top-pad,w=r.width+2*pad,h=r.height+2*pad;
      var q='M'+(x+rr)+' '+y+'H'+(x+w-rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+w)+' '+(y+rr)+'V'+(y+h-rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+w-rr)+' '+(y+h)+'H'+(x+rr)+'A'+rr+' '+rr+' 0 0 1 '+x+' '+(y+h-rr)+'V'+(y+rr)+'A'+rr+' '+rr+' 0 0 1 '+(x+rr)+' '+y+'Z';
      d+=q;ring+=q;
    });
    $('tdim').setAttribute('d',d);$('tring').setAttribute('d',ring);
  }
  function show(i){
    I=Math.max(0,Math.min(steps.length-1,i));
    var st=steps[I];
    if(st.before)st.before();
    var e=els(st);
    if(e[0]){e[0].scrollIntoView({block:'start'});window.scrollBy(0,-72);}
    $('ttitle').textContent=st.t;$('ttext').textContent=st.x;
    $('tstep').textContent=(I+1)+' von '+steps.length;
    $('tback').disabled=I===0;
    $('tnext').textContent=I===steps.length-1?'Fertig':'Weiter';
    draw();
  }
  function open(){$('tour').hidden=false;document.body.classList.add('tourOn');show(0);}
  function close(){$('tour').hidden=true;document.body.classList.remove('tourOn');I=-1;}
  window.NeulandTour={init:function(s){
    steps=s;build();
    $('tnext').addEventListener('click',function(){if(I>=steps.length-1)close();else show(I+1);});
    $('tback').addEventListener('click',function(){if(I>0)show(I-1);});
    $('tclose').addEventListener('click',close);
    var b=$('tourbtn');if(b)b.addEventListener('click',open);
    window.addEventListener('scroll',draw,{passive:true});window.addEventListener('resize',draw);
    document.addEventListener('keydown',function(e){
      if(I<0)return;
      if(e.key==='Escape')close();else if(e.key==='ArrowRight')$('tnext').click();else if(e.key==='ArrowLeft')$('tback').click();
    });
  }};
})();
