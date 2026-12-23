
/* ===== A REMPLIR : configuration Firebase (Console Firebase > Paramètres du projet > Vos applications) ===== */
const firebaseConfig={
  apiKey:"AIzaSyCDpaDYbtgzvHfEDVdAuR3wcYsxF0qsQc8",
  authDomain:"rasford-barber.firebaseapp.com",
  projectId:"rasford-barber",
  storageBucket:"rasford-barber.firebasestorage.app",
  messagingSenderId:"745814867677",
  appId:"1:745814867677:web:8e4755543f731af262a534"
};
/* Email du compte "salon" créé dans Firebase Authentication (doit être identique dans firestore.rules) */
const ADMIN_EMAIL="serignesaliou.268@gmail.com";
/* ========================================================================================================= */

(function(){
var WAVE_LINK="";
var DEFAULT_MIN=30; /* durée moyenne par client (minutes), sert à estimer l'attente */
var HOURS=[["Lundi",9,25],["Mardi",9,25],["Mercredi",9,25],["Jeudi",9,25],["Vendredi",9,25],["Samedi",9,25],["Dimanche",9,25]]; /* 25 = 01:00 le lendemain matin */
function hh(n){return String(n%24).padStart(2,"0")+":00"}
/* Dakar = UTC (pas de changement d'heure) */
function hoursStatus(){var d=new Date(),i=(d.getUTCDay()+6)%7,h=d.getUTCHours()+d.getUTCMinutes()/60,t=HOURS[i],pv=HOURS[(i+6)%7];
 if(pv[2]>24&&h<pv[2]-24)return["open","Ouvert maintenant · ferme à "+hh(pv[2])];
 if(h>=t[1]&&h<t[2])return["open","Ouvert maintenant · ferme à "+hh(t[2])];
 if(h<t[1])return["closed","Fermé · ouvre à "+hh(t[1])];
 return["closed","Fermé · ouvre demain à "+hh(HOURS[(i+1)%7][1])]}
function updHours(){var s=hoursStatus();document.querySelectorAll("[data-hstatus]").forEach(function(e){e.className="hstatus "+s[0];e.textContent=s[1]})}
function drawHours(){var i=(new Date().getUTCDay()+6)%7,rows=HOURS.map(function(t,k){return '<div class="hrow'+(k===i?' today':'')+'" style="animation-delay:'+(k*90)+'ms"><span>'+(k===i?'<i class="pdot"></i>':'')+t[0]+'</span><span>'+hh(t[1])+' – '+hh(t[2])+'</span></div>'}).join("");
 document.querySelectorAll("[data-hours]").forEach(function(e){e.innerHTML='<div class="hstatus" data-hstatus></div>'+rows});updHours()}
var $=function(i){return document.getElementById(i)};var $$=function(i){return $(i)||{style:{},classList:{add(){},remove(){}}}};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(n){return n.toLocaleString("fr-FR")+" FCFA"}
function pad(n){return String(n).padStart(3,"0")}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var root=document.documentElement;
function theme(t){root.setAttribute("data-theme",t);var b=document.querySelector("[data-theme-toggle]");if(b)b.setAttribute("aria-pressed",t==="light")}
var st=null;try{st=localStorage.getItem("rasford-theme")}catch(e){}
theme(st||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"));
document.querySelector("[data-theme-toggle]").onclick=function(){var n=root.getAttribute("data-theme")==="light"?"dark":"light";theme(n);try{localStorage.setItem("rasford-theme",n)}catch(e){}};
var nl=document.querySelector("[data-nav-links]"),bg=document.querySelector("[data-nav-burger]");
bg.onclick=function(){bg.setAttribute("aria-expanded",nl.classList.toggle("open"))};
document.querySelectorAll("[data-year]").forEach(function(e){e.textContent=new Date().getFullYear()});
drawHours();setInterval(updHours,60000);
if(WAVE_LINK&&$("payBox"))$("payBox").style.display="";

function counters(v){v.querySelectorAll("[data-count]").forEach(function(el){if(el.dataset.done)return;el.dataset.done=1;var t=parseFloat(el.dataset.count),d=+(el.dataset.decimals||0),s=el.dataset.suffix||"",t0=performance.now();(function tick(n){var p=Math.min((n-t0)/1400,1);el.textContent=(t*(1-Math.pow(1-p,3))).toFixed(d)+s;if(p<1)requestAnimationFrame(tick)})(t0)})}
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.1});document.querySelectorAll(".reveal").forEach(function(r){io.observe(r)})}else document.querySelectorAll(".reveal").forEach(function(r){r.classList.add("in")});
counters(document);

/* formulaire de contact -> WhatsApp */
if($("cForm"))$("cForm").onsubmit=function(e){e.preventDefault();var n=$("cName").value.trim(),m=$("cMsg").value.trim(),o=$("cOut");
  if(!n||!m){o.className="form-msg err";o.textContent="Merci de remplir votre nom et votre message.";return}
  window.open("https://wa.me/221764896101?text="+encodeURIComponent("Bonjour, je suis "+n+". "+m),"_blank","noopener");
  o.className="form-msg ok";o.textContent="WhatsApp s'ouvre : appuyez sur Envoyer pour transmettre le message."};

/* tickets (page réservation uniquement) */
if($("bForm")||$$("adForm")){
var initializeApp,getFirestore,collection,doc,onSnapshot,runTransaction,updateDoc,serverTimestamp,getAuth,signInAnonymously,onAuthStateChanged,signInWithEmailAndPassword,signOut;
var db=null,auth=null,uid=null,isOwner=false,tickets=[],rawQ=[],admData={},MYL=[],busy=false,unsubAdm=null;
try{MYL=JSON.parse(localStorage.getItem("rb_mine_list")||"[]");if(!Array.isArray(MYL))MYL=[];var old=JSON.parse(localStorage.getItem("rb_mine")||"null");if(old&&old.number&&!MYL.some(function(m){return m.number===old.number}))MYL.push(old)}catch(e){MYL=[]}
var ST={waiting:"En attente",serving:"C'est votre tour",done:"Terminé",cancelled:"Annulé",absent:"Absent"};
var PAY={place:"Paiement sur place",wave:"Wave — à confirmer",wave_ok:"Wave payé ✔"};
var TK={},lastSt={},qReady=false,seenN=null,lastUpd=null;
function waNum(p){var d=String(p||"").replace(/\D/g,"");if(d.length===9)d="221"+d;return d}
function beep(n){try{var C=window.AudioContext||window.webkitAudioContext,c=new C(),k=0;(function b(){if(k++>=(n||3))return;var o=c.createOscillator(),g=c.createGain();o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.25,c.currentTime);o.start();o.stop(c.currentTime+.25);setTimeout(b,400)})()}catch(e){}}
function notifyTurn(t){try{if(navigator.vibrate)navigator.vibrate([400,150,400,150,800])}catch(e){}beep(4);try{document.title="🔔 C'est votre tour ! — Rasford Barber"}catch(e){}}
function imgBlock(t){var k=TK[t.number];if(!k||!k.url)return'<p class="form-note" style="text-align:center">Préparation de votre ticket à enregistrer…</p>';
 return'<div class="tkimg"><img alt="Ticket N° '+t.number+'" src="'+k.url+'"><p class="form-note">Enregistrez ce ticket sur votre téléphone pour le présenter au salon (appui long sur l\'image, ou bouton ci-dessous).</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" type="button" data-act="save" data-n="'+t.number+'">⬇ Enregistrer mon ticket</button><button class="btn btn-ghost" type="button" data-act="share" data-n="'+t.number+'" style="display:none">Partager</button></div><div class="form-msg" id="tkMsg'+t.number+'"></div></div>'}
async function makeTicket(t){TK[t.number]={};
 try{await document.fonts.load('60px "Bebas Neue"')}catch(e){}
 var W=720,H=1060,c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
 var D='"Bebas Neue",Impact,sans-serif',B='"Work Sans",Arial,sans-serif';
 function tx(s,x,y,f,col,al){g.font=f;g.fillStyle=col;g.textAlign=al||"left";g.fillText(s,x,y)}
 g.fillStyle="#14100f";g.fillRect(0,0,W,H);
 var gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,"#b3263f");gr.addColorStop(1,"#c9a35f");g.fillStyle=gr;g.fillRect(0,0,W,22);
 g.strokeStyle="#c9a35f";g.lineWidth=3;g.setLineDash([14,10]);g.strokeRect(26,48,W-52,H-74);g.setLineDash([]);
 tx("RASFORD BARBER",W/2,134,"70px "+D,"#c9a35f","center");
 tx("TICKET DE RÉSERVATION",W/2,176,"600 22px "+B,"#a99f90","center");
 tx("VOTRE NUMÉRO",W/2,268,"34px "+D,"#a99f90","center");
 tx("N° "+t.number,W/2,450,(t.number>99?"190px ":"230px ")+D,"#f3ecdf","center");
 var d=new Date(t.created||Date.now()),ds=d.toLocaleDateString("fr-FR",{timeZone:"Africa/Dakar",day:"numeric",month:"long",year:"numeric"}),ts=d.toLocaleTimeString("fr-FR",{timeZone:"Africa/Dakar",hour:"2-digit",minute:"2-digit"});
 var rows=[["Client",t.name],["Téléphone",t.phone],["Date",ds+" · "+ts],["Paiement",PAY[t.pay]||""]],y=540;
 g.strokeStyle="#3a312c";g.lineWidth=2;
 rows.forEach(function(r,i){g.beginPath();g.moveTo(60,y-42);g.lineTo(W-60,y-42);g.stroke();tx(r[0],60,y,"500 24px "+B,"#a99f90");var v=String(r[1]);if(v.length>26)v=v.slice(0,25)+"…";tx(v,W-60,y,"600 26px "+B,"#f3ecdf","right");y+=70});
 tx("Présentez ce ticket à votre arrivée.",W/2,y+34,"500 22px "+B,"#a99f90","center");
 tx("Apix, Tivaouane Peulh · +221 76 489 61 01",W/2,y+72,"500 20px "+B,"#c9a35f","center");
 var blob=await new Promise(function(r){c.toBlob(r,"image/png")});
 var f=null;try{f=new File([blob],"ticket-rasford-"+t.number+".png",{type:"image/png"})}catch(e){}
 TK[t.number]={url:c.toDataURL("image/png"),blob:blob,file:f};render()}
async function saveTicket(t){var k=TK[t.number],m=$("tkMsg"+t.number);if(!k||!k.blob)return;
 try{var l=document.createElement("a");l.href=URL.createObjectURL(k.blob);l.download="ticket-rasford-"+t.number+".png";document.body.appendChild(l);l.click();l.remove();m.className="form-msg ok";m.textContent="Ticket enregistré ✔ (voir vos téléchargements ou votre galerie). Sinon : appui long sur l'image."}
 catch(e){m.className="form-msg err";m.textContent="Appuyez longuement sur l'image du ticket puis « Enregistrer l'image »."}}
function render(){
  var waiting=tickets.filter(function(t){return t.status==="waiting"}),serving=tickets.filter(function(t){return t.status==="serving"});
  var active=tickets.filter(function(t){return t.status==="waiting"||t.status==="serving"});
  var CL=!!$("bForm");
  if(CL){
  $("sWait").textContent=db?waiting.length:"–";
  $("sNow").textContent=serving.length?"N° "+serving[0].number:"—";
  $("sNext").textContent=db?(waiting.length?"N° "+waiting[0].number:"—"):"–";
  var lt=$("liveTag");if(lt)lt.textContent=db&&lastUpd?"● En direct · mis à jour à "+lastUpd.toLocaleTimeString("fr-FR",{timeZone:"Africa/Dakar",hour:"2-digit",minute:"2-digit",second:"2-digit"}):"";
  var P=$("tkPanel"),mine=MYL.map(function(m){return tickets.filter(function(t){return t.number===m.number})[0]}).filter(Boolean).sort(function(x,y){return y.number-x.number});
  var lv=mine.filter(function(t){return t.status==="waiting"||t.status==="serving"}),show=lv.length?lv:mine.slice(0,1);
  P.innerHTML=show.map(function(t){
    var isLive=t.status==="waiting"||t.status==="serving",ahead=active.filter(function(x){return x.number!==t.number&&(x.status==="serving"||x.number<t.number)}),mins=ahead.reduce(function(s,x){return s+(x.duration||DEFAULT_MIN)},0);
    return '<div class="ticket" style="margin-bottom:18px"><div class="ticket-head"><div><div class="eyebrow">Votre ticket</div><div class="ticket-id" style="font-size:3rem">N° '+t.number+'</div></div><span class="ticket-status">'+ST[t.status]+'</span></div>'
    +'<div class="ticket-row"><span>Client</span><span>'+esc(t.name||"")+'</span></div><div class="ticket-row"><span>Téléphone</span><span>'+esc(t.phone||"")+'</span></div>'
    +(t.status==="serving"?'<div class="callbanner">🔔 C\'est votre tour ! Présentez-vous au barbier.</div>':(t.status==="waiting"&&ahead.length===0?'<div class="callbanner soft">Vous êtes le prochain : restez près du salon.</div>':""))
    +(t.status==="waiting"?'<div class="ticket-row"><span>Devant vous</span><span>'+ahead.length+' personne(s)</span></div><div class="ticket-row"><span>Attente estimée</span><span>≈ '+mins+' min</span></div>':"")
    +'<div class="ticket-row"><span>Paiement</span><span>'+(PAY[t.pay]||"")+'</span></div>'
    +(isLive?'<p class="form-note">Présentez ce ticket à votre arrivée. L\'attente se met à jour toute seule.</p><div style="display:flex;gap:12px;margin-top:14px;flex-wrap:wrap">'
    +(t.pay==="wave"&&WAVE_LINK?'<a class="btn btn-primary" target="_blank" rel="noopener" href="'+esc(WAVE_LINK)+'">Payer avec Wave</a>':"")
    +(t.confirmed?'<span class="confirmed-tag">✔ Présence confirmée · paiement sur place</span>':'<button class="btn btn-primary" type="button" data-act="confirm" data-n="'+t.number+'">✔ Confirmer sur place</button>')+'<button class="btn btn-ghost" type="button" data-act="cancel" data-n="'+t.number+'">✕ Annuler</button></div>':'<p class="form-note">Ce ticket est clos. Vous pouvez en prendre un nouveau avec le formulaire.</p>')+'</div>'+(isLive?imgBlock(t):"")}).join("")
    +(lv.length?'<p class="form-note" style="text-align:center">Besoin d\'un ticket pour une autre personne ? Remplissez simplement le formulaire à nouveau.</p>':"");
  mine.forEach(function(t){if(t.status==="serving"&&lastSt[t.number]&&lastSt[t.number]!=="serving")notifyTurn(t);lastSt[t.number]=t.status});
  show.forEach(function(t){if((t.status==="waiting"||t.status==="serving")&&!TK[t.number])makeTicket(t)});
  P.onclick=function(e){var b=e.target.closest("button");if(!b)return;var n=+b.dataset.n,t=mine.filter(function(x){return x.number===n})[0];if(!t)return;
    if(b.dataset.act==="cancel"){if(confirm("Annuler ce ticket ?"))upd(n,{status:"cancelled"}).catch(failMsg)}else if(b.dataset.act==="confirm"){b.disabled=true;confirmTicket(n,b)}else if(b.dataset.act==="save")saveTicket(t);
    else if(b.dataset.act==="share"){var f=TK[n]&&TK[n].file;if(f)navigator.share({files:[f],title:"Ticket Rasford Barber N° "+n}).catch(function(){})}};
  P.querySelectorAll('[data-act="share"]').forEach(function(b){var k=TK[+b.dataset.n],f=k&&k.file;if(f&&navigator.canShare&&navigator.canShare({files:[f]}))b.style.display=""});
  if(mine.length)$("tkPlace").classList.add("hidden");else $("tkPlace").classList.remove("hidden");
  $("bForm").style.display="";
  }
  if(isOwner&&$("qList")){
    $$("admin").style.display="";
    var nxt=waiting[0],cb=$("callNext");
    if(cb){cb.disabled=!nxt;cb.textContent=nxt?"📣 Appeler le suivant (N° "+nxt.number+(nxt.name?" · "+nxt.name:"")+")":"Aucun client en attente";cb.onclick=function(){if(nxt)upd(nxt.number,{status:"serving"})}}
    var nums=tickets.map(function(x){return x.number});
    if(qReady){if(seenN===null)seenN=nums.slice();else{if(nums.some(function(x){return seenN.indexOf(x)<0}))beep(2);seenN=nums.slice()}}
    $("qList").innerHTML=active.length?active.map(function(t){var wn=waNum(t.phone),msg=encodeURIComponent("Bonjour "+(t.name||"")+", c'est votre tour chez Rasford Barber (ticket N° "+t.number+"). Présentez-vous au salon, merci !");
      return '<div class="q'+(t.status==="serving"?' now':'')+'"><b>N° '+t.number+'</b><span class="grow">'+esc(t.name||"")+'<br><small>📞 <b>'+esc(t.phone||"")+'</b> · '+(PAY[t.pay]||"")+(t.confirmed?' · <span class="ok-tag">✔ sur place</span>':' · <span class="wait-tag">à confirmer</span>')+(t.notes?' · '+esc(t.notes):'')+'</small></span>'
      +(t.status==="waiting"?'<button data-a="serve" data-n="'+t.number+'"'+(nxt&&t.number===nxt.number?'':' disabled title="Appelez d\'abord le ticket précédent"')+'>Appeler</button>':'<button data-a="done" data-n="'+t.number+'">Terminer</button>')
      +(wn?'<a class="qa" href="tel:+'+wn+'" title="Téléphoner">📞</a><a class="qa" target="_blank" rel="noopener" href="https://wa.me/'+wn+'?text='+msg+'">WhatsApp</a>':'')
      +(t.pay==="wave"?'<button data-a="paid" data-n="'+t.number+'">Wave reçu</button>':"")+'<button data-a="absent" data-n="'+t.number+'">Absent</button><button data-a="cancel" data-n="'+t.number+'">✕</button></div>'}).join(""):'<p style="color:var(--text-muted);margin:0">Aucun client en attente.</p>';
    $("qList").onclick=function(e){var b=e.target.closest("button");if(!b)return;var m={serve:{status:"serving"},done:{status:"done"},paid:{pay:"wave_ok"},cancel:{status:"cancelled"},absent:{status:"absent"}}[b.dataset.a];upd(b.dataset.n,m)};
  }
}
function upd(n,f){return updateDoc(doc(db,"queue","t"+pad(n)),f)}
function failMsg(e){alert(e&&e.code==="permission-denied"?"Action refusée par Firebase. Republiez les règles (fichier firestore.rules) dans Firebase > Firestore > Règles, puis réessayez.":"Impossible pour le moment. Vérifiez votre connexion et réessayez.")}
function confirmTicket(n,btn){upd(n,{confirmed:true}).then(function(){var m=MYL.filter(function(x){return x.number===n})[0];if(m){m.confirmed=true;try{localStorage.setItem("rb_mine_list",JSON.stringify(MYL))}catch(e){}}rebuild()}).catch(function(e){if(btn)btn.disabled=false;failMsg(e)})}
async function createTicket(d){
  var n=await runTransaction(db,async function(tx){
    var cref=doc(db,"meta","counter"),cs=await tx.get(cref),n=(cs.exists()?cs.data().n:0)+1,id="t"+pad(n);
    tx.set(cref,{n:n});
    tx.set(doc(db,"queue",id),{number:n,status:"waiting",duration:d.duration,pay:d.pay,uid:uid,created:serverTimestamp()});
    tx.set(doc(db,"tickets",id),{number:n,name:d.name,phone:d.phone,duration:d.duration,notes:d.notes,pay:d.pay,uid:uid,created:serverTimestamp()});
    return n});
  MYL.push(Object.assign({number:n,status:"waiting",created:new Date().toISOString()},d));MYL=MYL.slice(-6);
  try{localStorage.setItem("rb_mine_list",JSON.stringify(MYL))}catch(e){}
  return n}
if($("bForm"))$("bForm").onsubmit=async function(e){
  e.preventDefault();var m=$("fMsg"),name=$("fName").value.trim(),phone=$("fPhone").value.trim();m.className="form-msg err";
  if(name.length<2||phone.replace(/\D/g,"").length<8){m.textContent="Merci de renseigner votre nom et un numéro de téléphone valide.";return}
  if(!db){m.textContent="Service de tickets indisponible pour le moment. Réessayez dans un instant.";return}
  if(busy)return;busy=true;$("fGo").disabled=true;m.className="form-msg ok";m.textContent="Création du ticket…";
  var pay=WAVE_LINK?document.querySelector('input[name="pay"]:checked').value:"place";
  try{var n=await createTicket({name:name,phone:phone,duration:DEFAULT_MIN,notes:$("fNote").value.trim(),pay:pay});
    m.className="form-msg";m.textContent="";$("bForm").reset();render();
    if(pay==="wave"&&WAVE_LINK)window.open(WAVE_LINK,"_blank","noopener")}
  catch(x){m.className="form-msg err";m.textContent="Trop de demandes en même temps. Réessayez."}
  busy=false;$("fGo").disabled=false};
render();
function rebuild(){tickets=rawQ.map(function(q){var b=MYL.filter(function(m){return m.number===q.number})[0]||{};var x=Object.assign({},b,admData[q.number]||{},q);if(b.confirmed)x.confirmed=true;return x}).sort(function(x,y){return x.number-y.number});render()}
function setAdmin(on){
  isOwner=on;$$("adBtn").style.display=on?"none":"";$$("adOut").style.display=on?"":"none";$$("adForm").style.display=on?"none":"";
  if(unsubAdm){unsubAdm();unsubAdm=null}
  if(on){$$("admin").style.display="";unsubAdm=onSnapshot(collection(db,"tickets"),function(s){admData={};s.docs.forEach(function(d){var x=d.data();admData[x.number]={name:x.name,phone:x.phone,price:x.price,notes:x.notes,service:x.service}});rebuild()},function(){})}
  else{$$("admin").style.display="none";admData={};rebuild()}}
$$("adBtn").onclick=function(){var f=$$("adForm");f.style.display=f.style.display==="none"?"":"none"};
$$("adForm").onsubmit=function(e){e.preventDefault();var m=$("adMsg");m.className="form-msg";if(!auth){m.className="form-msg err";m.textContent="Firebase non configuré.";return}
  signInWithEmailAndPassword(auth,$("adMail").value.trim(),$("adPass").value).then(function(){m.className="form-msg";$("adPass").value=""}).catch(function(){m.className="form-msg err";m.textContent="Email ou mot de passe incorrect."})};
$$("adOut").onclick=function(){if(auth)signOut(auth)};
(async function(){
  var ok=firebaseConfig.apiKey&&firebaseConfig.apiKey.indexOf("VOTRE")!==0;
  if(!ok){$$("fMsg").className="form-msg err";$$("fMsg").textContent="Les tickets ne sont pas encore activés : renseignez la configuration Firebase (voir LISEZ-MOI).";render();return}
  try{
    var A=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),B=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"),C=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    initializeApp=A.initializeApp;getFirestore=B.getFirestore;collection=B.collection;doc=B.doc;onSnapshot=B.onSnapshot;runTransaction=B.runTransaction;updateDoc=B.updateDoc;serverTimestamp=B.serverTimestamp;getAuth=C.getAuth;signInAnonymously=C.signInAnonymously;onAuthStateChanged=C.onAuthStateChanged;signInWithEmailAndPassword=C.signInWithEmailAndPassword;signOut=C.signOut;
    var app=initializeApp(firebaseConfig);db=getFirestore(app);auth=getAuth(app);
    onAuthStateChanged(auth,function(u){
      if(!u){signInAnonymously(auth).catch(function(){});return}
      uid=u.uid;setAdmin(!u.isAnonymous&&(u.email||"").toLowerCase()===ADMIN_EMAIL.toLowerCase())});
    onSnapshot(collection(db,"queue"),function(s){
      rawQ=s.docs.map(function(d){var x=d.data();return{number:x.number,status:x.status,duration:x.duration,pay:x.pay,confirmed:!!x.confirmed}}).filter(function(x){return x.number});qReady=true;lastUpd=new Date();rebuild()},
      function(){$$("fMsg").className="form-msg err";$$("fMsg").textContent="Impossible de charger la file d'attente."});
  }catch(e){$$("fMsg").className="form-msg err";$$("fMsg").textContent="Erreur de configuration Firebase."}
})();
}
})();
