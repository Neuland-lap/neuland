// Neuland: Konto und Cloud-Verbindung (Phase 3: nur Anmeldung).
// Diese Datei ist optional. Fehlt Supabase oder die Verbindung, laufen alle
// Gäste-Funktionen unverändert weiter. Es werden hier keine Klassen oder Pläne
// übertragen (das kommt in Phase 4).
(function(){
  var $=function(id){return document.getElementById(id);};
  var bar=$('kontobar');
  if(!bar)return;
  var text=$('ktext'),main=$('kmain'),panel=$('kpanel'),form=$('kform'),modes=$('kmodes');
  var fName=$('kuname'),fMail=$('kmail'),fPass=$('kpass'),submit=$('ksubmit'),forgot=$('kforgot'),stat=$('kstatus'),hint=$('khint');

  var cfg=window.NEULAND_CONFIG||{};
  var client=null,user=null,mode='login',busy=false;

  function urlOk(u){return typeof u==='string'&&(/^https:\/\//.test(u)||/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(u));}
  try{
    if(urlOk(cfg.SUPABASE_URL)&&cfg.SUPABASE_PUBLISHABLE_KEY&&window.supabase&&window.supabase.createClient){
      client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY,
        {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
    }
  }catch(e){client=null;}

  if(!client){
    text.textContent='Du nutzt Neuland als Gast. Die Anmeldung ist gerade nicht erreichbar.';
    main.hidden=true;
    return;
  }

  // Wohin Links aus E-Mails zurückführen (muss in Supabase als Redirect URL erlaubt sein)
  var BACK=location.origin+location.pathname.replace(/index\.html$/,'');

  function say(m){stat.textContent=m||'';}
  function name(){
    var m=(user&&user.user_metadata)||{};
    return (m.display_name&&String(m.display_name).trim())||(user&&user.email)||'';
  }
  function setBusy(b){busy=b;submit.disabled=b;forgot.disabled=b;if(b)say('Bitte warten …');}
  function err(e){
    var code=(e&&(e.code||e.error_code))||'',msg=String((e&&e.message)||'').toLowerCase();
    if(e&&(e.name==='AuthRetryableFetchError'||msg.indexOf('failed to fetch')>=0||msg.indexOf('network')>=0))return 'Keine Verbindung. Prüf dein Internet und versuch es nochmal.';
    if(code==='invalid_credentials'||msg.indexOf('invalid login')>=0)return 'E-Mail oder Passwort stimmt nicht.';
    if(code==='email_not_confirmed'||msg.indexOf('not confirmed')>=0)return 'Bitte bestätige zuerst deine E-Mail. Schau in deinem Postfach nach dem Link.';
    if(code==='email_address_not_authorized')return 'Diese Adresse ist noch nicht freigeschaltet. Die Registrierung ist gerade nur für Tester offen.';
    if(code==='over_email_send_rate_limit')return 'Es wurden gerade zu viele E-Mails verschickt. Versuch es in einer Stunde nochmal.';
    if(code==='over_request_rate_limit'||e&&e.status===429)return 'Zu viele Versuche. Warte kurz und versuch es nochmal.';
    if(code==='weak_password')return 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.';
    if(code==='same_password')return 'Das neue Passwort muss sich vom alten unterscheiden.';
    if(code==='user_already_exists')return 'Diese Adresse ist schon registriert. Melde dich an oder setz dein Passwort zurück.';
    if(code==='signup_disabled')return 'Neue Registrierungen sind gerade nicht möglich.';
    if(code==='session_expired'||code==='session_not_found'||code==='refresh_token_not_found')return 'Deine Anmeldung ist abgelaufen. Bitte melde dich neu an.';
    return 'Das hat nicht geklappt. Versuch es später nochmal.';
  }
  var flashT=null;
  function flash(m){
    clearTimeout(flashT);text.textContent=m;
    flashT=setTimeout(render,6000);
  }
  function validMail(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);}

  function setMode(m){
    mode=m;
    var login=m==='login',signup=m==='signup',fg=m==='forgot',np=m==='newpass';
    Array.prototype.forEach.call(modes.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.k===m));});
    modes.hidden=fg||np;
    fName.hidden=!signup;
    fMail.hidden=np;
    fPass.hidden=fg;
    fPass.autocomplete=(signup||np)?'new-password':'current-password';
    fPass.placeholder=(signup||np)?'Passwort (mindestens 8 Zeichen)':'Passwort';
    submit.textContent=login?'Anmelden':signup?'Konto anlegen':fg?'Link senden':'Neues Passwort speichern';
    forgot.hidden=np||signup;
    forgot.textContent=fg?'Zurück zur Anmeldung':'Passwort vergessen?';
    hint.hidden=np||fg;
    say('');
  }

  function render(){
    if(user){
      text.textContent='Angemeldet als '+name()+'.';
      main.textContent='Abmelden';
      if(mode!=='newpass')panel.hidden=true;
    }else{
      text.textContent='Du nutzt Neuland als Gast.';
      main.textContent=panel.hidden?'Anmelden':'Schließen';
    }
  }
  function openPanel(m){
    panel.hidden=false;setMode(m);render();
    setTimeout(function(){(m==='newpass'?fPass:fMail).focus();},0);
  }

  main.addEventListener('click',function(){
    if(user){
      main.disabled=true;
      client.auth.signOut().then(function(){say('');}).catch(function(){}).then(function(){
        user=null;main.disabled=false;setMode('login');panel.hidden=true;render();
      });
      return;
    }
    if(panel.hidden)openPanel('login');else{panel.hidden=true;render();}
  });
  modes.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!busy)setMode(b.dataset.k);});
  forgot.addEventListener('click',function(){if(!busy)setMode(mode==='forgot'?'login':'forgot');});

  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(busy)return;
    var mail=fMail.value.trim(),pw=fPass.value;
    if(mode!=='newpass'&&!validMail(mail)){say('Bitte gib eine gültige E-Mail-Adresse ein.');fMail.focus();return;}
    if(mode==='login'&&!pw){say('Bitte gib dein Passwort ein.');fPass.focus();return;}
    if((mode==='signup'||mode==='newpass')&&pw.length<8){say('Das Passwort braucht mindestens 8 Zeichen.');fPass.focus();return;}
    setBusy(true);
    var done=function(){setBusy(false);};
    if(mode==='login'){
      client.auth.signInWithPassword({email:mail,password:pw}).then(function(r){
        if(r.error){say(err(r.error));return;}
        fPass.value='';user=r.data.session&&r.data.session.user||null;panel.hidden=true;render();say('');
      }).catch(function(x){say(err(x));}).then(done);
    }else if(mode==='signup'){
      client.auth.signUp({email:mail,password:pw,options:{data:{display_name:fName.value.trim().slice(0,80)},emailRedirectTo:BACK}}).then(function(r){
        if(r.error){say(err(r.error));return;}
        fPass.value='';
        if(r.data&&r.data.session){user=r.data.session.user;panel.hidden=true;render();say('');return;}
        setMode('login');
        say('Fast geschafft: Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, dann kannst du dich anmelden.');
      }).catch(function(x){say(err(x));}).then(done);
    }else if(mode==='forgot'){
      client.auth.resetPasswordForEmail(mail,{redirectTo:BACK}).then(function(r){
        if(r.error){say(err(r.error));return;}
        say('Wenn es zu dieser Adresse ein Konto gibt, haben wir dir einen Link geschickt.');
      }).catch(function(x){say(err(x));}).then(done);
    }else{
      client.auth.updateUser({password:pw}).then(function(r){
        if(r.error){say(err(r.error));return;}
        fPass.value='';setMode('login');panel.hidden=true;render();flash('Dein neues Passwort ist gespeichert.');
      }).catch(function(x){say(err(x));}).then(done);
    }
  });

  // Anmeldestatus verfolgen. Hier KEINE weiteren Supabase-Aufrufe machen.
  client.auth.onAuthStateChange(function(event,session){
    user=(session&&session.user)||null;
    if(event==='PASSWORD_RECOVERY'){openPanel('newpass');say('Wähl jetzt dein neues Passwort.');return;}
    render();
  });
  client.auth.getSession().then(function(r){
    if(r&&r.data&&r.data.session&&!user){user=r.data.session.user;render();}
  }).catch(function(){});

  setMode('login');
  render();
})();
