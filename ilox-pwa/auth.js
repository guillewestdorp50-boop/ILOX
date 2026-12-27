(() => {
const URL='https://wihbxfebobfmohmqqhkt.supabase.co';
const KEY='sb_publishable_CmPT-xSeIUUtTUArdIYDgA_jhXY8nuZ';
const API=URL+'/functions/v1/westvill-auth';
const sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
window.wvSupabase=sb;
async function sendWestVillPush(payload){
 const {data:{session},error:sessionError}=await sb.auth.getSession();
 if(sessionError)throw sessionError;
 if(!session?.access_token)throw new Error('La sesión venció. Volvé a ingresar a WEST-VILL.');
 const response=await fetch(URL+'/functions/v1/westvill-push',{
  method:'POST',
  headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+session.access_token},
  body:JSON.stringify(payload)
 });
 let result={};
 try{result=await response.json();}catch(_){}
 if(!response.ok||result?.error)throw new Error(result?.error||'No se pudo enviar la notificación de WEST-VILL.');
 return result;
}
window.wvSendPush=sendWestVillPush;

const $=s=>document.querySelector(s);
let role=null,mode='login',profile=null,activeTab='inicio',chatTarget=null,chatTargetRole=null,notificationChannel=null,messageChannel=null,requestChannel=null,incomeChannel=null,expenseChannel=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prettyUser=s=>String(s??'').toLocaleLowerCase('es-AR').replace(/(^|[\s_-])(\p{L})/gu,(_,sep,c)=>sep+c.toLocaleUpperCase('es-AR'));
function diagnosticClientId(){try{let id=localStorage.getItem('wv-diagnostic-client-id');if(!/^[0-9a-f-]{36}$/i.test(id||'')){id=crypto.randomUUID();localStorage.setItem('wv-diagnostic-client-id',id);}return id;}catch(_){return null;}}
async function api(body,token){const payload={...body,client_id:diagnosticClientId(),app_version:'1.1.8-build21'};const res=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','apikey':KEY,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(payload)});const data=await res.json();if(!res.ok||data.error){const err=new Error(data.error||'No se pudo completar la operación.');err.helpNeeded=!!data.help_needed;throw err;}return data;}window.wvAuthApi=api;
function error(t){$('#auth-error').textContent=t||'';}
function drawAuth(){
 document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;mode='login';error('');drawAuth();});
 $('#auth-screen').hidden=false;$('#role-choices').hidden=!!role;$('#auth-form-wrap').hidden=!role;
 if(!role){$('#auth-title').textContent='¿Cómo vas a ingresar?';$('#auth-subtitle').textContent='Elegí tu tipo de cuenta para continuar.';return;}
 const label=role==='admin'?'ADMINISTRACIÓN':role.toUpperCase();
 $('#auth-title').textContent=mode==='login'?'Ingresar a WEST-VILL':mode==='reset'?'Blanquear contraseña':'Crear cuenta';
 $('#auth-subtitle').textContent=mode==='register'?label+' · Para crear tu cuenta necesitás un código de invitación generado por administración.':mode==='reset'?'Ingresá el código de blanqueo que te entregó Administración y elegí una contraseña nueva.':role==='admin'?'Acceso privado de administración.':role==='pasajero'?'Ingresá con tu usuario y contraseña de pasajero.':'Ingresá con tu usuario y contraseña de conductor.';
 const fields=mode==='reset'
  ? '<label>Usuario<input name="username" minlength="1" maxlength="24" required autocomplete="username" autocapitalize="none"></label><label>Código de blanqueo<input name="reset_code" required autocomplete="off" placeholder="WV-…"></label><label>Nueva contraseña<input name="new_password" type="password" minlength="10" maxlength="128" required autocomplete="new-password"></label>'
  : (mode==='register'?'<label>Nombre para mostrar<input name="display_name" maxlength="60" required autocomplete="name"></label>':'')+'<label>Usuario<input name="username" minlength="1" maxlength="24" required autocomplete="username" autocapitalize="none"></label><label>Contraseña<input name="password" type="password" minlength="'+(mode==='register'?10:4)+'" maxlength="128" required autocomplete="'+(mode==='login'?'current-password':'new-password')+'"></label>'+(mode==='register'?'<label>Código de invitación<input name="invite_code" required autocomplete="off" placeholder="WV-…"></label>':'');
 $('#auth-form-wrap').innerHTML='<button class="auth-back" id="auth-back">← Volver</button><form class="auth-fields" id="auth-form">'+fields+'<div class="auth-actions"><button class="btn" type="submit">'+(mode==='login'?'Ingresar':mode==='reset'?'Actualizar contraseña':role==='admin'?'Activar administración':'Crear cuenta')+'</button></div></form>'+(mode==='login'?'<div class="auth-switch"><button id="auth-forgot" type="button">¿Tenés un código de blanqueo?</button></div>':'')+'<div class="auth-switch">'+(mode==='login'?(role==='pasajero'?'¿Todavía no tenés cuenta? ':'¿Tenés una invitación del administrador? '):'')+'<button id="auth-switch" type="button">'+(mode==='login'?'Crear cuenta':'Volver a ingresar')+'</button></div>';
 $('#auth-back').onclick=()=>{if(mode==='reset'||mode==='register'){mode='login';error('');drawAuth();}else{role=null;error('');drawAuth();}};
 $('#auth-switch').onclick=()=>{mode=mode==='login'?'register':'login';error('');drawAuth();};
 $('#auth-forgot')?.addEventListener('click',()=>{mode='reset';error('');drawAuth();});
 $('#auth-form').onsubmit=async e=>{
  e.preventDefault();error('');const fd=new FormData(e.currentTarget);
  const submittedMode=mode;
  const b=submittedMode==='reset'?{action:'complete-password-reset',username:fd.get('username'),reset_code:fd.get('reset_code'),new_password:fd.get('new_password')}:{action:mode,role,username:fd.get('username'),password:fd.get('password')};
  if(mode==='register'){b.display_name=fd.get('display_name');b.invite_code=fd.get('invite_code');}
  const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Conectando…';
  try{
   const out=await api(b);
   if(submittedMode==='reset'){mode='login';drawAuth();error('Contraseña actualizada. Ya podés ingresar con tu nueva contraseña.');return;}
   if(out.session){const {error:setErr}=await sb.auth.setSession({access_token:out.session.access_token,refresh_token:out.session.refresh_token});if(setErr)throw setErr;}
   profile=out.profile;enterApp();
  }catch(err){error(err.message+(err.helpNeeded?'\n\n¿Necesitás ayuda? Contactate con Administración para recuperar tu contraseña.':''));}
  finally{if(btn.isConnected){btn.disabled=false;btn.textContent=mode==='login'?'Ingresar':mode==='reset'?'Actualizar contraseña':role==='admin'?'Activar administración':'Crear cuenta';}}
 };
}
function openClientProfile(){if(!profile)return;let m=$('#client-profile-modal');if(!m){m=document.createElement('div');m.id='client-profile-modal';m.className='invite-modal';m.innerHTML='<section class="invite-card" role="dialog" aria-modal="true" aria-labelledby="client-profile-title"><button class="modal-close" id="client-profile-close" aria-label="Cerrar">×</button><h2 id="client-profile-title">Mi perfil</h2><div id="client-profile-data"></div><button class="btn secondary" id="client-profile-done">Cerrar</button></section>';document.body.append(m);m.addEventListener('click',e=>{if(e.target===m)m.hidden=true;});$('#client-profile-close').onclick=()=>m.hidden=true;$('#client-profile-done').onclick=()=>m.hidden=true;}$('#client-profile-data').innerHTML='<p><b>Nombre:</b> '+esc(profile.display_name)+'</p><p><b>Usuario:</b> '+esc(prettyUser(profile.username))+'</p><p><b>Tipo de cuenta:</b> '+(profile.role==='conductor'?'CONDUCTOR':'PASAJERO')+'</p>'+(profile.role==='conductor'?'<p><b>Disponibilidad:</b> '+(profile.is_available?'Disponible':'No disponible')+'</p>':'');m.hidden=false;}
let wvAudioContext=null;
 const WV_SOUND_ORIGINAL='west-vill-pda-objective';
 const WV_SOUND_HIGH='west-vill-pda-objective-plus5';
 function selectedWestVillSound(){const value=localStorage.getItem('wv-notification-sound');return value===WV_SOUND_HIGH?WV_SOUND_HIGH:WV_SOUND_ORIGINAL;}
 async function unlockWestVillAudio(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!wvAudioContext)wvAudioContext=new C();if(wvAudioContext.state==='suspended')await wvAudioContext.resume();}catch(e){console.warn('Audio WEST-VILL:',e);}}
 function playWestVillChime(){
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   if(!wvAudioContext)wvAudioContext=new C();
   const ctx=wvAudioContext;
   const schedule=()=>{
    const now=ctx.currentTime, pitch=selectedWestVillSound()===WV_SOUND_HIGH?Math.pow(2,5/12):1;
    const master=ctx.createGain();master.gain.setValueAtTime(.34,now);master.gain.exponentialRampToValueAtTime(.0001,now+1.12);master.connect(ctx.destination);
    const tone=(at,frequency,duration,type='triangle',level=.16,detune=0)=>{
     const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(frequency*pitch,now+at);osc.detune.setValueAtTime(detune,now+at);
     gain.gain.setValueAtTime(.0001,now+at);gain.gain.exponentialRampToValueAtTime(level,now+at+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+at+duration);
     osc.connect(gain);gain.connect(master);osc.start(now+at);osc.stop(now+at+duration+.02);
    };
    // PDA Objective: dos clics electrónicos, tres pulsos metálicos y una resonancia final.
    tone(0,1850,.035,'square',.10);tone(.105,2350,.04,'square',.10);
    [{at:.235,f:740,d:.13},{at:.425,f:880,d:.14},{at:.625,f:1046.5,d:.17}].forEach(n=>{tone(n.at,n.f,n.d,'triangle',.18);tone(n.at,n.f*2.01,n.d*.8,'sine',.055,7);});
    tone(.82,1318.5,.34,'sine',.12);tone(.84,1977.8,.28,'triangle',.035,-9);
   };
   if(ctx.state==='suspended')ctx.resume().then(schedule).catch(e=>console.warn('Sonido WEST-VILL:',e));else schedule();
  }catch(e){console.warn('Sonido WEST-VILL:',e);}
 }
 function selectAndPreviewWestVillSound(){
  try{
   const next=selectedWestVillSound()===WV_SOUND_ORIGINAL?WV_SOUND_HIGH:WV_SOUND_ORIGINAL;
   localStorage.setItem('wv-notification-sound',next);playWestVillChime();
   const label=next===WV_SOUND_HIGH?'PDA OBJECTIVE +5':'PDA OBJECTIVE';
   const message='Sonido seleccionado: '+label+'. Se reproducirá en los avisos dentro de WEST-VILL.';
   const status=$('#wv-push-status');if(status)status.textContent=message;
   const adminStatus=$('#wv-admin-push-status');if(adminStatus)adminStatus.textContent=message;
  }catch(e){playWestVillChime();}
 }
 document.addEventListener('pointerdown',unlockWestVillAudio,{once:true,passive:true});window.wvPlayChime=playWestVillChime;window.wvSelectAndPreviewSound=selectAndPreviewWestVillSound;
function startDriverNotificationFeed(){if(notificationChannel){sb.removeChannel(notificationChannel);notificationChannel=null;}if(messageChannel){sb.removeChannel(messageChannel);messageChannel=null;}if(requestChannel){sb.removeChannel(requestChannel);requestChannel=null;}if(incomeChannel){sb.removeChannel(incomeChannel);incomeChannel=null;}if(expenseChannel){sb.removeChannel(expenseChannel);expenseChannel=null;}if(!['conductor','pasajero'].includes(profile?.role))return;if(profile.role==='pasajero'){requestChannel=sb.channel('westvill-requests-'+profile.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'westvill_requests',filter:'passenger_id=eq.'+profile.id},()=>{if(['viajes','solicitudes','abonos'].includes(activeTab))clientTab(activeTab);}).subscribe();}notificationChannel=sb.channel('westvill-notices-'+profile.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'westvill_notifications',filter:'user_id=eq.'+profile.id},payload=>{const n=payload.new||{};playWestVillChime();if(n.kind==='quote_ready'&&profile.role==='pasajero'){clientTab('solicitudes');}else if(['inicio','viajes','solicitudes'].includes(activeTab)){clientTab(activeTab);}else if(activeTab==='mensajes'&&profile.role==='pasajero'&&chatTargetRole==='admin'){loadThread();}alert((n.title||'Nuevo aviso')+'\\n'+(n.body||'Tenés una novedad de administración.'));}).subscribe();messageChannel=sb.channel('westvill-messages-'+profile.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'westvill_messages'},payload=>{const m=payload.new||{};if(m.recipient_id===profile.id){playWestVillChime();if(activeTab==='mensajes')loadThread();}}).subscribe();if(profile.role==='conductor'){const company=isCompanyDriver(),incomeConfig={event:'*',schema:'public',table:'westvill_income'},expenseConfig={event:'*',schema:'public',table:'westvill_expenses'};if(!company){incomeConfig.filter='driver_id=eq.'+profile.id;expenseConfig.filter='created_by=eq.'+profile.id;}incomeChannel=sb.channel('westvill-income-'+profile.id).on('postgres_changes',incomeConfig,()=>{refreshClientWallet();if(['ingresos','balance'].includes(activeTab))clientTab(activeTab);}).subscribe();expenseChannel=sb.channel('westvill-expenses-'+profile.id).on('postgres_changes',expenseConfig,()=>{refreshClientWallet();if(['gastos','balance'].includes(activeTab))clientTab(activeTab);}).subscribe();}}
function walletARS(n){return new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(Number(n||0));}
function isCompanyDriver(){return profile?.role==='conductor'&&profile?.id==='38102722-f229-4672-8491-5dec7c276632';}
async function refreshClientWallet(){if(profile?.role!=='conductor')return;const el=$('#client-wallet-value');if(!el)return;const company=isCompanyDriver();const incomeQuery=sb.from('westvill_income').select('amount,description');const expenseQuery=sb.from('westvill_expenses').select('amount');if(!company){incomeQuery.eq('driver_id',profile.id);expenseQuery.eq('created_by',profile.id);}const [{data:income,error:ie},{data:expenses,error:ee}]=await Promise.all([incomeQuery,expenseQuery]);if(ie||ee)return;const cashIncome=company?(income||[]).filter(x=>!String(x.description||'').includes('[PAGO_CHOFER:')):(income||[]);const total=cashIncome.reduce((s,x)=>s+Number(x.amount||0),0)-(expenses||[]).reduce((s,x)=>s+Number(x.amount||0),0);const next=walletARS(total);if(el.textContent!==next){el.textContent=next;const wrap=$('#client-wallet');wrap?.classList.remove('wallet-pulse');void wrap?.offsetWidth;wrap?.classList.add('wallet-pulse');}}
const WV_PUSH_PUBLIC_KEY='BAGuwAkKG1KfaTnxvGoVwcWyu1TF0hAKOUiUcTEh71zPyKRS82Repa_kF72VmiVYfiMY843WY30OcdK8iORdw78';
async function activateDriverPush(){
 const button=$('#wv-push-enable'),status=$('#wv-push-status');if(!button||!status)return;
 if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window)){status.textContent='Este teléfono o navegador no admite alertas push. Usá WEST-VILL instalada desde Chrome.';return;}
 button.disabled=true;status.textContent='Activando notificaciones…';
 try{
  const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  if(permission!=='granted')throw new Error('Habilitá los permisos de notificación de WEST-VILL en Android.');
  const registration=await navigator.serviceWorker.ready;
  const existing=await registration.pushManager.getSubscription();
  const subscription=existing||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:(()=>{const v=WV_PUSH_PUBLIC_KEY.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(v.padEnd(Math.ceil(v.length/4)*4,'='));return Uint8Array.from(bin,c=>c.charCodeAt(0));})()});
  const raw=subscription.toJSON();
  const {error}=await sb.from('westvill_push_subscriptions').upsert({user_id:profile.id,endpoint:raw.endpoint,p256dh:raw.keys?.p256dh,auth:raw.keys?.auth,updated_at:new Date().toISOString()},{onConflict:'user_id,endpoint'});
  if(error)throw error;
  status.textContent='Suscripción guardada en este teléfono. El envío de avisos con la aplicación cerrada requiere el emisor del servidor.';
  button.textContent='ALERTAS ACTIVADAS';
  button.hidden=true;
  const confirmation=status.textContent;
  setTimeout(()=>{if(status.isConnected&&status.textContent===confirmation)status.textContent='';},10000);
 }catch(e){status.textContent='No se pudieron activar: '+(e.message||String(e));button.textContent='REINTENTAR ACTIVACIÓN';}
 finally{if(button.textContent!=='ALERTAS ACTIVADAS')button.disabled=false;}
}
async function syncPushActivation(){const button=$('#wv-push-enable'),status=$('#wv-push-status');if(!button||!status)return;try{if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window))return;const registration=await navigator.serviceWorker.ready,subscription=await registration.pushManager.getSubscription();if(Notification.permission==='granted'&&subscription){status.textContent='La suscripción de este teléfono está registrada.';button.textContent='ALERTAS ACTIVADAS ✓';button.disabled=true;button.hidden=true;button.setAttribute('aria-label','Notificaciones activadas en este teléfono');}else{button.hidden=false;button.disabled=false;button.textContent='ACTIVAR NOTIFICACIONES';status.textContent='Activá las alertas una sola vez para recibir avisos aunque la aplicación esté cerrada.';}}catch(e){console.warn('Estado de notificaciones:',e);}}
function updateClientClock(){const el=$('#client-live-clock');if(!el)return;const now=new Date();const date=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric'}).format(now);const time=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);el.innerHTML='<strong>'+date+'</strong><span>'+time+'</span>';}
let passengerPresenceTimer=null,passengerPresenceBusy=false;
async function sendPassengerPresenceHeartbeat(){if(profile?.role!=='pasajero'||document.visibilityState!=='visible'||passengerPresenceBusy)return;passengerPresenceBusy=true;try{const {error}=await sb.from('westvill_profiles').update({last_seen_at:new Date().toISOString()}).eq('id',profile.id);if(error)console.warn('No se pudo actualizar la última conexión:',error.message);}catch(e){console.warn('Conexión de pasajero:',e);}finally{passengerPresenceBusy=false;}}
function handlePassengerPresenceVisibility(){if(document.visibilityState==='visible')sendPassengerPresenceHeartbeat();}
function startPassengerPresence(){stopPassengerPresence();if(profile?.role!=='pasajero')return;sendPassengerPresenceHeartbeat();passengerPresenceTimer=setInterval(sendPassengerPresenceHeartbeat,30000);document.addEventListener('visibilitychange',handlePassengerPresenceVisibility);}
function stopPassengerPresence(){if(passengerPresenceTimer){clearInterval(passengerPresenceTimer);passengerPresenceTimer=null;}document.removeEventListener('visibilitychange',handlePassengerPresenceVisibility);passengerPresenceBusy=false;}
let releaseChannel=null,releaseApplyTimer=null,releaseWorkerPending=false;
function applyPendingAppRelease(){
 if(!releaseWorkerPending||document.visibilityState!=='visible'||activeTab==='viajes'||document.querySelector('input:focus,textarea:focus,select:focus'))return;
 navigator.serviceWorker?.getRegistration().then(registration=>{
  if(registration?.waiting){registration.waiting.postMessage('WEST_VILL_SKIP_WAITING');releaseWorkerPending=false;if(releaseApplyTimer){clearInterval(releaseApplyTimer);releaseApplyTimer=null;}}
 });
}
function startAppReleaseFeed(){
 if(releaseChannel||!sb||!profile)return;
 releaseChannel=sb.channel('westvill-app-release-client').on('postgres_changes',{event:'UPDATE',schema:'public',table:'westvill_app_release',filter:'id=eq.1'},payload=>{
  const release=payload.new||{};
  if(!release.version)return;
  releaseWorkerPending=true;
  navigator.serviceWorker?.getRegistration().then(async registration=>{
   if(!registration)return;
   await registration.update().catch(()=>{});
   if(registration.waiting)applyPendingAppRelease();
   if(!releaseApplyTimer)releaseApplyTimer=setInterval(applyPendingAppRelease,5000);
  });
 }).subscribe();
}
function enterApp(){if(!profile)return;startAppReleaseFeed();document.body.classList.remove('admin-mode','client-mode');if(profile.role==='admin'){document.body.classList.add('admin-mode');$('#invite-open').onclick=()=>$('#invite-modal').hidden=false;$('#invite-close').onclick=()=>$('#invite-modal').hidden=true;$('#invite-generate').onclick=generateInvite;$('#admin-logout').onclick=logout;}else{document.body.classList.add('client-mode');updateClientClock();if(window.wvClientClockTimer)clearInterval(window.wvClientClockTimer);window.wvClientClockTimer=setInterval(updateClientClock,1000);$('#client-greeting').textContent=profile.display_name;$('#client-title').textContent='Hola, '+profile.display_name.split(' ')[0];$('#client-subtitle').textContent=profile.role==='conductor'?'Tu espacio de trabajo como conductor.':'Solicitá viajes y mantené toda la comunicación dentro de WEST-VILL.';$('#tab-request').hidden=profile.role!=='pasajero';$('#tab-calculator').hidden=profile.role!=='conductor';const balanceTab=document.querySelector('[data-client-tab="balance"]');if(balanceTab)balanceTab.hidden=profile.role!=='conductor';$('#tab-pad').hidden=profile.role!=='conductor';$('#tab-income').hidden=profile.role!=='conductor';$('#tab-expenses').hidden=profile.role!=='conductor';if(profile.role==='conductor'){if(!document.querySelector('[data-client-tab="balance"]'))$('.client-tabs')?.insertAdjacentHTML('beforeend','<button data-client-tab="balance">Balance</button>');$('#client-wallet').hidden=false;refreshClientWallet();}else $('#client-wallet').hidden=true;if(profile.role==='pasajero'&&!document.querySelector('[data-client-tab="abonos"]'))$('.client-tabs')?.insertAdjacentHTML('beforeend','<button data-client-tab="abonos">Abonos escolares</button>');if(profile.role==='pasajero')startPassengerPresence();$('#client-logout').onclick=logout;$('#client-profile-open').onclick=openClientProfile;document.querySelectorAll('[data-client-tab]').forEach(b=>b.onclick=()=>{history.replaceState({wvClient:true,tab:b.dataset.clientTab},'');clientTab(b.dataset.clientTab);});const back=$('#client-back');if(back)back.onclick=()=>{history.replaceState({wvClient:true,tab:'inicio'},'');clientTab('inicio');};if(!window.__wvBackHandler){window.__wvBackHandler=true;window.addEventListener('popstate',e=>{if(document.body.classList.contains('client-mode')){history.replaceState({wvClient:true,tab:'inicio'},'');history.pushState({wvClient:true,tab:'inicio'},'');clientTab('inicio');}});}history.pushState({wvClient:true,tab:'inicio'},'');clientTab('inicio');if(profile.role==='conductor'&&new URLSearchParams(location.search).get('tab')==='viajes'){const u=new URL(location.href);u.searchParams.delete('tab');history.replaceState({},'',u);setTimeout(()=>clientTab('viajes'),350);}if(['conductor','pasajero'].includes(profile.role))startDriverNotificationFeed();}if(profile.role==='admin'&&window.initAdminPanel)window.initAdminPanel(profile);}
async function logout(){stopPassengerPresence();if(incomeChannel){await sb.removeChannel(incomeChannel);incomeChannel=null;}if(expenseChannel){await sb.removeChannel(expenseChannel);expenseChannel=null;}if(notificationChannel){await sb.removeChannel(notificationChannel);notificationChannel=null;}if(messageChannel){await sb.removeChannel(messageChannel);messageChannel=null;}if(requestChannel){await sb.removeChannel(requestChannel);requestChannel=null;}await sb.auth.signOut();profile=null;role=new URLSearchParams(location.search).get('admin')==='1'?'admin':null;mode='login';document.body.classList.remove('admin-mode','client-mode');drawAuth();}
async function generateInvite(){const b=$('#invite-generate'),roleSelect=$('#invite-role'),inviteRole=roleSelect?.value||'conductor',roleName={pasajero:'PASAJERO',conductor:'CONDUCTOR',admin:'ADMINISTRACIÓN'}[inviteRole]||'USUARIO';b.disabled=true;b.textContent='Generando…';$('#invite-result').textContent='';try{const {data:{session}}=await sb.auth.getSession();if(!session)throw new Error('La sesión de administración venció.');const out=await api({action:'create-invite',role:inviteRole,max_uses:1},session.access_token);$('#invite-result').innerHTML='Código de invitación para '+roleName+' (un solo uso):<br><b>'+esc(out.code)+'</b><br><button class="btn secondary" id="copy-invite" style="margin-top:10px">Copiar código</button>';$('#copy-invite').onclick=async()=>{try{await navigator.clipboard.writeText(out.code);$('#copy-invite').textContent='Copiado';}catch(e){$('#invite-result').insertAdjacentText('beforeend',' · Código: '+out.code);}};}catch(e){$('#invite-result').textContent=e.message;}finally{b.disabled=false;b.textContent='Generar código';}}
function panel(title,content){return '<section class="client-panel"><h2>'+title+'</h2>'+content+'</section>';}
function parseMoneyInput(value){const raw=String(value??'').trim().replace(/[. ]/g,'').replace(/,/g,'');if(!/^[0-9]+$/.test(raw))return NaN;return Number(raw);}
async function renderAvailability(){const {data}=await sb.from('westvill_profiles').select('is_available').eq('id',profile.id).maybeSingle();profile.is_available=!!data?.is_available;const host=$('#client-page');if(!host)return;host.insertAdjacentHTML('afterbegin',`<section class="client-panel"><h2>Mi disponibilidad</h2><p class="client-muted">La administración verá si estás disponible para recibir viajes.</p><button class="btn" id="availability-toggle">${profile.is_available?'Marcarme NO disponible':'Marcarme DISPONIBLE'}</button><p class="client-muted">${profile.is_available?'Figurás disponible en la lista de administración.':'No recibirás asignaciones mientras estés no disponible.'}</p></section>`);$('#availability-toggle').onclick=async()=>{const next=!profile.is_available;const {error:err}=await sb.from('westvill_profiles').update({is_available:next}).eq('id',profile.id);if(err){alert('No se pudo actualizar: '+err.message);return;}profile.is_available=next;renderAvailability();};}
const PAD_STATES=[['libre','LIBRE'],['viaje','EN VIAJE'],['cargando','CARGANDO'],['cargado','CARGADO'],['descargando','DESCARGANDO'],['demorado','DEMORADO'],['accidente','ACCIDENTE'],['deposito','EN DEPÓSITO'],['planta','EN PLANTA'],['base','EN BASE'],['casa','EN CASA'],['descansando','DESCANSANDO'],['cafe','PARADA / CAFÉ'],['ypf','YPF'],['repostando','REPOSTANDO'],['otro','OTRO']];
async function renderDriverPad(){
 const host=$('#client-page');if(!host)return;
 const {data}=await sb.from('westvill_driver_status').select('status,location_label,notes,created_at').eq('driver_id',profile.id).order('created_at',{ascending:false}).limit(1);
 const current=data?.[0];
 host.innerHTML=panel('MI ESTADO · PAD','<p class="client-muted">Elegí tu estado actual. Cada toque queda registrado y administración verá qué conductor lo informó y cuándo.</p><div class="driver-pad-grid">'+PAD_STATES.map(([key,label])=>'<button class="driver-pad-button '+(current?.status===key?'selected':'')+'" data-pad="'+key+'">'+label+'</button>').join('')+'</div><div class="pad-current">ESTADO ACTUAL: <b>'+esc(current?PAD_STATES.find(x=>x[0]===current.status)?.[1]||current.status:'SIN INFORMAR')+'</b><div class="client-muted">'+(current?'Último aviso: '+new Date(current.created_at).toLocaleString('es-AR'):'Todavía no informaste tu estado.')+'</div></div><label class="pad-note-label">Ubicación o aclaración (opcional)<input id="pad-location" maxlength="160" placeholder="Ej.: Ruta 9, km 500 · Córdoba"></label><div id="pad-feedback" class="client-muted" aria-live="polite"></div>');
 host.querySelectorAll('[data-pad]').forEach(btn=>btn.onclick=async()=>{
   host.querySelectorAll('[data-pad]').forEach(x=>x.disabled=true);
   const {error:err}=await sb.from('westvill_driver_status').insert({driver_id:profile.id,status:btn.dataset.pad,location_label:$('#pad-location')?.value.trim()||null});
   if(err){$('#pad-feedback').textContent='No se pudo informar el estado: '+err.message;host.querySelectorAll('[data-pad]').forEach(x=>x.disabled=false);return;}
   renderDriverPad();
 });
}
async function driverNotifications(){
 const {data,error:err}=await sb.from('westvill_notifications').select('id,title,body,kind,trip_id,read_at,created_at').eq('user_id',profile.id).order('created_at',{ascending:false}).limit(15);
 if(err)throw err;
 return data||[];
}
function notificationMarkup(items,trips=[]){
 const tripList=Array.isArray(trips)?trips:[];
 const tripById=new Map(tripList.map(t=>[t.id,t]));
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 const groups=[],byTrip=new Map();
 (items||[]).forEach(n=>{
  let trip=n.trip_id?tripById.get(n.trip_id):null;
  if(!trip&&!n.trip_id){
   const body=norm(n.body);
   trip=tripList.find(t=>body.includes(norm(t.origin)+' → '+norm(t.destination)))||null;
  }
  const key=n.trip_id||(trip?.id)||null;
  if(key){
   let group=byTrip.get(key);
   if(!group){group={trip:trip||tripById.get(key)||null,items:[]};byTrip.set(key,group);groups.push(group);}
   if(!group.trip&&trip)group.trip=trip;
   group.items.push(n);
  }else groups.push({trip:null,items:[n]});
 });
 groups.forEach(group=>group.items.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)));
 groups.sort((a,b)=>new Date(b.items[0]?.created_at||0)-new Date(a.items[0]?.created_at||0));
 const cards=groups.map(group=>{
  const latest=group.items[0],unread=group.items.some(n=>!n.read_at);
  const heading=group.trip?esc(group.trip.origin)+' → '+esc(group.trip.destination):esc(latest.title||'Aviso');
  const details=group.items.map(n=>'<div style="margin-top:5px"><b>'+esc(n.title||'Actualización')+'</b>'+(n.body?': '+esc(n.body):'')+'</div>').join('');
  const count=group.items.length>1?'<div class="client-muted" style="margin-top:7px">'+group.items.length+' actualizaciones de este viaje</div>':'';
  const viewTrip=group.items.some(n=>n.kind==='trip_assigned')?'<button class="btn secondary" data-open-trip>Ver mis viajes</button>':'';
  return '<article class="client-row notice-row"><b>'+heading+'</b>'+details+count+'<div class="client-muted" style="margin-top:8px">'+new Date(latest.created_at).toLocaleString('es-AR')+(unread?' · NUEVO':' · VISTO')+'</div>'+viewTrip+'</article>';
 }).join('');
 return panel('Avisos de administración',cards||'<p class="client-muted">No tenés avisos nuevos.</p>');
}
let schoolCalendarOffset=0,schoolSelectedDates=new Set(),schoolEditingRequestId=null,schoolSelectedDestinations={};
async function renderSchoolPasses(page){
 const {data:passes,error:passError}=await sb.from('westvill_school_passes').select('*').eq('passenger_id',profile.id).order('created_at',{ascending:false});
 if(passError)throw passError;
 const {data:requests,error:reqError}=await sb.from('westvill_requests').select('*').eq('passenger_id',profile.id).not('school_pass_id','is',null).order('travel_at',{ascending:true});
 if(reqError)throw reqError;
 const booked=requests||[],allPasses=passes||[];
 const completedStatuses=new Set(['completada','completado','finalizada','finalizado']);
 const counts=Object.fromEntries(allPasses.map(p=>[p.id,booked.filter(r=>r.school_pass_id===p.id&&completedStatuses.has(String(r.status||'').toLowerCase())).length]));
 const requestCounts=Object.fromEntries(allPasses.map(p=>[p.id,booked.filter(r=>r.school_pass_id===p.id).length]));
 const active=allPasses.find(p=>(counts[p.id]||0)<Number(p.trips_included||8))||null;
 const editing=booked.find(r=>r.id===schoolEditingRequestId)||null;
 const now=new Date(),month=new Date(now.getFullYear(),now.getMonth()+schoolCalendarOffset,1),year=month.getFullYear(),monthIndex=month.getMonth();
 const monthName=month.toLocaleDateString('es-AR',{month:'long',year:'numeric'});
 const firstOffset=(month.getDay()+6)%7,daysInMonth=new Date(year,monthIndex+1,0).getDate();
 const today=new Date();today.setHours(0,0,0,0);
 const reserved=new Set(booked.filter(r=>r.id!==schoolEditingRequestId).map(r=>String(r.travel_at||'').slice(0,10)));
 const cells=[];
 for(let i=0;i<firstOffset;i++)cells.push('<span></span>');
 for(let day=1;day<=daysInMonth;day++){
  const dateKey=year+'-'+String(monthIndex+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const date=new Date(year,monthIndex,day);date.setHours(0,0,0,0);
  const isPast=date<today,used=reserved.has(dateKey),selected=schoolSelectedDates.has(dateKey);
  const disabled=isPast||used;
  cells.push('<button type="button" class="school-day" data-school-day="'+dateKey+'" '+(disabled?'disabled':'')+' style="min-height:46px;border-radius:12px;border:2px solid '+(selected?'#1677b8':used?'#20a36b':'#9fc8df')+';background:'+(selected?'#1677b8':used?'#d7f5e6':isPast?'#e5edf2':'#e9f6ff')+';color:'+(selected?'#fff':used?'#176b48':isPast?'#8798a5':'#123d5a')+';font-weight:800;opacity:'+(isPast?'.45':'1')+'">'+day+(selected?'<small style="display:block;font-size:9px">ELEGIDO</small>':used?'<small style="display:block;font-size:9px">RESERVADO</small>':'')+'</button>');
 }
 const progress=active?(counts[active.id]||0):0;
 const included=active?Math.max(1,Number(active.trips_included||8)):8;
 const completed=active?Math.min(included,progress):0;
 const remaining=active?Math.max(0,included-completed):0;
 const greetingName=String(profile.display_name||profile.username||'').trim().split(/\\s+/)[0]||'';
 const progressSegments=Array.from({length:included},(_,i)=>'<span style="display:block;flex:1;height:7px;border-radius:9px;background:'+(i<completed?'#2699c7':'#b9d9e8')+'"></span>').join('');
 const packageSummary=active?'<div class="school-pass-summary"><div style="font-size:19px;font-weight:900">¡Hola '+esc(greetingName)+'! ☺️</div><div style="font-size:15px;margin:3px 0 13px">¡Que tengas un hermoso día!</div><div style="font-size:18px;font-weight:900">Te quedan '+remaining+' de '+included+' viajes</div><div style="display:flex;gap:4px;margin:9px 0 12px">'+progressSegments+'</div><div style="font-size:13px">Tu abono escolar está activo. Elegí en el calendario el día que necesitás viajar.</div><div style="margin-top:10px;font-size:13px">Origen: '+esc(active.origin)+'<br>Escuela: '+esc(active.destination)+'<br>Pago: '+(active.payment_status==='pagado'?'registrado':'a coordinar con Administración')+'</div>'+(remaining===0?'<div style="margin-top:10px;font-weight:800">Ya utilizaste todos los viajes de este abono. Contactá a Administración para renovarlo.</div>':'')+'</div>':'<div class="school-pass-summary"><div style="font-size:19px;font-weight:900">¡Hola '+esc(greetingName)+'! ☺️</div><div style="font-size:15px;margin:3px 0 12px">¡Que tengas un hermoso día!</div><b>NUEVO ABONO ESCOLAR</b><div style="font-size:22px;font-weight:900;margin:5px 0">$64.000 · 8 viajes mínimos</div><p style="margin:0">Completá tu domicilio y el destino escolar. Después elegí las fechas y enviá la solicitud.</p></div>';
 const ownRequests=booked.filter(r=>!active||r.school_pass_id===active.id);
 const requestList=ownRequests.map(r=>'<article class="client-row"><b>VIAJE ESCOLAR · '+new Date(r.travel_at).toLocaleDateString('es-AR')+'</b><div class="client-muted">'+esc(r.origin)+' → '+esc(r.destination)+' · 07:15</div><div class="client-muted">Estado: '+esc(r.status)+'</div><div class="btn-row"><button class="btn secondary" type="button" data-school-edit="'+r.id+'">EDITAR</button><button class="btn secondary" type="button" data-school-delete="'+r.id+'">ELIMINAR</button></div></article>').join('');
 page.innerHTML=panel('Abonos escolares','<p class="client-muted">Marcá las fechas. Cada fecha exige completar nuevamente el lugar de salida y el lugar de destino. Los datos de viajes anteriores no se reutilizan. Nada se envía hasta tocar el botón de envío.</p>'+packageSummary+'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0"><button class="btn secondary" id="school-prev" type="button">‹</button><b style="text-transform:capitalize;color:var(--text)">'+esc(monthName)+'</b><button class="btn secondary" id="school-next" type="button">›</button></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;text-align:center;margin-bottom:6px;color:var(--muted);font-size:12px;font-weight:800"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">'+cells.join('')+'</div><p class="client-muted" style="margin-top:12px">Azul: seleccionado. Verde: ya reservado. Tocá nuevamente un día azul para desmarcarlo.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">'+(editing?'<button class="btn" id="school-send" type="button">GUARDAR CAMBIOS</button><button class="btn secondary" id="school-cancel-edit" type="button">CANCELAR EDICIÓN</button>':'<button class="btn" id="school-send" type="button">ENVIAR SOLICITUD DE VIAJE</button>')+'</div>')+panel('Mis solicitudes de abono',requestList||'<p class="client-muted">Todavía no enviaste fechas. Elegí los días en el calendario y pulsá ENVIAR SOLICITUD DE VIAJE.</p>')+panel('Mis abonos anteriores',allPasses.length?allPasses.map(p=>'<article class="client-row"><b>ABONO ESCOLAR · $64.000</b><div class="client-muted">'+esc(p.origin)+' → '+esc(p.destination)+'</div><div class="client-muted">'+(counts[p.id]||0)+' de '+Number(p.trips_included||8)+' viajes completados · '+(p.payment_status==='pagado'?'PAGO REGISTRADO':'PAGO A COORDINAR')+'</div></article>').join(''):'<p class="client-muted">Todavía no tenés abonos escolares.</p>');
 $('#school-prev').onclick=()=>{schoolCalendarOffset--;renderSchoolPasses(page);};
 $('#school-next').onclick=()=>{schoolCalendarOffset++;renderSchoolPasses(page);};
 page.querySelectorAll('[data-school-day]').forEach(btn=>btn.onclick=()=>{const d=btn.dataset.schoolDay;if(schoolSelectedDates.has(d)){schoolSelectedDates.delete(d);delete schoolSelectedDestinations[d];}else{if(schoolEditingRequestId){schoolSelectedDates.clear();schoolSelectedDestinations={};}schoolSelectedDates.add(d);schoolSelectedDestinations[d]=schoolEditingRequestId?{origin:editing?.origin||'',destination:editing?.destination||''}:{origin:'',destination:''};}renderSchoolPasses(page);});
 const routeEditor=[...schoolSelectedDates].sort().map(d=>{const v=schoolSelectedDestinations[d]||{};return '<section style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0;padding:12px;border:1px solid #9fc8df;border-radius:12px;background:#f2f9fd;color:#123d5a"><b style="grid-column:1/-1">DATOS DEL VIAJE · '+new Date(d+'T12:00:00').toLocaleDateString('es-AR')+'</b><label>LUGAR DE SALIDA<input data-school-origin="'+d+'" required maxlength="180" value="'+esc(v.origin||'')+'" placeholder="Localidad, calle y número" style="display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #9fc8df;border-radius:8px;color:#123d5a;background:#fff"></label><label>LUGAR DE DESTINO<input data-school-destination="'+d+'" required maxlength="180" value="'+esc(v.destination||'')+'" placeholder="Pueblo, calle, número o lugar" style="display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #9fc8df;border-radius:8px;color:#123d5a;background:#fff"></label><small style="grid-column:1/-1">Completá los dos lugares para esta fecha. Podés usar direcciones distintas en cada viaje.</small></section>';}).join('');
 const calendarText=page.querySelector('#school-send')?.parentElement;
 if(calendarText&&routeEditor){const wrap=document.createElement('div');wrap.id='school-routes';wrap.innerHTML='<h3 style="margin:14px 0 6px">Salida y destino de cada fecha</h3>'+routeEditor;calendarText.parentElement.insertBefore(wrap,calendarText);}
 page.querySelectorAll('[data-school-origin]').forEach(input=>input.oninput=()=>{const d=input.dataset.schoolOrigin;schoolSelectedDestinations[d]={...(schoolSelectedDestinations[d]||{}),origin:input.value};});page.querySelectorAll('[data-school-destination]').forEach(input=>input.oninput=()=>{const d=input.dataset.schoolDestination;schoolSelectedDestinations[d]={...(schoolSelectedDestinations[d]||{}),destination:input.value};});
 $('#school-cancel-edit')?.addEventListener('click',()=>{schoolEditingRequestId=null;schoolSelectedDates.clear();schoolSelectedDestinations={};renderSchoolPasses(page);});
 $('#school-send').onclick=async()=>{
  if(!schoolSelectedDates.size){alert('Primero seleccioná al menos un día en el calendario.');return;} for(const d of schoolSelectedDates){const route=schoolSelectedDestinations[d]||{};if(!String(route.origin||'').trim()){alert('Completá el lugar de salida de cada fecha.');return;}if(!String(route.destination||'').trim()){alert('Completá el lugar de destino de cada fecha.');return;}}
  const send=$('#school-send');send.disabled=true;send.textContent='ENVIANDO…';
  try{
   let pass=active;
   const chosen=[...schoolSelectedDates].sort();
   if(!editing&&!pass){const first=schoolSelectedDestinations[chosen[0]]||{};const origin=String(first.origin||'').trim(),destination=String(first.destination||'').trim();const {data,error}=await sb.from('westvill_school_passes').insert({passenger_id:profile.id,origin,destination,trips_included:8,price_per_trip:8000}).select('*').single();if(error)throw error;pass=data;}
   if(editing){const nextDate=chosen[0];if(reserved.has(nextDate))throw new Error('Ese día ya está reservado. Elegí otra fecha.');const travelAt=new Date(nextDate+'T07:15:00-03:00').toISOString();const route=schoolSelectedDestinations[nextDate]||{};const origin=String(route.origin||'').trim(),destination=String(route.destination||'').trim();const {error}=await sb.from('westvill_requests').update({travel_at:travelAt,origin,destination}).eq('id',editing.id).eq('passenger_id',profile.id);if(error)throw error;alert('Fecha del viaje escolar actualizada.');schoolEditingRequestId=null;schoolSelectedDates.clear();}
   else{if((requestCounts[pass?.id]||0)+chosen.length>Number(pass?.trips_included||8))throw new Error('Este abono permite hasta 8 viajes. Quitá alguna fecha antes de enviar.');for(const dateKey of chosen){if(reserved.has(dateKey))throw new Error('La fecha '+dateKey+' ya está reservada.');}const note='VIAJE ESCOLAR · ABONO DE 8 VIAJES · $64.000 · PAGO A COORDINAR CON ADMINISTRACIÓN.';const rows=chosen.map(dateKey=>({passenger_id:profile.id,origin:String(schoolSelectedDestinations[dateKey].origin||'').trim(),destination:String(schoolSelectedDestinations[dateKey].destination||'').trim(),travel_at:new Date(dateKey+'T07:15:00-03:00').toISOString(),passengers:1,notes:note,school_pass_id:pass.id}));const {error}=await sb.from('westvill_requests').insert(rows);if(error)throw error;alert(chosen.length===1?'SOLICITUD DE VIAJE ESCOLAR ENVIADA. Administración ya la recibió.':'SOLICITUDES DE VIAJES ESCOLARES ENVIADAS. Administración ya las recibió.');schoolSelectedDates.clear();schoolSelectedDestinations={};}
   renderSchoolPasses(page);
  }catch(e){alert('No se pudo completar: '+e.message);send.disabled=false;send.textContent=editing?'GUARDAR CAMBIOS':'ENVIAR SOLICITUD DE VIAJE';}
 };
 page.querySelectorAll('[data-school-edit]').forEach(btn=>btn.onclick=()=>{schoolEditingRequestId=btn.dataset.schoolEdit;schoolSelectedDates.clear();schoolSelectedDestinations={};const item=booked.find(r=>r.id===schoolEditingRequestId);if(item){const d=new Date(item.travel_at);const current=new Date();schoolCalendarOffset=(d.getFullYear()-current.getFullYear())*12+d.getMonth()-current.getMonth();const dkey=String(item.travel_at||'').slice(0,10);schoolSelectedDates.add(dkey);schoolSelectedDestinations[dkey]={origin:item.origin||'',destination:item.destination||''};}renderSchoolPasses(page);});
 page.querySelectorAll('[data-school-delete]').forEach(btn=>btn.onclick=async()=>{const item=booked.find(r=>r.id===btn.dataset.schoolDelete);if(!item)return;if(!confirm('¿Eliminar esta solicitud de viaje escolar? También dejará de aparecer en Administración.'))return;btn.disabled=true;const {error}=await sb.from('westvill_requests').delete().eq('id',item.id).eq('passenger_id',profile.id);if(error){alert('No se pudo eliminar: '+error.message);btn.disabled=false;return;}if(schoolEditingRequestId===item.id)schoolEditingRequestId=null;schoolSelectedDates.clear();schoolSelectedDestinations={};alert('Solicitud eliminada.');renderSchoolPasses(page);});
}


async function renderPassengerCalculator(page){
 if(!['admin','conductor'].includes(profile?.role)){page.innerHTML=panel('Calculadora de viajes','<p class="client-muted">No tenés permisos para acceder a esta herramienta.</p>');return;}
 const {data:config,error}=await sb.from('westvill_tariff_config').select('price_per_km_one_way,price_per_km_round_trip,wait_hour_price,free_wait_hours').eq('id',1).single();
 if(error){page.innerHTML=panel('Calculadora de viajes','<p class="client-muted">No pudimos cargar el tarifario. Intentá nuevamente en unos instantes.</p>');return;}
 let oneWayPrice=Number(config.price_per_km_one_way||0),roundTripPrice=Number(config.price_per_km_round_trip||0),waitPrice=Number(config.wait_hour_price||10000),freeWaitHours=Number(config.free_wait_hours??1);
 const currency=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(Number(n||0));
 const refreshTariff=async()=>{
  const {data,error}=await sb.from('westvill_tariff_config').select('price_per_km_one_way,price_per_km_round_trip,wait_hour_price,free_wait_hours').eq('id',1).single();
  if(error)throw error;
  if(!data)throw new Error('Administración todavía no configuró el tarifario.');
  oneWayPrice=Number(data.price_per_km_one_way||0);
  roundTripPrice=Number(data.price_per_km_round_trip||0);
  waitPrice=Number(data.wait_hour_price??10000);
  freeWaitHours=Number(data.free_wait_hours??1);
  const note=$('.fare-wait-note');
  if(note)note.innerHTML='<span>✨ '+(freeWaitHours===1?'Primera hora incluida':'Horas incluidas: '+freeWaitHours)+'</span><b>Desde la hora adicional: '+currency(waitPrice)+' por hora</b>';
  footnote.textContent='Tarifa solo ida: '+currency(oneWayPrice)+' por km · Ida y vuelta: '+currency(roundTripPrice)+' por km.';
 };

 page.innerHTML='<section class="fare-calculator"><div class="fare-hero"><span class="fare-kicker">WEST-VILL · VIAJÁ TRANQUILO</span><h2>Calculá tu viaje</h2><p>Elegí solo ida o ida y vuelta. El cálculo usa la tarifa correspondiente definida por Administración.</p><span class="fare-hero-mark" role="img" aria-label="Auto rojo">🚗</span></div><div class="fare-calc-fields"><label class="fare-field"><span>📍 DISTANCIA DE IDA</span><div class="fare-input-wrap"><input id="fare-km" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ej.: 60" aria-label="Distancia de ida en kilómetros"><b>KM</b></div></label><label class="fare-field"><span>🔁 TIPO DE RECORRIDO</span><select id="fare-trip-type"><option value="one_way">Solo ida</option><option value="round_trip">Ida y vuelta (regreso dentro de 1 hora)</option></select></label><label class="fare-field"><span>⏱ HORAS TOTALES DE ESPERA</span><input id="fare-wait-hours" type="number" min="0" max="24" step="1" value="0"></label></div><button id="fare-calculate" class="btn" type="button" style="display:block;width:100%;margin:14px 0;padding:16px;font-weight:800;font-size:16px">CALCULAR PRECIO</button><div class="fare-wait-note"><span>✨ Primera hora incluida en ida y vuelta</span><b>Desde la segunda hora: '+currency(waitPrice)+' por hora adicional</b></div><div class="fare-output" id="fare-output" aria-live="polite" hidden></div><p class="fare-footnote" id="fare-footnote">Tarifa solo ida: '+currency(oneWayPrice)+' por km · Ida y vuelta: '+currency(roundTripPrice)+' por km.</p></section>';
 const kmInput=$('#fare-km'),typeInput=$('#fare-trip-type'),waitInput=$('#fare-wait-hours'),output=$('#fare-output'),footnote=$('#fare-footnote');
 const update=()=>{
  const raw=String(kmInput.value??'').trim(),normalized=raw.replace(',','.'),km=/^\d+(?:\.\d{1,2})?$/.test(normalized)?Number(normalized):NaN,wait=Number(waitInput.value),isRoundTrip=typeInput.value==='round_trip',rate=isRoundTrip?roundTripPrice:oneWayPrice;
  footnote.textContent='Tarifa seleccionada: '+currency(rate)+' por km '+(isRoundTrip?'sobre los kilómetros totales de ida y vuelta.':'de ida.');
  output.hidden=false;if(!Number.isFinite(km)||km<=0){output.innerHTML='<span class="fare-output-label">REVISÁ LA DISTANCIA</span><strong>Ingresá los kilómetros de ida</strong>';return;}
  if(!(rate>0)){output.innerHTML='<span class="fare-output-label">TARIFA PENDIENTE</span><strong>Consultá con Administración</strong><small>El precio de este recorrido todavía no fue configurado.</small>';return;}
  if(!Number.isInteger(wait)||wait<0||wait>24){output.innerHTML='<span class="fare-output-label">REVISÁ LA ESPERA</span><strong>Ingresá horas totales enteras</strong><small>La primera hora está incluida en ida y vuelta.</small>';return;}
  const chargedKm=km*(isRoundTrip?2:1),base=chargedKm*rate,billableWait=Math.max(0,wait-freeWaitHours),extra=billableWait*waitPrice,total=base+extra;
  output.innerHTML='<span class="fare-output-label">TU PRECIO ESTIMADO</span><strong class="fare-total">'+currency(total)+'</strong><div class="fare-breakdown"><span>'+km.toLocaleString('es-AR')+' km de ida · '+(isRoundTrip?'Ida y vuelta ('+chargedKm.toLocaleString('es-AR')+' km totales)':'Solo ida')+'</span><b>'+currency(base)+'</b>'+(wait?'<span>'+wait+' hora(s) de espera ('+billableWait+' cobrable(s))</span><b>'+currency(extra)+'</b>':'')+'</div>'+(isRoundTrip&&wait>4?'<small style="display:block;margin-top:10px">⚠️ Con más de 4 horas de espera, conviene solicitar un nuevo viaje cuando estés listo para regresar.</small>':'')+'<small>'+currency(rate)+' por km · Tarifa configurada por Administración</small>';
 };
 const calculateButton=$('#fare-calculate');calculateButton.addEventListener('click',async event=>{event.preventDefault();calculateButton.disabled=true;calculateButton.textContent='ACTUALIZANDO TARIFARIO…';try{await refreshTariff();update();calculateButton.textContent='CALCULAR PRECIO';output.scrollIntoView({behavior:'smooth',block:'center'});}catch(err){output.hidden=false;output.innerHTML='<span class="fare-output-label">NO SE PUDO CALCULAR</span><strong>Revisá la conexión</strong><small>'+esc(err?.message||'No pudimos actualizar el tarifario de Administración.')+'</small>';calculateButton.textContent='REINTENTAR CÁLCULO';}finally{calculateButton.disabled=false;}});
}
window.wvRenderFareCalculator=async function(host){
 if(!host||!['admin','conductor'].includes(profile?.role))throw new Error('Acceso no autorizado a la calculadora de viajes.');
 await renderPassengerCalculator(host);
};
let wvClientRenderBusy=false,wvClientPendingRender=null;
function clientTab(tab){
 activeTab=tab;
 if(wvClientRenderBusy){
  return new Promise(resolve=>{
   if(wvClientPendingRender){wvClientPendingRender.resolvers.push(resolve);wvClientPendingRender.tab=tab;}
   else wvClientPendingRender={tab,resolvers:[resolve]};
  });
 }
 wvClientRenderBusy=true;
 return (async()=>{
  let current={tab,resolvers:[]},result;
  while(current){
   try{result=await renderClientTab(current.tab);}catch(error){console.error('Navegación WEST-VILL:',error);}
   current.resolvers.forEach(resolve=>resolve(result));
   current=wvClientPendingRender;
   wvClientPendingRender=null;
  }
  wvClientRenderBusy=false;
  return result;
 })();
}

function wvRatingTagLabel(tag,rating){const high=Number(rating)>=4,map={trato:high?'Amabilidad':'Trato',conduccion:high?'Conducción segura':'Conducción',puntualidad:'Puntualidad',limpieza:high?'Vehículo limpio':'Limpieza',comunicacion:high?'Buena comunicación':'Comunicación'};return map[tag]||tag;}
function wvRatingStars(value,size=19){
 const n=Math.max(0,Math.min(5,Number(value)||0));
 return '<span class="wv-rating-stars-display" aria-label="'+n.toFixed(1).replace('.',',')+' de 5 estrellas">'+Array.from({length:5},(_,i)=>{const fill=Math.max(0,Math.min(1,n-i));return '<span class="wv-rating-star" style="font-size:'+size+'px;background:linear-gradient(90deg,#ffd21c '+(fill*100)+'%,#536274 '+(fill*100)+'%);-webkit-background-clip:text;background-clip:text;color:transparent">★</span>';}).join('')+'</span>';
}
function wvRatingSummaryHtml(summary){
 if(!summary||!Number(summary.rating_count))return '<span class="client-muted">Todavía sin calificaciones</span>';
 const avg=Number(summary.average_rating);
 return '<span class="wv-rating-summary">'+wvRatingStars(avg,19)+' <b>'+avg.toFixed(1).replace('.',',')+'</b> <small>('+Number(summary.rating_count)+' reseñas)</small></span>';
}
async function renderDriverRatingCard(){
 const host=$('#client-page');if(!host||profile?.role!=='conductor')return;
 const [{data:summary,error:summaryError},{data:reviews,error:reviewsError}]=await Promise.all([
  sb.from('westvill_driver_rating_summary').select('average_rating,rating_count').eq('driver_id',profile.id).maybeSingle(),
  sb.from('westvill_driver_ratings').select('rating,tags,comment,created_at').eq('driver_id',profile.id).neq('comment','').order('created_at',{ascending:false}).limit(8)
 ]);
 if(summaryError)throw summaryError;if(reviewsError)throw reviewsError;
 const recent=(reviews||[]).map(r=>'<article class="wv-rating-review"><div>'+wvRatingStars(r.rating,16)+' <b>'+r.rating+'/5</b></div>'+(r.tags?.length?'<div class="wv-rating-review-tags">'+r.tags.map(t=>'<span>'+esc(wvRatingTagLabel(t,r.rating))+'</span>').join('')+'</div>':'')+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'<small>'+new Date(r.created_at).toLocaleDateString('es-AR')+'</small></article>').join('');
 host.insertAdjacentHTML('beforeend',panel('MI CALIFICACIÓN', '<div class="wv-rating-driver-total">'+(summary?.rating_count?wvRatingStars(summary.average_rating,25)+'<strong>'+Number(summary.average_rating).toFixed(1).replace('.',',')+'</strong><span>de 5 · '+Number(summary.rating_count)+' reseñas</span>':'<span class="client-muted">Todavía no recibiste calificaciones.</span>')+'</div>'+(recent?'<h3 class="wv-rating-section-title">Opiniones recientes de pasajeros</h3>'+recent:'<p class="client-muted">Cuando un pasajero deje una reseña, aparecerá acá de forma anónima.</p>')));
}
async function renderClientTab(tab){activeTab=tab;document.querySelectorAll('[data-client-tab]').forEach(b=>b.classList.toggle('active',b.dataset.clientTab===tab));const page=$('#client-page');page.innerHTML=panel('Cargando…','<span class="client-muted">Conectando con WEST-VILL.</span>');try{
 if(tab==='calculadora'&&profile.role==='conductor'){await renderPassengerCalculator(page);}
 if(tab==='pad'&&profile.role==='conductor'){await renderDriverPad();}
 if(tab==='inicio'){const isPassenger=profile.role==='pasajero';page.innerHTML=(['conductor','pasajero'].includes(profile.role)?panel(profile.role==='conductor'?'Notificaciones de viajes':'Avisos importantes','<p class="client-muted" id="wv-push-status">Activá las alertas para recibir avisos importantes de viajes y mensajes aunque la aplicación esté cerrada.</p><div class="btn-row"><button class="btn" id="wv-push-enable" type="button">ACTIVAR NOTIFICACIONES</button><button class="btn secondary" id="wv-sound-preview" type="button">ESCUCHAR Y SELECCIONAR SONIDO</button></div>'):'')+panel(isPassenger?'¿Qué necesitás hacer?':'Todo en un mismo lugar',isPassenger?'<p class="client-muted">Consultá el estado de tus viajes y hablá directamente con administración. Los avisos de cada movimiento no se acumulan en esta pantalla.</p><div class="btn-row"><button class="btn" data-jump="viajes">Ver mis viajes</button><button class="btn secondary" data-jump="mensajes">Abrir mensajes</button><button class="btn secondary" data-jump="solicitudes">Solicitar viaje</button></div>':'<p class="client-muted">Tus viajes, solicitudes y mensajes funcionan dentro de WEST-VILL. No necesitás WhatsApp ni otra aplicación.</p><div class="btn-row"><button class="btn" data-jump="viajes">Ver mis viajes</button><button class="btn secondary" data-jump="mensajes">Abrir mensajes</button></div>');page.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>clientTab(b.dataset.jump));const pushBtn=$('#wv-push-enable');if(pushBtn){pushBtn.onclick=activateDriverPush;syncPushActivation();}const soundBtn=$('#wv-sound-preview');if(soundBtn)soundBtn.onclick=()=>window.wvSelectAndPreviewSound?.();}
 if(tab==='solicitudes'){
 const {data}=await sb.from('westvill_requests').select('*').eq('passenger_id',profile.id).order('created_at',{ascending:false}).limit(30);
 const visibleRequests=(data||[]).filter(x=>!['completada','completado','finalizada','finalizado'].includes(String(x.status||'').toLowerCase()));
 const cards=visibleRequests.map(x=>{
  let decision='';
  if(x.quote_status==='enviada')decision='<div class="quote-choice" style="margin-top:12px;padding:14px;border-radius:14px;background:#10283a;border:1px solid #28516c"><b>Propuesta de administración</b><p>'+Number(x.quote_km||0)+' km · '+Number(x.quote_minutes||0)+' minutos</p><h2 style="margin:6px 0">$ '+Number(x.quote_price||0).toLocaleString('es-AR')+'</h2><div class="btn-row"><button class="btn" data-quote-accept="'+x.id+'">ACEPTAR</button><button class="btn secondary" data-quote-pause="'+x.id+'">POR AHORA NO</button><button class="btn secondary" data-quote-consult="'+x.id+'">VOY A CONSULTAR</button></div></div>';
  else if(x.quote_status==='pausada')decision='<p style="color:#8bdcff;background:#10283a;padding:12px;border-radius:12px">¡Muchas gracias por su consulta! 🩵</p>';
  else if(x.quote_status==='consulta')decision='<div style="color:#fff;background:#8d2028;padding:12px;border-radius:12px"><b>ATENCIÓN</b><p>Recuerde que los conductores podrían no estar disponibles, en los próximos minutos. Disculpe las molestias ocasionadas. ¡Muchas gracias! 😊</p><button class="btn" data-quote-chat="'+x.id+'">CONSULTAR CON ADMINISTRACIÓN</button></div>';
  else if(x.quote_status==='aceptada')decision='<p class="client-muted">Cotización aceptada. Coordiná el pago con administración por el chat.</p><button class="btn" data-quote-chat="'+x.id+'">ABRIR CHAT CON ADMINISTRACIÓN</button>';
   let followup='';if(x.admin_decision==='rechazado'){followup=x.passenger_followup==='ninguna'?'<div style="margin-top:12px;padding:14px;border-radius:12px;background:#10283a;border:1px solid #8d2028"><b>Administración te avisó que todos los conductores están en viaje.</b><p>Te vamos a volver a escribir en unos minutos. No necesitás solicitar el viaje nuevamente.</p><div class="btn-row"><button class="btn" data-followup-mobile="'+x.id+'">YA CONSEGUÍ MÓVIL, MUCHAS GRACIAS</button><button class="btn secondary" data-followup-wait="'+x.id+'">NO HAY PROBLEMA, ESPERO</button></div></div>':(x.passenger_followup==='movil_conseguido'?'<p class="client-muted">Informaste que ya conseguiste móvil. ¡Gracias por avisarnos!</p>':'<p class="client-muted">Confirmaste que podés esperar. Administración ya recibió tu respuesta.</p>');}else if(x.admin_decision==='tomado')followup='<p class="client-muted" style="color:#20bd78">✓ Administración tomó tu viaje. Podés coordinar directamente por el chat.</p><button class="btn" data-admin-chat="'+x.id+'">ABRIR CHAT CON ADMINISTRACIÓN</button>';
   return '<div class="client-row"><b>'+esc(x.origin)+' → '+esc(x.destination)+'</b><div class="client-muted">'+esc(x.status)+' · '+new Date(x.created_at).toLocaleString('es-AR')+(x.school_pass_id&&x.travel_at?' · VIAJE ESCOLAR: '+new Date(x.travel_at).toLocaleString('es-AR'):'')+'</div>'+decision+followup+'</div>';
 }).join('');
 page.innerHTML=panel('Solicitar un viaje','<form id="request-form" class="client-form"><label>Origen · punto de referencia<input name="origin" required maxlength="120" placeholder="Ej.: Terminal de Etruria, Plaza central o San Martín 123"></label><label>Destino<input name="destination" required maxlength="120"></label><label>Fecha y hora<input name="travel_at" type="datetime-local"></label><label>Cantidad de pasajeros<input name="passengers" type="number" min="1" max="20" value="1" required></label><label style="grid-column:1/-1">Aclaraciones<textarea name="notes" maxlength="1000"></textarea></label><button class="btn" type="submit">Enviar solicitud</button></form>')+panel('Mis solicitudes',cards||'<p class="client-muted">Todavía no enviaste solicitudes.</p>');
 $('#request-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),origin=String(fd.get('origin')||'').trim(),submitBtn=form.querySelector('button[type=submit]');if(!origin){alert('Ingresá un punto de referencia para el origen. Por ejemplo: Terminal de Etruria.');return;}if(submitBtn.disabled)return;submitBtn.disabled=true;submitBtn.textContent='ENVIANDO…';try{const {data:created,error:err}=await sb.from('westvill_requests').insert({passenger_id:profile.id,origin,destination:fd.get('destination'),travel_at:fd.get('travel_at')?new Date(fd.get('travel_at')).toISOString():null,passengers:Number(fd.get('passengers')),notes:fd.get('notes')}).select('id').single();if(err)throw err;try{await sendWestVillPush({request_id:created.id});}catch(pushErr){console.warn('Aviso push a administración pendiente:',pushErr);}form.reset();submitBtn.textContent='SOLICITUD ENVIADA ✓';submitBtn.setAttribute('aria-label','Solicitud enviada correctamente');}catch(err){alert('No se pudo confirmar el envío: '+(err?.message||'Revisá tu conexión e intentá nuevamente.'));submitBtn.disabled=false;submitBtn.textContent='ENVIAR SOLICITUD';}};
 page.querySelectorAll('[data-quote-accept],[data-quote-pause],[data-quote-consult]').forEach(btn=>btn.onclick=async()=>{
  const id=btn.dataset.quoteAccept||btn.dataset.quotePause||btn.dataset.quoteConsult;
  const decision=btn.dataset.quoteAccept?'aceptar':btn.dataset.quotePause?'por_ahora_no':'consultar';
  const {data,error:err}=await sb.rpc('westvill_passenger_quote_decision',{p_request_id:id,p_decision:decision});
  if(err||!data?.ok){alert('No se pudo enviar la respuesta: '+(err?.message||'Intentá nuevamente.'));return;}
  if(decision==='aceptar'){await clientTab('mensajes');page.querySelector('[data-chat-role="admin"]')?.click();const {data:admins}=await sb.from('westvill_profiles').select('id').eq('role','admin').eq('username','sole_villalba99').limit(1);if(admins?.[0]){$('#chat-person').value=admins[0].id;chatTarget=admins[0].id;chatTargetRole='admin';await loadThread();}}
  else clientTab('solicitudes');
 });
 page.querySelectorAll('[data-quote-chat]').forEach(btn=>btn.onclick=async()=>{await clientTab('mensajes');page.querySelector('[data-chat-role="admin"]')?.click();const {data:admins}=await sb.from('westvill_profiles').select('id').eq('role','admin').eq('username','sole_villalba99').limit(1);if(admins?.[0]){$('#chat-person').value=admins[0].id;chatTarget=admins[0].id;await loadThread();}});
  page.querySelectorAll('[data-followup-mobile],[data-followup-wait]').forEach(btn=>btn.onclick=async()=>{const id=btn.dataset.followupMobile||btn.dataset.followupWait,response=btn.dataset.followupMobile?'movil_conseguido':'espero';btn.disabled=true;const {data,error}=await sb.rpc('westvill_passenger_followup',{p_request_id:id,p_response:response});if(error||!data?.ok){alert('No se pudo enviar tu respuesta: '+(error?.message||'Intentá nuevamente.'));btn.disabled=false;return;}alert(response==='movil_conseguido'?'¡Gracias por avisarnos!':'Perfecto, Administración ya sabe que podés esperar.');clientTab('solicitudes');});
  page.querySelectorAll('[data-admin-chat]').forEach(btn=>btn.onclick=async()=>{await clientTab('mensajes');page.querySelector('[data-chat-role="admin"]')?.click();const {data:admins}=await sb.from('westvill_profiles').select('id').eq('role','admin').eq('username','sole_villalba99').limit(1);if(admins?.[0]){$('#chat-person').value=admins[0].id;chatTarget=admins[0].id;await loadThread();}});
 }
 if(tab==='abonos'&&profile.role==='pasajero'){await renderSchoolPasses(page);}
 if(tab==='ingresos'&&profile.role==='conductor'){
 const company=isCompanyDriver(),incomeQuery=sb.from('westvill_income').select('*').order('received_at',{ascending:false}).limit(500),expenseQuery=sb.from('westvill_expenses').select('*').order('spent_at',{ascending:false}).limit(500);if(!company){incomeQuery.eq('driver_id',profile.id);expenseQuery.eq('created_by',profile.id);}
 const [{data:income,error:incomeError},{data:expenses,error:expenseError}]=await Promise.all([incomeQuery,expenseQuery]);
 if(incomeError)throw incomeError;if(expenseError)throw expenseError;
 const earnings=(income||[]).filter(x=>!company||!String(x.description||'').includes('[PAGO_CHOFER:')),outs=expenses||[],earned=earnings.reduce((sum,x)=>sum+Number(x.amount||0),0),spent=outs.reduce((sum,x)=>sum+Number(x.amount||0),0),balance=earned-spent;
 const movements=[...earnings.map(x=>({kind:'income',date:x.received_at,description:x.description,amount:Number(x.amount||0)})),...outs.map(x=>({kind:'expense',date:x.spent_at,description:x.description,amount:Number(x.amount||0)}))].sort((x,y)=>String(y.date).localeCompare(String(x.date)));
 page.innerHTML=panel(company?'Balance general de WEST-VILL':'Resumen de tus viajes','<p class="client-muted">'+(company?'Resumen consolidado de los mismos ingresos y gastos que ve Administración.':'Saldo actualizado con los ingresos y gastos de tu cuenta particular.')+'</p><div class="ledger-summary '+(balance>=0?'ledger-positive':'ledger-negative')+'" style="font-size:30px;padding:20px"><span class="ledger-heading">SALDO FINAL</span><br>'+money(balance)+'</div><div class="metrics ledger-income-metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="metric"><div class="metric-top">INGRESOS</div><div class="metric-value ledger-positive">'+money(earned)+'</div></div><div class="metric"><div class="metric-top">GASTOS</div><div class="metric-value ledger-negative">'+money(spent)+'</div></div><div class="metric"><div class="metric-top ledger-movement-label">MOVIMIENTOS</div><div class="metric-value">'+(earnings.length+outs.length)+'</div></div></div>')+panel('Detalle de movimientos',movements.length?movements.map(x=>'<article class="client-row"><b>'+esc(x.description)+'</b><div class="'+(x.kind==='income'?'ledger-positive':'ledger-negative')+' ledger-amount">'+(x.kind==='income'?'+ ':'− ')+money(x.amount)+'</div><div class="client-muted">'+(x.kind==='income'?'INGRESO':'GASTO')+' · '+new Date(x.date+'T12:00:00').toLocaleDateString('es-AR')+'</div></article>').join(''):'<p class="client-muted">Todavía no hay movimientos registrados.</p>');
 }
 if(tab==='balance'&&profile.role==='conductor'){
  const company=isCompanyDriver(),incomeQuery=sb.from('westvill_income').select('*').order('received_at',{ascending:false}).limit(500),expenseQuery=sb.from('westvill_expenses').select('*').order('spent_at',{ascending:false}).limit(500);if(!company){incomeQuery.eq('driver_id',profile.id);expenseQuery.eq('created_by',profile.id);}
  const [{data:income,error:incomeError},{data:expenses,error:expenseError}]=await Promise.all([incomeQuery,expenseQuery]);
  if(incomeError)throw incomeError;if(expenseError)throw expenseError;
  const ins=(income||[]).filter(x=>!company||!String(x.description||'').includes('[PAGO_CHOFER:')),outs=expenses||[],earned=ins.reduce((s,x)=>s+Number(x.amount||0),0),spent=outs.reduce((s,x)=>s+Number(x.amount||0),0),balance=earned-spent;
  const movements=[...ins.map(x=>({kind:'income',date:x.received_at,description:x.description,amount:Number(x.amount||0)})),...outs.map(x=>({kind:'expense',date:x.spent_at,description:x.description,amount:Number(x.amount||0)}))].sort((x,y)=>String(y.date).localeCompare(String(x.date)));
  page.innerHTML=panel(company?'Balance de WEST-VILL':'Tu balance','<p class="client-muted">'+(company?'Guille W y Administración comparten la misma caja. No se duplica ningún ingreso ni se crea una ganancia particular.':'Saldo actualizado con los ingresos y gastos de tu cuenta particular.')+'</p><div class="ledger-summary '+(balance>=0?'ledger-positive':'ledger-negative')+'" style="font-size:30px;padding:20px">'+(company?'<span class="ledger-heading">SALDO DE LA EMPRESA</span>':'SALDO DISPONIBLE')+'<br>'+money(balance)+'</div><div class="metrics" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="metric"><div class="metric-top">INGRESOS</div><div class="metric-value ledger-positive">'+money(earned)+'</div></div><div class="metric"><div class="metric-top">GASTOS</div><div class="metric-value ledger-negative">'+money(spent)+'</div></div></div>')+panel('Detalle de movimientos',movements.length?movements.map(x=>'<article class="client-row"><b>'+esc(x.description)+'</b><div class="'+(x.kind==='income'?'ledger-positive':'ledger-negative')+' ledger-amount">'+(x.kind==='income'?'+ ':'− ')+money(x.amount)+'</div><div class="client-muted">'+new Date(x.date+'T12:00:00').toLocaleDateString('es-AR')+'</div></article>').join(''):'<p class="client-muted">Todavía no hay movimientos registrados.</p>');
  }
 if(tab==='gastos'&&profile.role==='conductor'){
 const {data,error}=await sb.from('westvill_expenses').select('*').eq('created_by',profile.id).order('spent_at',{ascending:false}).limit(200);
 if(error)throw error;
 const expenses=data||[],total=expenses.reduce((sum,x)=>sum+Number(x.amount||0),0);
 page.innerHTML=panel('Registrar gasto','<form id="driver-expense-form" class="client-form"><label>Concepto<input name="description" required maxlength="140" placeholder="Combustible, peaje, comida…"></label><label>Importe en pesos<input name="amount" type="text" inputmode="numeric" placeholder="Ej.: 12.000" required></label><label>Fecha<input name="date" type="date" required value="'+new Date().toLocaleDateString('en-CA')+'"></label><button class="btn" type="submit">GUARDAR GASTO</button></form>')+panel('Mis gastos','<div class="ledger-summary ledger-negative">− '+money(total)+'</div>'+ (expenses.length?expenses.map(x=>'<article class="client-row"><b>'+esc(x.description)+'</b><div class="ledger-negative ledger-amount">− '+money(x.amount)+'</div><div class="client-muted">'+new Date(x.spent_at+'T12:00:00').toLocaleDateString('es-AR')+'</div><button class="btn secondary" type="button" data-edit-expense="'+x.id+'">EDITAR GASTO</button></article>').join(''):'<p class="client-muted">Todavía no cargaste gastos.</p>'));
 $('#driver-expense-form').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),amount=parseMoneyInput(fd.get('amount')),description=String(fd.get('description')||'').trim();if(!description||!(amount>0)){alert('Ingresá un importe válido. Ejemplo: 12.000.');return;}const button=e.currentTarget.querySelector('button[type=submit]');button.disabled=true;const {error:saveError}=await sb.from('westvill_expenses').insert({description,amount,spent_at:fd.get('date'),created_by:profile.id});if(saveError){alert('No se pudo guardar el gasto: '+saveError.message);button.disabled=false;return;}alert('Gasto guardado. Administración también ya puede verlo.');clientTab('gastos');};
 page.querySelectorAll('[data-edit-expense]').forEach(btn=>btn.onclick=async()=>{const item=expenses.find(x=>x.id===btn.dataset.editExpense);if(!item)return;const description=prompt('Concepto del gasto:',item.description);if(description===null)return;const amountText=prompt('Importe en pesos (ej.: 12.000):',String(item.amount));if(amountText===null)return;const amount=parseMoneyInput(amountText);if(!(amount>0)){alert('Importe inválido. Ejemplo: 12.000.');return;}const spentAt=prompt('Fecha (AAAA-MM-DD):',item.spent_at);if(spentAt===null)return;if(spentAt.length!==10||spentAt[4]!=='-'||spentAt[7]!=='-'){alert('Fecha inválida.');return;}btn.disabled=true;const {error:editError}=await sb.from('westvill_expenses').update({description:description.trim(),amount,spent_at:spentAt}).eq('id',item.id).eq('created_by',profile.id);if(editError){alert('No se pudo editar el gasto: '+editError.message);btn.disabled=false;return;}alert('Gasto actualizado.');clientTab('gastos');});
 }

 if(tab==='viajes'){
  let query=sb.from('westvill_trips').select('*').order('travel_at',{ascending:false}).limit(50);
  query=query.eq(profile.role==='conductor'?'driver_id':'passenger_id',profile.id);
  const {data,error:err}=await query;
  const trips=data||[];
  let ratingsByTrip=new Map(),summariesByDriver=new Map();
  if(profile.role==='pasajero'&&trips.length){
   const tripIds=trips.map(t=>t.id),driverIds=[...new Set(trips.map(t=>t.driver_id).filter(Boolean))];
   const [{data:reviews,error:reviewsError},{data:summaries,error:summariesError}]=await Promise.all([
    sb.from('westvill_driver_ratings').select('trip_id,driver_id,rating,tags,comment,created_at').in('trip_id',tripIds),
    driverIds.length?sb.from('westvill_driver_rating_summary').select('driver_id,average_rating,rating_count').in('driver_id',driverIds):Promise.resolve({data:[],error:null})
   ]);
   if(reviewsError)throw reviewsError;if(summariesError)throw summariesError;
   ratingsByTrip=new Map((reviews||[]).map(r=>[r.trip_id,r]));
   summariesByDriver=new Map((summaries||[]).map(r=>[r.driver_id,r]));
  }
  const cards=trips.map(x=>{
   const duration=Math.max(1,Number(x.quote_minutes||1)),started=x.started_at?Date.parse(x.started_at):0,pct=x.status==='completado'?100:(started?Math.min(100,Math.max(0,(Date.now()-started)/(duration*60000)*100)):0);
   const line='<div style="margin:14px 0;padding:12px;border-radius:12px;background:#102034"><div style="display:flex;direction:ltr;justify-content:space-between;font-size:12px;color:#a9bed0"><b>'+esc(x.origin)+'</b><b>'+esc(x.destination)+'</b></div><div style="direction:ltr;height:8px;background:#425365;border-radius:20px;margin:18px 0;position:relative"><div data-trip-progress="'+x.id+'" data-started="'+(x.started_at||'')+'" data-finished="'+(x.finished_at||'')+'" data-duration="'+duration+'" data-completed="'+(x.status==='completado'?'1':'0')+'" style="height:8px;width:'+pct+'%;background:#20c879;border-radius:20px;transition:width 1s linear"></div><span data-trip-car="'+x.id+'" style="position:absolute;left:'+pct+'%;top:-17px;transform:translateX(-50%);font-size:20px;line-height:20px"><svg viewBox="0 0 64 32" width="36" height="22" aria-label="Auto rojo" role="img" style="display:block;overflow:visible"><path d="M5 18 11 16 17 8Q19 5 24 5H43Q48 5 51 11L55 17 61 20V26H3V21Q3 19 5 18Z" fill="#e32636" stroke="#8f101d" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 9Q22 7 25 7H33V16H15Z" fill="#c9e7f5" stroke="#8f101d" stroke-width="1"/><path d="M36 7H43Q46 7 49 12L52 16H36Z" fill="#c9e7f5" stroke="#8f101d" stroke-width="1"/><path d="M4 20H60" stroke="#ff6670" stroke-width="1.2"/><circle cx="16" cy="25" r="5" fill="#172333" stroke="#aeb9c6" stroke-width="1.5"/><circle cx="16" cy="25" r="2" fill="#d9e1e8"/><circle cx="48" cy="25" r="5" fill="#172333" stroke="#aeb9c6" stroke-width="1.5"/><circle cx="48" cy="25" r="2" fill="#d9e1e8"/></svg></span></div><div style="display:flex;justify-content:space-between;font-size:12px;color:#a9bed0"><span>'+Number(x.quote_km||0)+' km</span><span>'+duration+' min estimados · <b data-trip-countdown="'+x.id+'">'+(started?Math.max(0,Math.ceil((duration*60000-(Date.now()-started))/1000))+' s':'--:--')+'</b></span></div></div>';
   const arrival=x.arrived_at?'<div class="client-muted" style="margin:8px 0;color:#20c879;font-weight:700">✓ LLEGADA REGISTRADA: '+new Date(x.arrived_at).toLocaleTimeString('es-AR',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit'})+'</div>':'';
   let controls='';
   if(profile.role==='conductor'&&x.driver_response==='pendiente')controls='<div class="btn-row"><button class="btn" data-trip-yes="'+x.id+'">ACEPTO EL VIAJE</button><button class="btn secondary" data-trip-no="'+x.id+'">NO PUEDO REALIZARLO</button></div>';
   else if(profile.role==='conductor'&&['programado','confirmado'].includes(x.status))controls='<button class="btn" data-trip-start="'+x.id+'">INICIAR VIAJE</button>';
   else if(profile.role==='conductor'&&x.status==='en_viaje')controls='<button class="btn" data-trip-finish="'+x.id+'">FINALIZAR VIAJE</button>';
   else if(profile.role==='conductor'&&x.status==='finalizacion_pendiente')controls='<div class="client-muted" style="color:#20c879;font-weight:700">✓ VIAJE FINALIZADO · ADMINISTRACIÓN FUE NOTIFICADA</div>';
   else controls='<div class="client-muted">Estado: '+esc(x.status)+'</div>';
   if(profile.role==='pasajero'){
    const summary=summariesByDriver.get(x.driver_id),existing=ratingsByTrip.get(x.id);
    const driverRating=x.driver_id?'<div class="wv-rating-trip-summary"><span>Calificación del conductor</span>'+wvRatingSummaryHtml(summary)+'</div>':'';
    let review='';
    if(x.status==='completado'&&x.driver_id){
     if(existing){
      review='<div class="wv-rating-submitted"><b>✓ Ya calificaste este viaje</b><div>'+wvRatingStars(existing.rating,20)+' <span>'+existing.rating+'/5</span></div>'+(existing.tags?.length?'<small>Aspectos: '+existing.tags.map(t=>esc(wvRatingTagLabel(t,existing.rating))).join(' · ')+'</small>':'')+(existing.comment?'<p>'+esc(existing.comment)+'</p>':'')+'</div>';
     }else{
      review='<form class="wv-rating-form" data-rating-form="'+x.id+'" data-driver="'+x.driver_id+'"><b>¿Cómo fue tu experiencia con el conductor?</b><p class="client-muted">Tu calificación es anónima y ayuda a otros pasajeros.</p><div class="wv-rating-input" role="group" aria-label="Elegí de una a cinco estrellas">'+[1,2,3,4,5].map(n=>'<button type="button" data-rating-value="'+n+'" aria-label="'+n+' estrellas" aria-pressed="false">★</button>').join('')+'</div><input type="hidden" name="rating" value="0"><div class="wv-rating-question" data-rating-question>¿Qué se destacó? (opcional)</div><div class="wv-rating-tags">'+[['trato','Amabilidad'],['conduccion','Conducción segura'],['puntualidad','Puntualidad'],['limpieza','Vehículo limpio'],['comunicacion','Buena comunicación']].map(([key,label])=>'<label><input type="checkbox" name="tags" value="'+key+'"><span>'+label+'</span></label>').join('')+'</div><label class="wv-rating-comment">Comentario (opcional)<textarea name="comment" maxlength="500" rows="2" placeholder="Contanos brevemente cómo fue el viaje…"></textarea></label><button class="btn wv-rating-submit" type="submit">ENVIAR CALIFICACIÓN</button><div class="client-muted wv-rating-feedback" aria-live="polite"></div></form>';
     }
    }
    return '<div class="client-row"><b>'+esc(x.origin)+' → '+esc(x.destination)+'</b><div class="client-muted">'+(x.travel_at?new Date(x.travel_at).toLocaleString('es-AR'):'Fecha a confirmar')+' · '+esc(x.status)+'</div>'+arrival+line+driverRating+review+'</div>';
   }
   return '<div class="client-row"><b>'+esc(x.origin)+' → '+esc(x.destination)+'</b><div class="client-muted">'+(x.travel_at?new Date(x.travel_at).toLocaleString('es-AR'):'Fecha a confirmar')+' · '+esc(x.status)+'</div>'+arrival+line+controls+'</div>';
  }).join('');
  const tripsPanel=panel('Mis viajes',err?'<p class="client-muted">No se pudieron cargar los viajes.</p>':(cards||'<p class="client-muted">Todavía no hay viajes asignados.</p>'));page.innerHTML=tripsPanel;
  page.querySelectorAll('.wv-rating-input').forEach(group=>group.querySelectorAll('[data-rating-value]').forEach(btn=>btn.onclick=()=>{
   const value=Number(btn.dataset.ratingValue),form=group.closest('form');form.querySelector('[name="rating"]').value=String(value);
   group.querySelectorAll('[data-rating-value]').forEach(star=>{const selected=Number(star.dataset.ratingValue)<=value;star.classList.toggle('selected',selected);star.setAttribute('aria-pressed',String(selected));});
   const question=form.querySelector('[data-rating-question]');if(question)question.textContent=value<=3?'¿Qué podríamos mejorar? (opcional)':'¿Qué se destacó? (opcional)';
   const tags=form.querySelector('.wv-rating-tags');if(tags){const labels=value<=3?['Trato','Conducción','Puntualidad','Limpieza','Comunicación']:['Amabilidad','Conducción segura','Puntualidad','Vehículo limpio','Buena comunicación'];tags.querySelectorAll('label span').forEach((span,i)=>span.textContent=labels[i]);}
  }));
  page.querySelectorAll('[data-rating-form]').forEach(form=>form.onsubmit=async e=>{
   e.preventDefault();const rating=Number(form.querySelector('[name="rating"]').value),feedback=form.querySelector('.wv-rating-feedback');
   if(!Number.isInteger(rating)||rating<1||rating>5){feedback.textContent='Elegí de una a cinco estrellas antes de enviar.';return;}
   const tags=[...form.querySelectorAll('[name="tags"]:checked')].map(input=>input.value),comment=String(new FormData(form).get('comment')||'').trim(),button=form.querySelector('button[type="submit"]');
   button.disabled=true;feedback.textContent='Enviando calificación…';
   const {error:saveError}=await sb.from('westvill_driver_ratings').insert({trip_id:form.dataset.ratingForm,driver_id:form.dataset.driver,passenger_id:profile.id,rating,tags,comment});
   if(saveError){feedback.textContent=saveError.code==='23505'?'Este viaje ya tiene una calificación registrada.':('No se pudo guardar: '+saveError.message);button.disabled=false;return;}
   alert('¡Gracias! Tu calificación fue registrada.');
   renderClientTab('viajes');
  });
  page.querySelectorAll('[data-trip-start],[data-trip-finish],[data-trip-complete]').forEach(btn=>btn.onclick=async()=>{const id=btn.dataset.tripStart||btn.dataset.tripFinish||btn.dataset.tripComplete,action=btn.dataset.tripStart?'iniciar':btn.dataset.tripFinish?'finalizar':'completar';const ask=action==='iniciar'?'¿Iniciar el viaje y comenzar la cuenta regresiva?':'¿Finalizar el viaje y avisar a administración?';if(!confirm(ask))return;btn.disabled=true;const {data,error}=await sb.rpc('westvill_driver_trip_action',{p_trip_id:id,p_action:action});if(error||!data?.ok){alert('No se pudo actualizar: '+(error?.message||'Intentá nuevamente.'));btn.disabled=false;return;}alert(action==='iniciar'?'Viaje iniciado. El contador comenzó y pasajero y administración recibieron el aviso.':'Viaje finalizado. El contador se detuvo y administración y pasajero recibieron el aviso.');renderClientTab('viajes');});
  page.querySelectorAll('[data-trip-yes],[data-trip-no]').forEach(btn=>btn.onclick=async()=>{const id=btn.dataset.tripYes||btn.dataset.tripNo,response=btn.dataset.tripYes?'aceptado':'rechazado';if(!confirm(response==='aceptado'?'¿Confirmás que aceptás el viaje?':'¿Confirmás que no podés realizarlo?'))return;btn.disabled=true;const {data,error}=await sb.rpc('westvill_driver_respond',{p_trip_id:id,p_response:response});if(error||!data?.ok){alert('No se pudo enviar la respuesta: '+(error?.message||'Intentá nuevamente.'));btn.disabled=false;return;}alert(response==='aceptado'?'Viaje aceptado. Ahora podés tocar INICIAR VIAJE cuando estés listo.':'Respuesta enviada a administración y pasajero.');renderClientTab('viajes');});
  const tick=()=>page.querySelectorAll('[data-trip-progress]').forEach(el=>{const id=el.getAttribute('data-trip-progress'),st=Date.parse(el.dataset.started||''),end=Date.parse(el.dataset.finished||''),nowAt=end||Date.now(),duration=Math.max(1,Number(el.dataset.duration||1))*60000,pct=el.dataset.completed==='1'?100:(st?Math.min(100,Math.max(0,(nowAt-st)/duration*100)):0);el.style.width=pct+'%';const car=page.querySelector('[data-trip-car="'+id+'"]');if(car)car.style.left=pct+'%';const cd=page.querySelector('[data-trip-countdown="'+id+'"]');if(cd&&st&&el.dataset.completed!=='1'){const left=Math.max(0,Math.ceil((duration-(nowAt-st))/1000));cd.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');}});
  const waitTick=()=>page.querySelectorAll('[data-request-wait]').forEach(el=>{const start=Date.parse(el.dataset.requestCreated||'');const sec=Math.max(0,Math.floor((Date.now()-start)/1000));el.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');});tick();waitTick();if(window.wvTripProgressTimer)clearInterval(window.wvTripProgressTimer);window.wvTripProgressTimer=setInterval(()=>{tick();waitTick();},1000);
 }
 if(tab==='mensajes'){
  const allowed=profile.role==='conductor'?['pasajero','admin']:['conductor','admin'];
  let peopleQuery=sb.from('westvill_profiles').select('id,username,display_name,role').neq('id',profile.id).in('role',allowed);
  if(profile.role==='pasajero')peopleQuery=peopleQuery.neq('username','westdorp');
  const {data:allPeople,error:peopleError}=await peopleQuery.order('display_name');
  if(peopleError)throw peopleError;
  let people=allPeople||[];
  if(profile.role==='pasajero'){
   const [{data:myTrips},{data:myRequests}] = await Promise.all([
    sb.from('westvill_trips').select('driver_id,status').eq('passenger_id',profile.id).not('driver_id','is',null).in('status',['programado','en_viaje']),
    sb.from('westvill_requests').select('id').eq('passenger_id',profile.id).in('status',['pendiente','aceptada','en_viaje']).limit(1)
   ]);
   const assignedIds=[...new Set((myTrips||[]).map(x=>x.driver_id).filter(Boolean))];
   const hasRequestedTrip=(myRequests||[]).length>0;
   people=people.filter(p=>(p.role==='admin'&&p.username==='sole_villalba99')||(p.role==='conductor'&&assignedIds.includes(p.id)));
   page.innerHTML=panel('¿Con quién querés hablar?','<div class="chat-role-buttons"><button class="chat-role-button chat-role-admin" type="button" data-chat-role="admin" '+(hasRequestedTrip?'':'disabled aria-disabled="true"')+'><span class="chat-role-icon" aria-hidden="true">✦</span><span>ADMINISTRACIÓN</span><small>'+(hasRequestedTrip?'Mensajes con el equipo':'Se habilita cuando solicites un viaje')+'</small></button><button class="chat-role-button chat-role-driver" type="button" data-chat-role="conductor" '+(assignedIds.length?'':'disabled aria-disabled="true"')+'><span class="chat-role-icon" aria-hidden="true">↗</span><span>CONDUCTOR</span><small>'+(assignedIds.length?'Chat con tu conductor':'Se activa al asignarte un conductor')+'</small></button></div><p class="client-muted">Solicitá un viaje para hablar con Administración. El chat con tu conductor se activa cuando te lo asignen.</p>')+'<div id="chat-conversation" hidden>'+panel('Conversación','<label class="client-muted">Contacto<select id="chat-person" disabled><option value="">Elegí un contacto</option></select></label><div class="client-chat-log" id="chat-log">Elegí con quién querés conversar.</div><form id="chat-form" class="client-chat-send"><input name="body" placeholder="Escribí un mensaje…" maxlength="4000" required><button class="btn" type="submit">Enviar</button></form>')+'</div>';
   page.querySelectorAll('[data-chat-role]').forEach(btn=>btn.onclick=()=>{
    if(btn.disabled)return;
    const chosen=btn.dataset.chatRole;chatTargetRole=chosen;chatTarget=null;
    $('#chat-conversation').hidden=false;
    const list=people.filter(p=>p.role===chosen),select=$('#chat-person');
    select.innerHTML='<option value="">'+(list.length?'Elegí el contacto':'Todavía no hay un '+(chosen==='admin'?'administrador':'conductor asignado')+' disponible')+'</option>'+list.map(p=>'<option value="'+p.id+'" data-role="'+p.role+'">'+esc(p.display_name)+'</option>').join('');
    select.disabled=!list.length;$('#chat-log').textContent=list.length?'Elegí el contacto para abrir la conversación.':(chosen==='admin'?'No hay una cuenta de administración disponible.':'Todavía no hay un conductor asignado a tus viajes.');
    if(list.length===1){select.value=list[0].id;chatTarget=list[0].id;loadThread();}
   });
  }else if(profile.role==='conductor'){
   chatTarget=null;chatTargetRole=null;
   const {data:myTrips,error:tripError}=await sb.from('westvill_trips').select('id,passenger_id,status').eq('driver_id',profile.id).in('status',['programado','en_viaje']);
   if(tripError)throw tripError;
   const activePassengerIds=[...new Set((myTrips||[]).map(t=>t.passenger_id).filter(Boolean))];
   const activeTrip=(myTrips||[]).length>0;
   people=people.filter(p=>(p.role==='admin'&&p.username==='sole_villalba99')||(p.role==='pasajero'&&activePassengerIds.includes(p.id)));
   const adminAvailable=people.some(p=>p.role==='admin');
   const passengerAvailable=people.some(p=>p.role==='pasajero');
   page.innerHTML=panel('¿Con quién querés hablar?','<div class="chat-role-buttons"><button class="chat-role-button chat-role-admin" type="button" data-chat-role="admin" '+(activeTrip&&adminAvailable?'':'disabled aria-disabled="true"')+'><span class="chat-role-icon" aria-hidden="true">✦</span><span>ADMINISTRACIÓN</span><small>'+(activeTrip?'Avisos y mensajes del equipo':'Se habilita cuando te asignen un viaje')+'</small></button><button class="chat-role-button chat-role-driver" type="button" data-chat-role="pasajero" '+(passengerAvailable?'':'disabled aria-disabled="true"')+'><span class="chat-role-icon" aria-hidden="true">⌖</span><span>PASAJERO</span><small>'+(passengerAvailable?'Hablar con el pasajero de tu viaje activo':'Se habilita cuando tengas un viaje activo')+'</small></button></div><p class="client-muted">Los chats se habilitan con un viaje activo asignado. Cada conversación permanece separada.</p>')+'<div id="chat-conversation" hidden>'+panel('Conversación','<label class="client-muted">Contacto<select id="chat-person" disabled><option value="">Elegí un contacto</option></select></label><div class="client-chat-log" id="chat-log">Elegí con quién querés conversar.</div><form id="chat-form" class="client-chat-send"><input name="body" placeholder="Escribí un mensaje…" maxlength="4000" required><button class="btn" type="submit">Enviar</button></form>')+'</div>';
   page.querySelectorAll('[data-chat-role]').forEach(btn=>btn.onclick=()=>{
    if(btn.disabled)return;
    const chosen=btn.dataset.chatRole;chatTargetRole=chosen;chatTarget=null;
    $('#chat-conversation').hidden=false;
    const list=people.filter(p=>p.role===chosen),select=$('#chat-person');
    select.innerHTML='<option value="">'+(list.length?'Elegí el contacto':'No hay contactos disponibles para este viaje')+'</option>'+list.map(p=>'<option value="'+p.id+'" data-role="'+p.role+'">'+esc(p.display_name)+'</option>').join('');
    select.disabled=!list.length;$('#chat-log').textContent=list.length?'Elegí el contacto para abrir la conversación.':'No hay una persona disponible para esta conversación.';
    if(list.length===1){select.value=list[0].id;chatTarget=list[0].id;loadThread();}
   });
  }
  if(profile.role==='pasajero')page.insertAdjacentHTML('afterbegin',panel('Datos para coordinar el pago','<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border-radius:12px;background:#10283a"><div><small class="client-muted">Alias de administración</small><b style="display:block;font-size:18px">solevillalba26</b></div><button class="btn" id="copy-payment-alias">COPIAR</button></div>'));
  $('#copy-payment-alias')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('solevillalba26');alert('Alias copiado: solevillalba26');}catch(e){alert('Alias: solevillalba26');}});
  $('#chat-person').onchange=()=>{chatTarget=$('#chat-person').value;chatTargetRole=$('#chat-person').selectedOptions[0]?.dataset.role||chatTargetRole;loadThread();};
  $('#chat-form').onsubmit=async e=>{e.preventDefault();if(!chatTarget)return;const body=String(new FormData(e.currentTarget).get('body')||'').trim();if(!body)return;const {data:sentMessage,error}=await sb.from('westvill_messages').insert({sender_id:profile.id,recipient_id:chatTarget,body}).select('id').single();if(error)alert('No se pudo enviar el mensaje: '+error.message);else{try{await sendWestVillPush({message_id:sentMessage.id});}catch(pushErr){console.warn('Aviso push de mensaje pendiente:',pushErr);}e.currentTarget.reset();loadThread();}};
 }
 
 if(profile.role==='conductor'&&tab==='inicio'){await renderAvailability();await renderDriverRatingCard();}page.querySelectorAll('[data-open-trip]').forEach(b=>b.onclick=()=>clientTab('viajes'));}catch(e){page.innerHTML=panel('No se pudo cargar','<p class="client-muted">'+esc(e.message)+'</p>');}}
async function loadThread(){const log=$('#chat-log');if(!log||!chatTarget){if(log)log.textContent='Elegí un contacto para ver la conversación.';return;}const filter='and(sender_id.eq.'+profile.id+',recipient_id.eq.'+chatTarget+'),and(sender_id.eq.'+chatTarget+',recipient_id.eq.'+profile.id+')';const {data,error:err}=await sb.from('westvill_messages').select('*').or(filter).order('created_at',{ascending:true}).limit(100);if(err){log.textContent='No se pudo cargar el chat: '+err.message;return;}const stream=(data||[]).map(m=>({date:m.created_at,html:'<div class="chat-bubble '+(m.sender_id===profile.id?'mine':'theirs')+'">'+esc(m.body)+'<div class="chat-message-time">'+new Date(m.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</div></div>'}));if(['pasajero','conductor'].includes(profile.role)&&chatTargetRole==='admin'){const {data:notices,error:noticeError}=await sb.from('westvill_notifications').select('id,title,body,trip_id,created_at').eq('user_id',profile.id).order('created_at',{ascending:true}).limit(100);if(noticeError){log.textContent='No se pudieron cargar los avisos de administración: '+noticeError.message;return;}if(profile.role==='conductor'){
   const grouped=new Map();(notices||[]).forEach(n=>{const key=n.trip_id||('notice-'+n.id);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(n);});
   const {data:driverTrips}=await sb.from('westvill_trips').select('id,origin,destination').eq('driver_id',profile.id);
   const tripMap=new Map((driverTrips||[]).map(t=>[t.id,t]));
   grouped.forEach(items=>{items.sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at));const latest=items[items.length-1],trip=latest.trip_id?tripMap.get(latest.trip_id):null;const heading=trip?esc(trip.origin)+' → '+esc(trip.destination):'Avisos de Administración';const details=items.map(n=>'<div style="margin-top:5px"><b>'+esc(n.title||'Actualización')+'</b>'+(n.body?': '+esc(n.body):'')+'</div>').join('');stream.push({date:latest.created_at,html:'<div class="chat-bubble theirs"><b>ADMINISTRACIÓN · AVISOS</b><div><b>'+heading+'</b></div>'+details+'<div class="chat-message-time">'+new Date(latest.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</div></div>'});});
  }else{(notices||[]).forEach(n=>stream.push({date:n.created_at,html:'<div class="chat-bubble theirs"><b>ADMINISTRACIÓN · AVISO</b><br>'+esc(n.title)+'<br>'+esc(n.body)+'<div class="chat-message-time">'+new Date(n.created_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</div></div>'}));}}stream.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));let lastDay='';log.innerHTML=stream.map(item=>{const date=new Date(item.date),dayKey=date.toLocaleDateString('en-CA'),dayLabel=dayKey===new Date().toLocaleDateString('en-CA')?'HOY':dayKey===new Date(Date.now()-86400000).toLocaleDateString('en-CA')?'AYER':date.toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'});const divider=dayKey!==lastDay?'<div class="chat-day-divider"><span>'+dayLabel+'</span></div>':'';lastDay=dayKey;return divider+item.html;}).join('')||'<div class="chat-empty">Todavía no hay mensajes. Empezá la conversación.</div>';log.scrollTop=log.scrollHeight;}
async function start(){const isAdminRoute=new URLSearchParams(location.search).get('admin')==='1';if(isAdminRoute){role='admin';mode='login';}drawAuth();const {data:{session}}=await sb.auth.getSession();if(session){const {data:p}=await sb.from('westvill_profiles').select('id,username,display_name,role,is_available').eq('id',session.user.id).maybeSingle();if(p){profile=p;enterApp();}else await sb.auth.signOut();}}
document.addEventListener('DOMContentLoaded',start);
})();