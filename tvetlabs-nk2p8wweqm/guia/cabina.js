{const $=(s,r=document)=>r.querySelector(s),ver=(e,v)=>{e.hidden=!v},S={quien:null,toma:0,hechas:{},db:null,assets:null,bajar:null},WEB=!window.claude?.use;   // WEB: página abierta con un enlace, sin cuenta; las tomas quedan en el celular
/* Nombre del archivo: Cristian_toma-1.mp4; si se repite, Cristian_toma-1_v2.mp4 */
const nombre=(id,ext)=>{const n=+(lee('n-'+id)||0)+1;guarda('n-'+id,n);return `${QUIEN[S.quien].normalize('NFD').replace(/[\u0300-\u036f]/g,'')}_toma-${id.split('-')[1]}${n>1?'_v'+n:''}.${ext}`};
/* El enlace de cada persona trae su nombre y su carpeta de Drive después del #, que no llega al servidor ni queda en el código: #cristian=ID&ok */
const carpeta=()=>{const m=/^[\w-]{20,80}$/.exec(lee('dr-'+S.quien)||'');return m?'https://drive.google.com/drive/folders/'+m[0]:''};
const baja=(blob,n)=>{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const guarda=(k,v)=>{try{localStorage['cab-'+k]=v}catch{}},lee=k=>{try{return localStorage['cab-'+k]}catch{}};
/* Tomas que quedaron en este celular, porque la persona no tiene permiso para guardar en la página */
const suyas=()=>{try{return JSON.parse(lee('suyas')||'{}')}catch{return {}}};S.hechas=suyas();
/* Dónde se guardan las tomas: en la página (assets + db). Si no se puede, se bajan al celular. */
const listo=(async()=>{const c=window.claude;if(!c?.use)return;[S.db,S.assets,S.bajar]=await Promise.all(['db','assets','downloads'].map(n=>c.use(n).catch(()=>null)));
  if(S.db)S.db.collection('tomas').onSnapshot(q=>{S.hechas={...suyas()};q.docs.forEach(d=>S.hechas[d.id]=d.data());if(S.quien)lista()},()=>{})})();
if(WEB)$('#nota').textContent='Cada toma queda guardada en su celular, con el nombre ya puesto. Al terminar cada una, la página le abre su carpeta de Drive para subirla.';
const T=()=>TOMAS[S.quien],toma=()=>T()[S.toma],idt=(k=S.toma)=>S.quien+'-'+(k+1);
$('#per').innerHTML=Object.entries(QUIEN).map(([k,n])=>`<button data-q="${k}">${n}<small>${TOMAS[k].length} tomas</small></button>`).join('');
$('#per').onclick=e=>{const b=e.target.closest('button');if(b){S.quien=b.dataset.q;guarda('q',S.quien);lista();ver($('#ini'),0);ver($('#lis'),1);scrollTo(0,0)}};
$('#vol').onclick=()=>{S.quien=null;ver($('#lis'),0);ver($('#ini'),1)};
function lista(){const cl=CEL[S.quien];ver($('#cel'),!!cl);if(cl)$('#cel').innerHTML=`<h2>Para su ${cl.n}</h2><p>${cl.t}</p>`;const t=T(),h=t.filter((_,k)=>S.hechas[idt(k)]).length;$('#hola').textContent=`${QUIEN[S.quien]}, estas son sus tomas`;
  $('#cuan').textContent=h===t.length?WEB?'¡Listo! Ya están todas. Revise que todas estén subidas a su carpeta.':'¡Listo! Ya están todas. Puede repetir la que quiera.':h?`Lleva ${h} de ${t.length}. Toque la siguiente.`:'Cada una dura unos diez segundos. Al terminar cada una, súbala a su carpeta. Toque la primera.';
  $('#tomas').innerHTML=t.map((x,k)=>`<button class="to" data-k="${k}"><img src="${x.d}.webp" alt=""><div><strong>${x.n}</strong><span>${x.f?'«'+x.f+'»':'Sin hablar'}</span>${S.hechas[idt(k)]?`<em>${S.hechas[idt(k)].aqui?S.hechas[idt(k)].sub?'Ya la subió a su carpeta':'Falta subirla: '+S.hechas[idt(k)].arch:'Ya está grabada y guardada'}</em>`:''}</div></button>`).join('');
  const aqui=WEB||t.some((_,k)=>S.hechas[idt(k)]?.aqui);ver($('#env'),aqui);const u=carpeta(),fs=t.map((_,k)=>S.hechas[idt(k)]).filter(x=>x?.arch&&!x.sub).map(x=>x.arch);ver($('#env'),aqui&&(!!fs.length||!u));ver($('#dri'),!!u);ver($('#listas'),!!u);ver($('#sin'),!u);if(u)$('#dri').href=drive(u);$('#arch').innerHTML=fs.map(f=>`<li>${f}</li>`).join('')}
$('#tomas').onclick=e=>{const b=e.target.closest('.to');if(b){S.toma=+b.dataset.k;ficha()}};
function ficha(m=''){const x=toma();guarda('t',S.toma);$('#fi').src=x.d+'.webp';$('#fn').textContent=x.n;$('#ff').textContent=x.f?'«'+x.f+'»':'Sin hablar';$('#fd').innerHTML=`<dt>Qué hace</dt><dd>${x.g}</dd><dt>Con qué cara</dt><dd>${x.v}</dd>`;$('#av').textContent=m;ver($('#oir'),!!x.f&&'speechSynthesis' in window);ver($('#fic'),1)}
$('#fic .x').onclick=()=>{speechSynthesis?.cancel();ver($('#fic'),0)};
$('#oir').onclick=()=>{const u=new SpeechSynthesisUtterance(toma().f);u.lang='es-CO';u.rate=.95;const v=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang));u.voice=v.find(v=>/CO/.test(v.lang))||v.find(v=>/(MX|US|419)/.test(v.lang))||v[0]||null;speechSynthesis.cancel();speechSynthesis.speak(u)};

/* Cámara */
const cam=$('#cam'),vid=$('#vid');let flujo,reloj,cara,cargando,ac,an,ult={},ocupado=0,historia=[],preparada=0,tarda=0,sigue=0,cuadros=0,cps=0,c0=0,q0=0,lentas=0;
const lz=document.createElement('canvas'),lx=lz.getContext('2d',{willReadFrequently:true}),lr=document.createElement('canvas'),lrx=lr.getContext('2d');
/* Tamaño que se pide: 1080p; si el celular no da los 30 cuadros con buena luz, 720p (la medida del video final) */
const medida=()=>lee('baja')?{width:{ideal:1280},height:{ideal:720}}:{width:{ideal:1920},height:{ideal:1080}};
const cargaCara=()=>{if(cargando)return;const t=performance.now();cargando=(async()=>{try{const [m,{modelo}]=await Promise.all([import('./cara/vision_bundle.mjs'),import('./cara/modelo.js')]),base=new URL('./cara/',location.href).href;
  cara=await m.FaceLandmarker.createFromOptions({wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'},{baseOptions:{modelAssetBuffer:modelo},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true})}catch(e){console.warn('Guía de expresión no disponible:',e?.message||e);cara=null}preparada=1})();cargando.t=t};
setInterval(()=>{if(cargando&&!preparada&&performance.now()-cargando.t>25000)preparada=1},1000);
const apaga=()=>{clearInterval(reloj);flujo?.getTracks().forEach(t=>t.stop());flujo=null;vid.srcObject=null;ac?.close().catch(()=>{});ac=null;cam.classList.remove('gr','ok')};
async function abre(){speechSynthesis?.cancel();$('#av').textContent='Abriendo la cámara…';guarda('sig','1');
  try{apaga();flujo=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},...medida(),frameRate:{ideal:30}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}});
    guarda('sig','');vid.srcObject=flujo;await vid.play().catch(()=>{});cam.classList.add('esp');
    ac=new (window.AudioContext||webkitAudioContext)();an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(flujo).connect(an);
    pone();$('#tex').innerHTML=toma().f?toma().f.split(' ').map(p=>`<i>${p}</i>`).join(' '):'Sin hablar';$('#tex').style.fontSize=(toma().f||'').length>80?'20px':'';$('#av').textContent='';$('#cue').textContent='';ver(cam,1);cargaCara();historia=[];medidas();$('#gra').disabled=!preparada;cuenta();reloj=setInterval(mira,260)}
  catch(e){apaga();ver(cam,0);$('#av').textContent=e.name==='NotFoundError'?'Este equipo no tiene cámara o micrófono.':'La cámara no se abrió. Permita la cámara y el micrófono, y toque otra vez «Abrir la cámara». Si no aparece la pregunta, abra este enlace en Chrome o Safari.'}}
$('#abr').onclick=abre;$('#cam .x').onclick=()=>{apaga();ver(cam,0)};
/* La parte del video que se ve en pantalla (el video final también es vertical) */
const parte=(v=vid)=>{const w=v.videoWidth,h=v.videoHeight,r=innerWidth/innerHeight;return w/h>r?{x:(w-h*r)/2,y:0,w:h*r,h}:{x:0,y:(h-w/r)/2,w,h:w/r}};
/* La silueta marca la medida pedida: ojos al 36 % del alto y cara de un 17 % */
const medidas=()=>{const h=innerHeight*.92;$('#sil').style.cssText=`height:${h}px;top:${innerHeight*.36-h*.165}px`};addEventListener('resize',medidas);
const prom=(d,a,b,W)=>{let s=0,n=0;for(let y=a[1];y<b[1];y+=2)for(let x=a[0];x<b[0];x+=2){const i=(y*W+x)*4;s+=.3*d[i]+.59*d[i+1]+.11*d[i+2];n++}return n?s/n:0};
/* Cuántos cuadros por segundo está dando la cámara de verdad */
function cuenta(){cps=0;q0=0;lentas=0;const f=flujo;if(!vid.requestVideoFrameCallback)return;const p=(_,m)=>{if(flujo!==f)return;cuadros=m.presentedFrames;vid.requestVideoFrameCallback(p)};vid.requestVideoFrameCallback(p)}
function ritmo(luz){const a=performance.now();if(!q0||!cuadros){q0=a;c0=cuadros;return}if(a-q0<2000)return;cps=(cuadros-c0)/(a-q0)*1000;q0=a;c0=cuadros;
  if(cps<22&&luz>=95&&!lee('baja')){if(++lentas>1){guarda('baja','1');flujo.getVideoTracks()[0].applyConstraints({...medida(),frameRate:{ideal:30}}).catch(()=>{});lentas=0}}else lentas=0}
/* Busca la cara en una copia pequeña de la zona de la silueta, y descansa según lo que tarde este celular */
function rostro(v,p){const m=Math.min(p.w,p.h*.62),x0=p.x+(p.w-m)/2,y0=p.y+Math.max(0,p.h*.38-m/2);lr.width=lr.height=480;lrx.drawImage(v,x0,y0,m,m,0,0,480,480);
  const t=performance.now(),r=cara.detectForVideo(lr,t),q=r.faceLandmarks?.[0],ms=performance.now()-t;tarda=tarda?tarda*.6+ms*.4:ms;sigue=performance.now()+tarda*2.5;if(!q)return null;
  const X=i=>(q[i].x*m+x0-p.x)/p.w,Y=i=>(q[i].y*m+y0-p.y)/p.h,b=Object.fromEntries((r.faceBlendshapes?.[0]?.categories||[]).map(k=>[k.categoryName,k.score]));
  return {x:X(168),y:Y(168),alto:Y(152)-Y(10),iz:X(234),de:X(454),ar:Y(10),ab:Y(152),inc:Math.abs(Math.atan2((Y(263)-Y(33))*p.h,(X(263)-X(33))*p.w)*57.3),giro:Math.abs((X(1)-X(234))/(X(454)-X(234))-.5),
    son:((b.mouthSmileLeft||0)+(b.mouthSmileRight||0))/2,ojos:Math.max(b.eyeLookOutLeft||0,b.eyeLookInLeft||0,b.eyeLookOutRight||0,b.eyeLookInRight||0,b.eyeLookUpLeft||0,(b.eyeLookDownLeft||0)-.15)}}
/* Mientras se graba no se analiza nada: toda la fuerza del celular es para la toma */
function mira(){if(!vid.videoWidth||ocupado||cam.classList.contains('gr'))return;ocupado=1;try{const p=parte(),W=120,H=Math.round(W*p.h/p.w);lz.width=W;lz.height=H;lx.drawImage(vid,p.x,p.y,p.w,p.h,0,0,W,H);const d=lx.getImageData(0,0,W,H).data;
  if(preparada&&$('#gra').disabled)$('#gra').disabled=false;
  const c=cara?performance.now()>=sigue?rostro(vid,p):ult.c||null:null;
  const caja=c?[[c.iz*W,c.ar*H],[c.de*W,c.ab*H]].map(a=>a.map(v=>Math.max(0,Math.round(v)))):[[W*.34,H*.26],[W*.66,H*.44]].map(a=>a.map(Math.round)),mx=Math.round((caja[0][0]+caja[1][0])/2);
  const luz=prom(d,caja[0],caja[1],W),iz=prom(d,caja[0],[mx,caja[1][1]],W),de=prom(d,[mx,caja[0][1]],caja[1],W),fon=(prom(d,[0,0],[Math.round(W*.15),H>>1],W)+prom(d,[Math.round(W*.85),0],[W,H>>1],W))/2;
  ult={...ult,c,luz};ritmo(luz);guia(c,luz,iz,de,fon)}catch(e){console.warn(e?.message||e)}finally{ocupado=0}}
function guia(c,luz,iz,de,fon){  const x=toma(),P=[];
  P.push(['Luz',luz<70?'Le falta luz en la cara. Póngase de frente a una ventana':luz>215?'Hay demasiada luz. Aléjese un poco de la lámpara':fon>luz+55?'La luz le llega por detrás. Dé media vuelta':Math.abs(iz-de)>60?'Un lado de la cara está oscuro. Gire un poco hacia la luz':cps&&cps<20&&luz<110?'La cámara va lenta por falta de luz. Ponga otra lámpara al frente':'']);
  if(cara){P.push(['Distancia',!c?'No veo su cara. Ubíquese dentro de la figura':c.alto<.135?'Acérquese un paso':c.alto>.225?'Aléjese un paso':'']);
    P.push(['Lugar',!c?null:c.x<.41?'Muévase un poco hacia su '+(cam.classList.contains('esp')?'izquierda':'derecha'):c.x>.59?'Muévase un poco hacia su '+(cam.classList.contains('esp')?'derecha':'izquierda'):c.y<.27?'Suba un poco el celular':c.y>.46?'Baje un poco el celular':c.inc>9?'Enderece la cabeza o el celular':'']);
    P.push(['Mirada',!c?null:c.giro>.17?'Ponga la cara de frente al celular':c.ojos>.52?'Mire al lente, el circulito de arriba, no a su imagen':'']);
    P.push(['Expresión',!c?null:x.r===2&&c.son<.45?'Sonría más, con ganas: piense en algo que lo hizo reír':x.r===1&&c.son<.12?'Suelte la cara: media sonrisa':''])}
  const m=P.find(p=>p[1])||(preparada?null:['','Preparando la guía. Espere unos segundos…']);$('#chk').innerHTML=P.map(p=>`<li class="${p[1]===''?'si':p[1]?'no':''}">${p[0]}</li>`).join('');const t=m?m[1]:'¡Así está perfecto! Ensaye o grabe';
  if(t!==ult.t&&(!ult.d||performance.now()-ult.d>900)){ult.t=t;ult.d=performance.now();$('#ind').textContent=t;cam.classList.toggle('ok',!m)}}
/* Manotazo (x.q: palabra en la que se apartan las pantallas). Solo guía: no queda en la grabación */
const pone=()=>{const g=$('#gri');ver(g,toma().q!=null);g.classList.remove('fuera');g.innerHTML='<b></b>'.repeat(6)};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function corre(graba){if(!flujo)return;const x=toma(),f=flujo;ac?.resume();cam.classList.add('gr');$('#bar i').style.width=0;historia=[];const ps=[...document.querySelectorAll('#tex i')];ps.forEach(p=>p.classList.remove('ya'));
  for(const n of [3,2,1]){$('#cue').textContent=n;$('#ind').textContent=n===3?(graba?'Mire al lente':'Ensayo: todavía no se graba'):$('#ind').textContent;await nap(850);if(flujo!==f)return}
  $('#cue').textContent='';$('#ind').textContent=graba?'Grabando':'Ensayo';
  let mr,tr=[],fin;if(graba){const tipo=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4','video/webm;codecs=h264,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported(t));mr=new MediaRecorder(f,{mimeType:tipo,videoBitsPerSecond:Math.min(vid.videoWidth,vid.videoHeight)>=1080?12e6:8e6,audioBitsPerSecond:160e3});mr.ondataavailable=e=>e.data.size&&tr.push(e.data);fin=new Promise(r=>mr.onstop=r);mr.start()}
  const t0=performance.now(),n0=cuadros,b=new Float32Array(1024);let vol=0,gol=0;pone();
  while(performance.now()-t0<x.s*1000){if(flujo!==f)return;const u=(performance.now()-t0)/1000;$('#bar i').style.width=u/x.s*100+'%';an.getFloatTimeDomainData(b);vol=Math.max(vol,Math.sqrt(b.reduce((a,v)=>a+v*v,0)/b.length));
    const k=Math.floor((u-1)/(x.s-2.4)*ps.length);ps.forEach((p,i)=>p.classList.toggle('ya',i<=k));if(x.q!=null&&k>=x.q&&!gol){gol=u;$('#gri').classList.add('fuera');$('#cue').textContent='¡Ya!';setTimeout(()=>$('#cue').textContent='',500)}await nap(60)}
  const dio=vid.requestVideoFrameCallback?Math.round((cuadros-n0)/(performance.now()-t0)*1000):0;q0=0;ps.forEach(p=>p.classList.remove('ya'));
  if(!graba){cam.classList.remove('gr');$('#bar i').style.width=0;if(x.q!=null)pone();ult.t=x.f&&vol<(x.e?.07:.025)?'Más fuerza: dígalo como si lo oyeran al otro lado de la calle':'¡Eso es! Ensaye otra vez o grabe';$('#ind').textContent=ult.t;ult.d=performance.now()+2600;return}
  mr.stop();await fin;const blob=new Blob(tr,{type:mr.mimeType.split(';')[0]});S.video={blob,vol,gol,ancho:vid.videoWidth,alto:vid.videoHeight,cps:dio,h:[]};apaga();ver(cam,0);revisa()}
$('#ens').onclick=()=>corre(0);$('#gra').onclick=()=>corre(1);
function notas(){const x=toma(),v=S.video,h=v.h,pr=k=>h.reduce((a,c)=>a+c[k],0)/h.length,n=[];
  if(x.f&&v.vol<.025)n.push('Casi no se le oye. Hable más fuerte o acérquese al celular.');else if(x.e&&v.vol<.07)n.push('Le faltó fuerza a la voz. Repítala con más ganas.');
  if(h.length>4){if(h.filter(c=>c.ojos>.55).length>h.length*.45)n.push('Se le fue la mirada del lente en buena parte de la toma.');if(x.r===2&&Math.max(...h.map(c=>c.son))<.45)n.push('Faltó sonrisa. Hágala más grande de lo que cree necesario.');if(pr('alto')>.24)n.push('Quedó muy cerca del celular.')}
  if(v.cps&&v.cps<22)n.push('La imagen quedó a saltos. Ponga más luz al frente, cierre las demás aplicaciones y repítala.');
  if(Math.min(v.ancho,v.alto)<720)n.push(`Quedó grabada en ${v.ancho} × ${v.alto}, menos de lo que necesita el video. Abra la guía en Chrome y repítala.`);
  $('#rt').textContent=n.length?'Mírela antes de decidir':'¡Muy buena toma!';$('#rn').innerHTML=(n.length?n:['Se oye y se ve bien. Mírela y, si le gusta, guárdela.']).map(t=>`<li>${t}</li>`).join('')}
/* La mirada y la sonrisa se revisan sobre la toma ya grabada, en su primera pasada */
function repasa(){const v=S.video,el=$('#ver'),t0=performance.now();sigue=0;const k=setInterval(()=>{if(S.video!==v||$('#rev').hidden||performance.now()-t0>15000||!cara)return clearInterval(k);if(!el.videoWidth||el.paused||performance.now()<sigue+250)return;try{const c=rostro(el,parte(el));if(c)v.h.push(c)}catch{}if(v.h.length>4)notas()},200)}
function revisa(){const v=S.video;notas();$('#rs').textContent='';$('#que').disabled=false;
  if(S.url)URL.revokeObjectURL(S.url);S.url=URL.createObjectURL(v.blob);$('#ver').src=S.url;ver($('#rev'),1);$('#ver').play().catch(()=>{});repasa()}
$('#rep').onclick=()=>{$('#ver').pause();ver($('#rev'),0);abre()};
$('#que').onclick=async()=>{const b=$('#que'),v=S.video,x=toma(),id=idt(),av=$('#rs');b.disabled=true;av.textContent='Guardando la toma. No cierre la página…';await listo;
  const dato={persona:QUIEN[S.quien],toma:x.n,frase:x.f,ancho:v.ancho,alto:v.alto,cuadros:v.cps,volumen:+v.vol.toFixed(3),peso:v.blob.size,tipo:v.blob.type,golpe:+(v.gol||0).toFixed(2),fecha:new Date().toISOString()};
  try{if(S.assets&&S.db&&v.blob.size<32*2**20){const a=await S.assets.upload(v.blob),antes=S.hechas[id]?.video;await S.db.doc('tomas/'+id).set({...dato,video:a.id});if(antes)S.assets.delete(antes).catch(()=>{});S.hechas[id]=dato}
    else if(S.bajar||WEB){const arch=nombre(id,/mp4/.test(v.blob.type)?'mp4':'webm');if(S.bajar)await S.bajar.save({filename:arch,data:v.blob});else baja(v.blob,arch);S.hechas[id]={...dato,aqui:1,arch};S.ultima={id,arch,blob:v.blob};guarda('suyas',JSON.stringify({...suyas(),[id]:{aqui:1,arch}}))}else throw{code:'sin-sitio'};
    $('#ver').pause();ver($('#rev'),0);ver($('#fic'),0);lista();scrollTo(0,0);if(WEB)sube(id)}
  catch(e){b.disabled=false;av.textContent=e.code==='sin-sitio'||e.code==='not_granted'?'Aquí no se puede guardar. Abra el enlace en Chrome o Safari con su cuenta de Claude.':`No se guardó (${e.code||e.message}). La toma sigue aquí: toque otra vez «Me quedo con esta».`}};
const mio=/^#(andres|cristian|j)=([\w-]{20,80})/.exec(location.hash);if(mio||WEB&&TOMAS[lee('q')]&&lee('pend')){if(mio){const k=/&k=(\w{16,60})/.exec(location.hash);if(k)guarda('cl-'+mio[1],k[1])}if(!mio){S.quien=lee('q');lista()}else{guarda('dr-'+mio[1],mio[2]);if(!lee('sig')){S.quien=mio[1];guarda('q',mio[1]);lista()}}ver($('#ini'),!S.quien);ver($('#lis'),!!S.quien)}
/* Después de cada toma hay que subirla: esta ventana no deja seguir hasta que la persona diga que ya quedó o que la sube después */
function drive(u){const id=u.split('/').pop();return /Android/i.test(navigator.userAgent)?`intent://drive.google.com/drive/folders/${id}#Intent;scheme=https;package=com.google.android.apps.docs;S.browser_fallback_url=${encodeURIComponent(u)};end`:u}
const marca=(ids,v)=>{const m=suyas();ids.forEach(i=>{if(m[i]){m[i].sub=v;S.hechas[i]={...S.hechas[i],...m[i]}}});guarda('suyas',JSON.stringify(m))};
function sube(id,abrio){if(ENVIO&&lee('cl-'+S.quien))return directo(id);const x=suyas()[id],u=carpeta();if(!x||!u){guarda('pend','');return}guarda('pend',id+(abrio?'|1':''));$('#subn').textContent=x.arch;$('#suba').href=drive(u);if(!/Android/i.test(navigator.userAgent))$('#suba').target='_blank';
  $('#subt').textContent=abrio?'¿Ya quedó en su carpeta?':'Ahora suba esta toma';$('#suba').textContent=abrio?'Abrir Drive otra vez':'Subir mi toma';$('#suba').classList.toggle('otra',!!abrio);ver($('#subsi'),!!abrio);ver($('#subno'),!!abrio);ver($('#subg'),!!abrio&&S.ultima?.id===id);ver($('#sub'),1);pasos(x.arch)}
const cierra=v=>{const id=(lee('pend')||'').split('|')[0];if(v)marca([id],1);guarda('pend','');clearInterval(S.pasa);ver($('#sub'),0);ver($('#dire'),0);lista();scrollTo(0,0)};
$('#suba').addEventListener('click',()=>{const id=lee('pend').split('|')[0];setTimeout(()=>sube(id,1),700)});
$('#subsi').onclick=()=>cierra(1);$('#subno').onclick=()=>cierra(0);$('#subg').onclick=()=>{baja(S.ultima.blob,S.ultima.arch);$('#subt').textContent='Quedó otra vez en Descargas'};
/* Muestra cómo se ve Drive en cada paso */
const DICE=['Toque el signo + de abajo a la derecha','Toque «Subir»','Escoja su archivo en Descargas'];
function pasos(n){$('#dfile').textContent=n;let k=0;const va=i=>{k=i;$('#drv').dataset.p=i;$('#dice').innerHTML=`<b>${i+1}.</b> ${DICE[i]}`;[...$('#dps').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};clearInterval(S.pasa);va(0);S.pasa=setInterval(()=>va((k+1)%3),3000);$('#dps').onclick=e=>{const b=e.target.closest('button');if(b){clearInterval(S.pasa);va([...$('#dps').children].indexOf(b))}}}
/* Carga directa: manda la toma por partes a la carpeta de la persona, sin salir de la página. Si una parte falla, la repite */
const pideE=async d=>{for(let n=0;;n++){let r;try{const c=new AbortController,t=setTimeout(()=>c.abort(),90000);r=await(await fetch(ENVIO,{method:'POST',signal:c.signal,body:JSON.stringify({p:S.quien,k:lee('cl-'+S.quien),...d})})).json();clearTimeout(t)}catch{r=null}
  if(r?.ok)return r;if(r&&/clave|tope|tamaño|nombre|vencida/.test(r.error)||n>=4)throw Error(r?.error||'red');await nap([1000,3000,6000,10000][n])}};
const en64=b=>new Promise((r,f)=>{const l=new FileReader;l.onload=()=>r(l.result.split(',')[1]);l.onerror=f;l.readAsDataURL(b)});
async function manda(blob,arch,avisa){const {u}=await pideE({a:'inicio',n:arch,t:blob.size}),P=3*2**20;let i=0;avisa(0);
  for(let v=0;v<400;v++){const r=await pideE({a:'parte',u,i,d:await en64(blob.slice(i,i+P))});i=r.va;avisa(i/blob.size);if(r.fin)return}throw Error('red')}
function directo(id,blob){const x=suyas()[id];if(!x)return;guarda('pend',id);blob||=S.ultima?.id===id?S.ultima.blob:null;const t=$('#dirt'),p=$('#dirp'),bs=['#dirsi','#dirre','#dirno','#dirf'],solo=(...v)=>bs.forEach(b=>ver($(b),v.includes(b)));
  $('#dirn').textContent=x.arch;$('#dirb').style.width=0;ver($('#dire'),1);
  if(!blob){t.textContent='Falta subir esta toma';p.textContent='Escójala en la carpeta Descargas de su celular. Tiene este nombre:';solo('#dirf','#dirno');$('#diri').value='';$('#diri').onchange=e=>{const f=e.target.files[0];if(f)directo(id,f)};return}
  t.textContent='Subiendo su toma…';p.textContent='No cierre la página. Se guarda sola en su carpeta:';solo();
  manda(blob,x.arch,v=>$('#dirb').style.width=Math.max(3,v*100)+'%').then(()=>{marca([id],1);guarda('pend','');t.textContent='¡Ya quedó en su carpeta!';p.textContent='Andrés ya la puede ver. Se llama:';solo('#dirsi')})
   .catch(e=>{console.warn(e.message);t.textContent='No se pudo subir';p.textContent='Revise su internet e intente otra vez. La toma no se pierde: está en Descargas.';solo('#dirre','#dirno');$('#dirre').onclick=()=>directo(id,blob)})}
$('#dirsi').onclick=()=>cierra(0);$('#dirno').onclick=()=>cierra(0);
$('#dri').addEventListener('click',e=>{const k=T().findIndex((_,k)=>S.hechas[idt(k)]?.arch&&!S.hechas[idt(k)].sub);if(ENVIO&&lee('cl-'+S.quien)&&k>=0){e.preventDefault();directo(idt(k))}});
$('#listas').onclick=()=>{marca(T().map((_,k)=>idt(k)),1);lista()};
/* Al dar permiso, la página se recarga: vuelve a la misma toma */
if(lee('sig')&&TOMAS[lee('q')]){S.quien=lee('q');S.toma=Math.min(+lee('t')||0,T().length-1);guarda('sig','');lista();ver($('#ini'),0);ver($('#lis'),1);ficha('Permiso listo. Toque otra vez «Abrir la cámara».')}
/* Si salió a Drive y la página se volvió a cargar, sigue en el mismo paso */
else if(WEB&&lee('pend')&&S.quien){const [i,a]=lee('pend').split('|');if(i.startsWith(S.quien+'-'))sube(i,a)}
}
