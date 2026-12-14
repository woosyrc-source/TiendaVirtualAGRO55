/* ===== UTILIDADES ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'Bs. '+(Number(n)||0).toFixed(2);
const pad=(n,l=4)=>String(n).padStart(l,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
function toast(m){const t=document.createElement('div');t.id='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2400)}
function modal(h){$('#modal').innerHTML=h;$('#ov').classList.remove('hidden')}
function closeModal(){$('#ov').classList.add('hidden')}
$('#ov').addEventListener('mousedown',e=>{if(e.target.id==='ov')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('✓ Copiado')}catch(e){modal('<h3>Copia el texto</h3><textarea class="in" rows="6" readonly onfocus="this.select()">'+esc(t)+'</textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn sm" onclick="closeModal()">Cerrar</button></div>')}}
function phoneWA(p){let d=String(p||'').replace(/\D/g,'');if(d.length<=8)d='591'+d;return d}
function waClean(t){
 t=String(t).normalize('NFC');
 if(S&&S.useEmoji)return t;
 const map={'•':'-','·':'-','×':'x','–':'-','—':'-','−':'-','“':'"','”':'"','‘':"'",'’':"'",'…':'...','→':'->','☐':'[ ]','✓':'OK'};
 t=t.replace(/[•·×–—−“”‘’…→☐✓]/g,c=>map[c]);
 t=t.replace(/[\u{1F000}-\u{1FFFF}\u{2190}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}\u{FFFD}]/gu,'');
 return t.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').replace(/ {2,}/g,' ').trim();
}
function waURL(phone,text){return 'https://wa.me/'+phoneWA(phone)+'?text='+encodeURIComponent(waClean(text))}
function openWA(phone,text){const u=waURL(phone,text);const w=window.open(u,'_blank');if(!w)location.href=u}
function genCode(){const a='ABCDEFGHJKMNPQRTUVWXYZ2346789';let c='';for(let i=0;i<6;i++)c+=a[Math.floor(Math.random()*a.length)];return c}

/* ===== CONEXIÓN EN LÍNEA (Firebase Realtime Database) ===== */
const DB_URL=''; /* <<< PEGA AQUÍ LA DIRECCIÓN DE TU BASE DE DATOS, entre las comillas. Ej: 'https://agro55-xxxx-default-rtdb.firebaseio.com' */
const ONLINE=!!DB_URL.trim();
const dbU=p=>DB_URL.trim().replace(/\/$/,'')+'/'+p+'.json';
async function dbReq(p,method,data){const r=await fetch(dbU(p),{method,headers:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});if(!r.ok)throw new Error('db');return r.json()}
const dbGet=p=>dbReq(p,'GET'),dbPut=(p,d)=>dbReq(p,'PUT',d),dbDel=p=>dbReq(p,'DELETE');
const CAT=['products','branches','tiers','minBoxes','waBiz','site','pay','wholePin'];
async function loadCatalog(){if(!ONLINE)return;try{const c=await dbGet('catalog');if(c){CAT.forEach(k=>{if(c[k]!==undefined)S[k]=c[k]});S.site=Object.assign({},S.site);save();render()}}catch(e){}}
async function publishCatalog(){if(!ONLINE)return;try{await dbPut('catalog',Object.fromEntries(CAT.map(k=>[k,S[k]])));toast('Publicado en línea')}catch(e){toast('No se pudo publicar en línea')}}
async function saveOrder(o){const i=S.orders.findIndex(x=>x.ticket===o.ticket);if(i>=0)S.orders[i]=o;else S.orders.push(o);save();if(ONLINE)await dbPut('orders/'+o.ticket,o)}
function pushOrder(o){saveOrder(o).catch(()=>toast('No se pudo guardar en línea'))}
async function refreshOrders(){if(!ONLINE)return;try{const r=await dbGet('orders');S.orders=Object.values(r||{}).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);save()}catch(e){}}
function softRender(){const a=document.activeElement;if($('#ov').classList.contains('hidden')&&!(a&&['INPUT','SELECT','TEXTAREA'].includes(a.tagName)))render()}
async function poll(){if(view==='staff'&&ONLINE){await refreshOrders();softRender()}else if(view==='track'&&tcur)trackRefresh()}
function readImg(file,cb,max=420){if(!file)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.78))};im.src=r.result};r.readAsDataURL(file)}
function shade(h,p){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v+Math.round(255*p)));return '#'+((1<<24)+(f(n>>16)<<16)+(f((n>>8)&255)<<8)+f(n&255)).toString(16).slice(1)}
function applyTheme(){
 const t=S.site,r=document.documentElement.style;
 r.setProperty('--bg',t.bg);r.setProperty('--blue',t.card);r.setProperty('--blue2',shade(t.card,-.07));r.setProperty('--acc',t.accent);r.setProperty('--hov',shade(t.accent,-.1));r.setProperty('--ink',t.ink);r.setProperty('--dark',shade(t.ink,-.05));
 $('#brand').innerHTML=(t.logo?`<img src="${t.logo}" alt="">`:'')+esc(t.title);document.title=t.title+' · Tienda y pedidos';
}
const visible=p=>p.show!==false;
const picHTML=p=>p.img?`<img src="${p.img}" alt="${esc(p.name)}">`:esc(p.emoji);
const payLabel=o=>{const p=o.pay||{};const m={efectivo:'Efectivo',qr:'QR',transferencia:'Transferencia'}[p.method]||'—';const st=p.status==='verificado'?(p.method==='efectivo'?'Cobrado':'Pago verificado'):p.status==='rechazado'?'Pago rechazado':(p.method==='efectivo'?'Por cobrar':'Por verificar');return {m,st}};
const payTxt=o=>o.pay?payLabel(o).m+' - '+payLabel(o).st:'—';

/* ===== SEGUIR PEDIDO ===== */
let tcur=null;
function vTrack(m){
 m.innerHTML=`<h1 class="t">Seguir mi pedido</h1><p class="s">Escribe tu número de ticket y tu código</p>
 <div class="panel" style="max-width:480px;margin:0 auto 20px"><label class="f">N° de ticket</label><input class="in" id="tk" placeholder="A55-1213-K7M" style="text-transform:uppercase"><label class="f">Código</label><input class="in" id="tc" placeholder="K7M2QX" style="text-transform:uppercase" onkeydown="if(event.key==='Enter')trackGo()"><div style="margin-top:14px"><button class="btn dark" onclick="trackGo()">Ver estado</button></div></div>
 ${S.myOrders.length?`<div class="row" style="justify-content:center;margin-bottom:14px"><small>Mis pedidos en este dispositivo:</small>${[...S.myOrders].reverse().slice(0,8).map(x=>`<button class="btn sm" onclick="trackOpen('${x.ticket}','${x.code}')">${x.ticket}</button>`).join('')}</div>`:''}<div id="tres" style="max-width:640px;margin:0 auto"></div>`;
 if(tcur)trackRefresh();
}
function trackOpen(t,c){view='track';render();$('#tk').value=t;$('#tc').value=c;trackGo()}
async function trackGet(t){return ONLINE?await dbGet('orders/'+encodeURIComponent(t)):(S.orders.find(o=>o.ticket===t)||null)}
async function trackGo(){
 const t=$('#tk').value.trim().toUpperCase(),c=$('#tc').value.trim().toUpperCase();if(!t||!c)return toast('Escribe ticket y código');
 $('#tres').innerHTML='<p class="s">Buscando...</p>';
 try{const o=await trackGet(t);if(!o||o.code!==c){tcur=null;$('#tres').innerHTML='<div class="panel">No encontramos ese pedido. Revisa el ticket y el código.</div>';return}
  tcur={t,c};if(!S.myOrders.some(x=>x.ticket===t)){S.myOrders.push({ticket:t,code:c});save()}$('#tres').innerHTML=trackHTML(o)}
 catch(e){$('#tres').innerHTML='<div class="panel">No hay conexión. Intenta de nuevo.</div>'}
}
async function trackRefresh(){if(!tcur||!$('#tres'))return;try{const o=await trackGet(tcur.t);if(o&&o.code===tcur.c)$('#tres').innerHTML=trackHTML(o)}catch(e){}}
function trackHTML(o){
 const an=o.status==='anulado',idx={espera:0,confirmado:1,listo:2,entregado:3}[o.status],rec=o.delivery==='recojo';
 const labs=['Recibido','Confirmado / Preparando',rec?'Listo para recojo':'En camino',rec?'Recogido':'Entregado'];
 const msg={espera:'Tu pedido fue recibido y está en espera de confirmación.',confirmado:'Tu pedido está confirmado y lo estamos preparando.',listo:rec?'¡Tu pedido está listo! Puedes recogerlo en: '+o.place:'Tu pedido va en camino a: '+o.place,entregado:rec?'Tu pedido ya fue recogido. ¡Gracias!':'Tu pedido fue entregado. ¡Gracias!',anulado:'Este pedido fue anulado. Escríbenos por WhatsApp si tienes dudas.'}[o.status];
 const pl=payLabel(o);
 return `<div class="order"><div class="row" style="justify-content:space-between"><b style="font-size:20px">${esc(o.ticket)}</b><span class="badge ${an?'b-bad':'b-bl'}">${an?'Anulado':labs[idx]}</span></div>
 ${an?'':`<div class="tl">${labs.map((l,i)=>`<div class="${i<idx?'done':i===idx?'on':''}">${l}</div>`).join('')}</div>`}<p><b>${esc(msg)}</b></p>
 <pre>${esc(o.items.map(i=>`${i.qty} x ${i.name} (${i.unit}): ${money(i.sub)}`).join('\n'))}</pre><div class="row" style="justify-content:space-between"><b>Total</b><b>${money(o.total)}</b></div>
 <p>Pago: ${pl.m} · <b>${pl.st}</b>${o.pay&&o.pay.status==='rechazado'&&o.pay.note?' ('+esc(o.pay.note)+')':''}</p><small>Se actualiza solo cada 15 segundos.</small></div>`;
}
/* ===== PAGOS (personal) ===== */
let pf='pend';
function sPagos(m){
 const L=[...S.orders].reverse().filter(o=>o.status!=='anulado'&&o.pay&&(pf==='all'||(pf==='pend'&&o.pay.status==='pendiente')||o.pay.status===pf));
 m.innerHTML=`<div class="row" style="margin-bottom:14px"><select class="in" style="width:auto" aria-label="Filtro" onchange="pf=this.value;render()"><option value="pend">Por verificar / cobrar</option><option value="verificado" ${pf==='verificado'?'selected':''}>Verificados</option><option value="rechazado" ${pf==='rechazado'?'selected':''}>Rechazados</option><option value="all" ${pf==='all'?'selected':''}>Todos</option></select></div>
 ${L.length?L.map(o=>{const p=o.pay,pl=payLabel(o);return `<div class="order"><div class="row" style="justify-content:space-between"><b style="font-size:18px">${o.ticket}</b><span class="badge ${p.status==='verificado'?'b-ok':p.status==='rechazado'?'b-bad':'b-mid'}">${pl.st}</span></div>
 <div><b>${esc(o.name)}</b> · ${esc(o.phone||'—')}<br>Método: <b>${pl.m}</b>${p.ref?' · Ref: <b>'+esc(p.ref)+'</b>':''} · Total: <b>${money(o.total)}</b>${p.by?'<br><small>Revisó: '+esc(p.by)+' · '+p.date+'</small>':''}${p.note?'<br><small>Motivo: '+esc(p.note)+'</small>':''}</div>
 <div class="row" style="justify-content:flex-end;margin-top:8px">${p.proof?`<button class="btn sm" onclick="proofModal('${o.id}')">Ver comprobante</button>`:''}${p.status!=='verificado'?`<button class="btn wa sm" onclick="payOk('${o.id}')">${p.method==='efectivo'?'Marcar cobrado':'Verificar pago'}</button>`:''}${p.status!=='rechazado'&&p.method!=='efectivo'?`<button class="btn bad sm" onclick="payNoModal('${o.id}')">Rechazar</button>`:''}</div></div>`}).join(''):'<div class="panel">No hay pagos en este filtro.</div>'}`;
}
function proofModal(id){const o=S.orders.find(x=>x.id===id);modal(`<h3>Comprobante ${o.ticket}</h3><img src="${o.pay.proof}" alt="Comprobante" style="width:100%;border-radius:16px"><p>Ref: ${esc(o.pay.ref||'—')} · Total esperado: <b>${money(o.total)}</b></p><div class="row" style="justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Cerrar</button></div>`)}
function payOk(id){const o=S.orders.find(x=>x.id===id);Object.assign(o.pay,{status:'verificado',by:me(),date:now(),note:''});o.by=o.by||me();pushOrder(o);render();toast('Pago registrado')}
function payNoModal(id){modal(`<h3>Rechazar pago</h3><label class="f">Motivo (lo verá el cliente)</label><input class="in" id="pn_r" placeholder="Ej: el monto no coincide"><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Volver</button><button class="btn bad" onclick="payNo('${id}')">Rechazar</button></div>`)}
function payNo(id){const o=S.orders.find(x=>x.id===id);Object.assign(o.pay,{status:'rechazado',by:me(),date:now(),note:$('#pn_r').value.trim()||'Pago no válido'});pushOrder(o);closeModal();render()}
/* ===== APARIENCIA Y PAGOS (personal) ===== */
function sSite(m){
 const t=S.site,C=(k,l)=>`<div style="flex:1;min-width:130px"><label class="f">${l}</label><input type="color" id="st_${k}" value="${t[k]}" style="width:100%;height:42px;border:0;border-radius:12px;background:none"></div>`;
 const IM=(k,l)=>`<label class="f">${l}</label>${(k==='payqr'?S.pay.qr:t[k])?`<img src="${k==='payqr'?S.pay.qr:t[k]}" alt="" style="max-height:90px;border-radius:12px;display:block;margin-bottom:6px">`:''}<div class="row"><input type="file" accept="image/*" onchange="siteImg('${k}',this.files[0])">${(k==='payqr'?S.pay.qr:t[k])?`<button class="btn sm bad" onclick="collectSite();${k==='payqr'?'S.pay.qr':'S.site.'+k}='';save();render()">Quitar</button>`:''}</div>`;
 m.innerHTML=`<div class="panel"><h3>Cómo se ve la tienda</h3>
 <label class="f">Título</label><input class="in" id="st_title" value="${esc(t.title)}"><label class="f">Subtítulo</label><input class="in" id="st_tagline" value="${esc(t.tagline)}">
 <label class="f">Texto de bienvenida</label><textarea class="in" rows="2" id="st_welcome">${esc(t.welcome)}</textarea><label class="f">Texto al pie</label><input class="in" id="st_footer" value="${esc(t.footer)}">
 ${IM('logo','Logo (aparece arriba)')}${IM('banner','Imagen de portada (banner)')}
 <div class="row" style="margin-top:6px">${C('bg','Fondo')}${C('card','Tarjetas y botones')}${C('accent','Acento')}${C('ink','Texto')}</div>
 <p><small>Las fotos de los productos se cambian en Ajustes → Productos → Editar.</small></p></div>
 <div class="panel"><h3>Datos de pago (los ve el cliente al pagar)</h3>${IM('payqr','Imagen del QR')}<label class="f">Cuenta bancaria / instrucciones</label><textarea class="in" rows="4" id="pay_info">${esc(S.pay.info)}</textarea></div>
 <div class="row"><button class="btn dark" onclick="saveSite()">Guardar y publicar</button><button class="btn" onclick="go('shop')">Ver la tienda</button><button class="btn sm" onclick="ask('¿Volver a los colores originales?',()=>{Object.assign(S.site,{bg:'#F2EDE0',card:'#C5D0DA',accent:'#8fa2b4',ink:'#4A4A4A'});save();render();publishCatalog()})">Colores originales</button></div>`;
}
function collectSite(){['title','tagline','welcome','footer','bg','card','accent','ink'].forEach(k=>{const e=$('#st_'+k);if(e)S.site[k]=e.value});const i=$('#pay_info');if(i)S.pay.info=i.value}
function siteImg(k,file){collectSite();readImg(file,d=>{if(k==='payqr')S.pay.qr=d;else S.site[k]=d;save();render();toast('Imagen cargada. Pulsa Guardar y publicar.')},k==='banner'?1100:420)}
function saveSite(){collectSite();save();render();publishCatalog()}
/* ===== CONFIRMAR, IMPRIMIR, VENTAS ===== */
let _cb=null;
function ask(msg,fn,btn='Aceptar'){_cb=fn;modal(`<h3>Confirmar</h3><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Cancelar</button><button class="btn bad" onclick="closeModal();_cb&&_cb()">${btn}</button></div>`)}
const DOCCSS=`body{font-family:Arial,Helvetica,sans-serif;color:#000;margin:0;padding:14px;font-size:13px}table{border-collapse:collapse;width:100%;margin-top:6px}td,th{border:1px solid #444;padding:5px;font-size:12px;text-align:left;vertical-align:top}th{background:#e6e6e6}.c{text-align:center}.r{text-align:right}.big{font-size:18px;font-weight:bold}.xl{font-size:26px;font-weight:bold}.tk{width:72mm;font-size:12px}.tk table td,.tk table th{border:0;border-bottom:1px dashed #666;padding:3px 2px;background:none}.hr{border-top:1px dashed #000;margin:7px 0}.box{border:2px solid #000;padding:6px;border-radius:6px;margin-top:6px}.row2{display:flex;justify-content:space-between;gap:14px}.sign{margin-top:50px;display:flex;justify-content:space-around;text-align:center}.sign div{border-top:1px solid #000;padding-top:4px;width:40%}.noprint{background:#C5D0DA;padding:10px;margin:-14px -14px 14px;text-align:center}.noprint button{padding:8px 22px;font-size:15px;border:0;border-radius:20px;background:#8fa2b4;color:#fff;font-weight:bold;cursor:pointer}@media print{.noprint{display:none}@page{margin:10mm}}`;
function fullDoc(t,body){return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(t)}</title><style>${DOCCSS}</style></head><body><div class="noprint">Si no se abrió la impresión, pulsa: <button onclick="window.print()">🖨 Imprimir</button></div>${body}</body></html>`}
function printDoc(t,body){
 const html=fullDoc(t,body),w=window.open('','_blank','width=900,height=720');
 if(w){w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>{try{w.print()}catch(e){}},500);return}
 const fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(fr);
 fr.contentDocument.open();fr.contentDocument.write(html);fr.contentDocument.close();
 setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=t+'.html';a.click();toast('Se descargó el archivo: ábrelo y pulsa Ctrl+P')}setTimeout(()=>fr.remove(),4000)},500);
}
const byName=o=>o.by||me()||'—';
const docHead=()=>`<div class="c"><div class="big">AGRO55</div><div>Frutas deshidratadas</div><div>WhatsApp: ${esc(S.waBiz)}</div></div>`;
const tipoP=o=>o.delivery==='envio'?'Envío a domicilio':'Recojo en sucursal';
function ticketDoc(o){return `<div class="tk">${docHead()}<div class="hr"></div><div class="c big">${o.kind==='mayor'?'TICKET MAYORISTA':'TICKET DE PEDIDO'}</div><div class="c xl">${o.ticket}</div><div class="c">Código: <b>${o.code}</b></div><div class="hr"></div>
 <div>Fecha: ${o.date}<br>Cliente: <b>${esc(o.name)}</b><br>Tel: ${esc(o.phone||'—')}<br>Tipo de pedido: <b>${tipoP(o)}</b><br>Entrega: ${esc(o.place)}</div><div class="hr"></div>
 <table><tr><th>Cant</th><th>Detalle</th><th class="r">Subt.</th></tr>${o.items.map(i=>`<tr><td>${i.qty}</td><td>${esc(i.name)}<br><small>${esc(i.unit)} · ${i.price.toFixed(2)} c/u</small></td><td class="r">${i.sub.toFixed(2)}</td></tr>`).join('')}</table>
 <div class="hr"></div>${o.discount?`<div class="r">Subtotal: ${o.subtotal.toFixed(2)}<br>Descuento: −${o.discount.toFixed(2)}</div>`:''}<div class="r big">TOTAL ${money(o.total)}</div><div>Estado: ${stLabel(o,o.status)}</div><div>Pago: ${payTxt(o)}</div>${o.obs?`<div>Obs: ${esc(o.obs)}</div>`:''}<div class="hr"></div><div>Atendido por: <b>${esc(byName(o))}</b></div><div class="c" style="margin-top:6px">¡Gracias por su compra!</div></div>`}
function comandaDoc(o){return `<div class="tk"><div class="c xl">COMANDA</div><div class="c big">${o.ticket}</div><div class="c">${o.date}</div><div class="hr"></div>
 <div>Cliente: <b>${esc(o.name)}</b> · ${esc(o.phone||'')}</div><div class="box"><b>${tipoP(o).toUpperCase()}</b><br>${esc(o.place)}</div>${o.obs?`<div class="box"><b>OBS:</b> ${esc(o.obs)}</div>`:''}
 <table><tr><th>Cant</th><th>Producto</th><th>OK</th></tr>${o.items.map(i=>`<tr><td class="xl">${i.qty}</td><td><b>${esc(i.name)}</b><br>${esc(i.unit)}</td><td>☐</td></tr>`).join('')}</table>
 <div class="hr"></div><div class="big">Total: ${o.items.reduce((a,i)=>a+i.qty,0)} unid. · ${money(o.total)}</div><div>Estado: ${stLabel(o,o.status)}</div><div>Atendido por: <b>${esc(byName(o))}</b></div><br>Preparado por: ________<br><br>Entregado a: ________</div>`}
function notaDoc(o){return `<div class="row2"><div><div class="xl">AGRO55</div><div>Frutas deshidratadas</div><div>WhatsApp: ${esc(S.waBiz)}</div></div><div class="box c"><div class="big">NOTA DE VENTA</div><div class="big">${o.ticket}</div><div>Código: ${o.code}</div></div></div><div class="hr"></div>
 <div class="row2"><div><b>Fecha:</b> ${o.date}<br><b>Cliente:</b> ${esc(o.name)}<br><b>Teléfono:</b> ${esc(o.phone||'—')}</div><div><b>Tipo de pedido:</b> ${tipoP(o)}<br><b>Entrega:</b> ${esc(o.place)}<br><b>Estado:</b> ${stLabel(o,o.status)}<br><b>Pago:</b> ${payTxt(o)}</div></div>
 <table><tr><th>Producto</th><th>Presentación</th><th class="r">Cant.</th><th class="r">P. unit.</th><th class="r">Subtotal</th></tr>${o.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.unit)}</td><td class="r">${i.qty}</td><td class="r">${i.price.toFixed(2)}</td><td class="r">${i.sub.toFixed(2)}</td></tr>`).join('')}
 ${o.discount?`<tr><td colspan="4" class="r">Descuento mayorista</td><td class="r">−${o.discount.toFixed(2)}</td></tr>`:''}<tr><td colspan="4" class="r"><b>TOTAL Bs.</b></td><td class="r big">${o.total.toFixed(2)}</td></tr></table>${o.obs?`<p><b>Observaciones:</b> ${esc(o.obs)}</p>`:''}<p><b>Atendido por:</b> ${esc(byName(o))}</p><div class="sign"><div>Entregué conforme</div><div>Recibí conforme</div></div>`}
function docOrder(id,kind){const o=S.orders.find(x=>x.id===id);const d={ticket:['Ticket',ticketDoc],comanda:['Comanda',comandaDoc],nota:['Nota de venta',notaDoc]}[kind];printDoc(d[0]+' '+o.ticket,d[1](o))}
function printModal(id){const o=S.orders.find(x=>x.id===id);modal(`<h3>Imprimir ${o.ticket}</h3><p>Cliente: <b>${esc(o.name)}</b> · Total ${money(o.total)}<br>Atendido por: <b>${esc(byName(o))}</b></p><div class="row"><button class="btn dark" onclick="docOrder('${id}','ticket')">🧾 Ticket detallado</button><button class="btn dark" onclick="docOrder('${id}','comanda')">📋 Comanda</button><button class="btn dark" onclick="docOrder('${id}','nota')">📄 Nota de venta</button></div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn sm" onclick="closeModal()">Cerrar</button></div>`)}
/* Ventas */
let vf={period:'hoy',by:'all'};
function ventasList(){const t=now().slice(0,10);return S.orders.filter(o=>o.status!=='anulado'&&(vf.period==='all'||o.date.startsWith(t))&&(vf.by==='all'||(o.by||'Sin asignar')===vf.by)).reverse()}
function sVentas(m){
 const L=ventasList(),tot=L.reduce((a,o)=>a+o.total,0),ent=L.filter(o=>o.status==='entregado').reduce((a,o)=>a+o.total,0),an=S.orders.filter(o=>o.status==='anulado').length,cob=L.filter(o=>o.pay&&o.pay.status==='verificado').reduce((a,o)=>a+o.total,0);
 const by={};L.forEach(o=>{const k=o.by||'Sin asignar';by[k]=by[k]||{n:0,t:0};by[k].n++;by[k].t+=o.total});
 const names=[...S.staff.map(p=>p.name),'Sin asignar'];
 m.innerHTML=`<div class="row" style="margin-bottom:14px"><select class="in" style="width:auto" aria-label="Periodo" onchange="vf.period=this.value;render()"><option value="hoy">Hoy</option><option value="all" ${vf.period==='all'?'selected':''}>Todas las fechas</option></select>
 <select class="in" style="width:auto" aria-label="Personal" onchange="vf.by=this.value;render()"><option value="all">Todo el personal</option>${names.map(n=>`<option ${vf.by===n?'selected':''}>${esc(n)}</option>`).join('')}</select><button class="btn dark sm" onclick="manualModal()">+ Nuevo pedido (mostrador)</button><button class="btn sm" onclick="printVentas()">🖨 Imprimir reporte</button></div>
 <div class="grid g3" style="margin-bottom:16px"><div class="card"><div>Ventas registradas</div><div class="price">${L.length}</div></div><div class="card"><div>Total registrado</div><div class="price">${money(tot)}</div></div><div class="card"><div>Total entregado</div><div class="price">${money(ent)}</div><small>${an} anulado(s) no cuentan</small></div><div class="card"><div>Pago verificado / cobrado</div><div class="price">${money(cob)}</div></div></div>
 ${Object.keys(by).length?`<div class="panel"><h3>Por personal</h3><table class="t"><tr><th>Personal</th><th>Ventas</th><th>Total</th></tr>${Object.entries(by).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td><td>${money(v.t)}</td></tr>`).join('')}</table></div>`:''}
 ${L.length?`<div style="overflow-x:auto"><table class="t"><tr><th>Ticket</th><th>Fecha</th><th>Cliente</th><th>Tipo</th><th>Total</th><th>Estado</th><th>Pago</th><th>Atendió</th></tr>${L.map(o=>`<tr><td>${o.ticket}</td><td>${o.date}</td><td>${esc(o.name)}</td><td>${tipoP(o)}</td><td><b>${money(o.total)}</b></td><td>${stLabel(o,o.status)}</td><td>${payTxt(o)}</td><td>${esc(o.by||'—')}</td></tr>`).join('')}</table></div>`:'<div class="panel">Aún no hay ventas registradas en este periodo. Cada pedido que no esté anulado se registra aquí automáticamente.</div>'}`;
}
function printVentas(){const L=ventasList();printDoc('Reporte de ventas',`<div class="big">AGRO55 – Reporte de ventas</div><p>Periodo: ${vf.period==='hoy'?'Hoy ('+now().slice(0,10)+')':'Todas las fechas'} · Filtro: ${esc(vf.by==='all'?'Todo el personal':vf.by)}<br>Impreso por: <b>${esc(me())}</b> · ${now()}</p>${L.length?`<table><tr><th>Ticket</th><th>Fecha</th><th>Cliente</th><th>Tipo</th><th>Estado</th><th>Atendió</th><th class="r">Total</th></tr>${L.map(o=>`<tr><td>${o.ticket}</td><td>${o.date}</td><td>${esc(o.name)}</td><td>${tipoP(o)}</td><td>${stLabel(o,o.status)}</td><td>${esc(o.by||'—')}</td><td class="r">${o.total.toFixed(2)}</td></tr>`).join('')}<tr><td colspan="6" class="r"><b>TOTAL (${L.length} ventas)</b></td><td class="r big">${L.reduce((a,o)=>a+o.total,0).toFixed(2)}</td></tr></table>`:'<p>Sin ventas.</p>'}`)}
/* Pedido de mostrador */
let mf={name:'',phone:'',delivery:'recojo',place:'',branch:'b1',obs:'',pay:'efectivo',ref:'',proof:'',q:{}};
function manualModal(){
 modal(`<h3>Nuevo pedido / venta de mostrador</h3><p><small>Registrado por ${esc(me())}. Se guarda como Entregado.</small></p>
 ${S.products.map(p=>`<div class="row" style="margin-bottom:6px"><span style="flex:1">${esc(p.emoji)} ${esc(p.name)} <small>(${money(p.price)})</small></span><input class="in" type="number" min="0" style="width:80px;text-align:center" aria-label="Cantidad ${esc(p.name)}" value="${mf.q[p.id]||0}" oninput="mf.q['${p.id}']=Math.max(0,parseInt(this.value)||0);mfSum()"></div>`).join('')}
 <div style="text-align:right;font-size:22px;font-weight:800;margin:8px 0" id="mfs"></div>${custForm(mf,'mf','manualModal()',true)}${payForm(mf,'mf','manualModal()')}
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Cancelar</button><button class="btn dark" onclick="saveManual()">Registrar venta</button></div>`);mfSum();
}
const mfTotal=()=>S.products.reduce((a,p)=>a+(mf.q[p.id]||0)*p.price,0);
function mfSum(){$('#mfs').textContent='Total: '+money(mfTotal())}
async function saveManual(){
 const items=S.products.filter(p=>mf.q[p.id]>0).map(p=>({name:p.name,unit:p.unit,qty:mf.q[p.id],price:p.price,sub:mf.q[p.id]*p.price}));
 if(!items.length)return toast('Agrega al menos un producto');
 const o=await newOrder('retail',mf,items,mfTotal(),0,{channel:'mostrador',by:me(),status:'entregado',payStatus:'verificado'},true);if(!o)return;
 mf={name:'',phone:'',delivery:'recojo',place:'',branch:'b1',obs:'',pay:'efectivo',ref:'',proof:'',q:{}};render();printModal(o.id);toast('Venta registrada '+o.ticket);
}

/* ===== DATOS ===== */
const KEY='agro55_tienda_v2';
const TPL={
 cliente_nuevo:['Cliente → AGRO55 (compra en línea)','Hola AGRO55,\nSoy *{nombre}* y acabo de hacer un pedido.\n\n*Ticket:* {ticket}\n*Código:* {codigo}\n*Tipo de pedido:* {tipo_pedido}\n*Entrega:* {entrega}\n\n*Detalle:*\n{detalle}\n\n*TOTAL: {total}*'],
 cliente_mayorista:['Cliente → AGRO55 (mayorista, ticket de espera)','Hola AGRO55,\nSoy *{nombre}* y envié una solicitud al por mayor.\n\n*Ticket de espera:* {ticket}\n*Código de confirmación:* {codigo}\n*Tipo de pedido:* {tipo_pedido}\n*Entrega:* {entrega}\n\n*Detalle:*\n{detalle}\n\n*TOTAL: {total}*'],
 recibido:['Pedido recibido (En espera)','Hola *{nombre}*, recibimos tu pedido *{ticket}* (código {codigo}).\nTipo de pedido: {tipo_pedido}.\n\n{detalle}\n\n*Total: {total}*\nEn breve te confirmamos. ¡Gracias por elegir AGRO55!'],
 espera_mayorista:['Mayorista en espera (por confirmar)','Hola *{nombre}*, tu solicitud al por mayor *{ticket}* está en espera de confirmación.\n\n*Tu código de confirmación es: {codigo}*\nTipo de pedido: {tipo_pedido}.\nTotal estimado: {total}\n\nNuestro equipo la revisará y te escribirá pronto.'],
 confirmado:['Pedido confirmado / en preparación','Hola *{nombre}*, tu pedido *{ticket}* fue CONFIRMADO y ya lo estamos preparando.\n\nCódigo: {codigo}\nTipo de pedido: {tipo_pedido}\nTotal: {total}'],
 listo_recojo:['Listo para recojo en sucursal','Hola *{nombre}*, tu pedido *{ticket}* está LISTO PARA RECOGER.\n\nLugar: {entrega}\nPresenta tu código: *{codigo}*\nTotal: {total}'],
 en_camino:['En camino (envío)','Hola *{nombre}*, tu pedido *{ticket}* va EN CAMINO.\n\nDirección: {entrega}\nCódigo: {codigo}\nTotal a cancelar: {total}'],
 entregado:['Entregado / completado','Hola *{nombre}*, tu pedido *{ticket}* fue entregado. ¡Gracias por tu compra en AGRO55! Esperamos verte pronto.']
};
const ST={espera:'En espera / Pendiente',confirmado:'Confirmado / En preparación',listo:'Listo / En camino',entregado:'Entregado / Completado',anulado:'Anulado'};
const stLabel=(o,k)=>k==='listo'?(o.delivery==='recojo'?'Listo para recojo':'En camino'):ST[k];
function defState(){
 const mk=(id,name,emoji,price,box,bp)=>({id,name,emoji,unit:'Bolsita 100 g',price,boxUnit:box,boxPrice:bp});
 const S={products:[mk('p1','Durazno','🍑',15,'Caja x 20 bolsitas',270),mk('p2','Manzana','🍎',12,'Caja x 20 bolsitas',216),mk('p3','Ciruela','🟣',14,'Caja x 20 bolsitas',252),mk('p4','Pera','🍐',13,'Caja x 20 bolsitas',234)],
  branches:[{id:'b1',name:'Sucursal Cochabamba',addr:'Av. Ejemplo #123, zona Centro'},{id:'b2',name:'Sucursal La Paz',addr:'Calle Ejemplo #45, zona Sopocachi'},{id:'b3',name:'Sucursal Santa Cruz',addr:'Av. Ejemplo #78, Equipetrol'}],
  tiers:[{min:10,pct:5},{min:25,pct:10}],minBoxes:3,waBiz:'76990514',staff:[{name:'DUZAN FLORES',pin:'4456'},{name:'CRYSTAL GUTIERREZ',pin:'2711'}],counter:0,
  tpl:Object.fromEntries(Object.entries(TPL).map(([k,v])=>[k,v[1]])),orders:[],cart:[]};
 return S;
}
let S;try{S=JSON.parse(localStorage.getItem(KEY))||defState()}catch(e){S=defState()}
if(S.tplVer!==2){S.tpl=Object.fromEntries(Object.entries(TPL).map(([k,v])=>[k,v[1]]));S.tplVer=2}
S.useEmoji=!!S.useEmoji;
S.site=Object.assign({title:'AGRO55',tagline:'Frutas deshidratadas',welcome:'',footer:'',logo:'',banner:'',bg:'#F2EDE0',card:'#C5D0DA',accent:'#8fa2b4',ink:'#4A4A4A'},S.site||{});
S.pay=Object.assign({qr:'',info:'Banco: ________\nCuenta: ________\nTitular: AGRO55'},S.pay||{});
S.wholePin=S.wholePin||'5555';S.myOrders=S.myOrders||[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Memoria llena')}};
let view='shop',cust={name:'',phone:'',delivery:'recojo',place:'',branch:'b1',obs:'',pay:'efectivo',ref:'',proof:''},wq={},wf={name:'',phone:'',delivery:'recojo',place:'',branch:'b1',obs:'',pay:'efectivo',ref:'',proof:''},sf={kind:'all',status:'all'},stab='orders';
const me=()=>sessionStorage.getItem('a55staff')||'';const isStaff=()=>!!me();

/* ===== MENSAJES ===== */
function fill(tpl,o){
 const det=o.items.map(i=>`- ${i.qty} x ${i.name} (${i.unit}): ${money(i.sub)}`).join('\n')+(o.discount?`\nDescuento mayorista: -${money(o.discount)}`:'');
 const map={nombre:o.name,ticket:o.ticket,codigo:o.code,tipo_pedido:o.delivery==='envio'?'Envío a domicilio':'Recojo en sucursal',entrega:o.place,detalle:det,total:money(o.total),estado:stLabel(o,o.status)};
 return waClean(tpl.replace(/\{(\w+)\}/g,(m,k)=>map[k]??m));
}
function tplFor(o){return o.status==='espera'?(o.kind==='mayor'?'espera_mayorista':'recibido'):o.status==='confirmado'?'confirmado':o.status==='listo'?(o.delivery==='recojo'?'listo_recojo':'en_camino'):'entregado'}

/* ===== NAVEGACIÓN ===== */
function go(v){if(v==='staff'&&!isStaff())v='stafflogin';view=v;render();window.scrollTo(0,0)}
function render(){
 applyTheme();document.querySelectorAll('.nav[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===view||(b.dataset.v==='staff'&&view==='stafflogin')));
 const n=S.cart.reduce((a,i)=>a+i.qty,0);$('#cartbtn').textContent=`🛒 Carrito (${n})`;
 ({home:vShop,shop:vShop,track:vTrack,whole:vWhole,stafflogin:vLogin,staff:vStaff})[view]($('#main'));
}

/* ===== INICIO ===== */
function vHome(m){
 m.innerHTML=`<h1 class="t">BIENVENIDO A AGRO55</h1><p class="s">Frutas deshidratadas · elige cómo quieres ingresar</p>
 <div class="grid g3">
 <div class="card big" onclick="go('shop')" tabindex="0" onkeydown="if(event.key==='Enter')go('shop')"><div class="pic">🛍️</div><h3>Clientes</h3><div>Tienda / Catálogo en línea<br><small>Compras al detalle</small></div></div>
 <div class="card big" onclick="go('whole')" tabindex="0" onkeydown="if(event.key==='Enter')go('whole')"><div class="pic">📦</div><h3>Clientes Mayoristas</h3><div>Pedidos al por mayor<br><small>Ticket de espera y código de confirmación</small></div></div>
 <div class="card big" onclick="go('staff')" tabindex="0" onkeydown="if(event.key==='Enter')go('staff')"><div class="pic">🧑‍💼</div><h3>Personal a cargo</h3><div>Panel de gestión de pedidos<br><small>Revisar, actualizar y despachar</small></div></div></div>`;
}

/* ===== TIENDA ===== */
function vShop(m){
 const si=S.site;
 m.innerHTML=`${si.banner?`<img src="${si.banner}" alt="" style="width:100%;max-height:260px;object-fit:cover;border-radius:30px;margin-bottom:14px">`:''}<h1 class="t">${esc(si.title)}</h1><p class="s">${esc(si.tagline)}</p>${si.welcome?`<p class="s" style="max-width:640px;margin:-10px auto 22px">${esc(si.welcome)}</p>`:''}
 <div class="grid">${S.products.filter(visible).map(p=>`<div class="card"><div class="pic">${picHTML(p)}</div><h3>${esc(p.name)}</h3><small>${esc(p.unit)}</small><div class="price">${money(p.price)}</div>
 <div class="row" style="justify-content:center;margin-top:10px"><input class="in" type="number" min="1" value="1" id="q_${p.id}" style="width:70px;text-align:center" aria-label="Cantidad"><button class="btn sm dark" onclick="addCart('${p.id}')">Agregar al carrito</button></div></div>`).join('')}</div>${si.footer?`<p class="s" style="margin-top:30px">${esc(si.footer)}</p>`:''}`;
}
function addCart(id){
 const q=Math.max(1,parseInt($('#q_'+id).value)||1),it=S.cart.find(i=>i.pid===id);
 if(it)it.qty+=q;else S.cart.push({pid:id,qty:q});save();render();toast('Agregado al carrito');
}
function cartLines(){return S.cart.map(i=>{const p=S.products.find(x=>x.id===i.pid);return p?{pid:i.pid,name:p.name,unit:p.unit,qty:i.qty,price:p.price,sub:i.qty*p.price}:null}).filter(Boolean)}
function cartModal(){
 const L=cartLines(),tot=L.reduce((a,i)=>a+i.sub,0);
 if(!L.length)return modal(`<h3>🛒 Tu carrito</h3><p>Está vacío. Agrega productos desde la tienda.</p><div class="row" style="justify-content:flex-end"><button class="btn sm" onclick="closeModal();go('shop')">Ir a la tienda</button></div>`);
 modal(`<h3>🛒 Tu carrito</h3>
 <table class="t"><tr><th>Producto</th><th>Cant.</th><th>Subtotal</th></tr>${L.map(i=>`<tr><td>${esc(i.name)}<br><small>${money(i.price)} c/u</small></td><td style="white-space:nowrap"><button class="btn sm" onclick="cartQ('${i.pid}',-1)" aria-label="Menos">−</button> ${i.qty} <button class="btn sm" onclick="cartQ('${i.pid}',1)" aria-label="Más">+</button></td><td>${money(i.sub)}</td></tr>`).join('')}</table>
 <div style="text-align:right;font-size:24px;font-weight:800;margin:10px 0">Total: ${money(tot)}</div>
 <h3>Tus datos</h3>${custForm(cust,'cust','cartModal()')}${payForm(cust,'cust','cartModal()')}
 <div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Seguir comprando</button><button class="btn dark" onclick="checkout()">Confirmar compra</button></div>`);
}
function custForm(o,name,re,biz){
 return `<label class="f">${biz?'Nombre / Razón social':'Nombre'}</label><input class="in" value="${esc(o.name)}" oninput="${name}.name=this.value">
 <label class="f">Teléfono / WhatsApp</label><input class="in" type="tel" value="${esc(o.phone)}" oninput="${name}.phone=this.value">
 <label class="f">Tipo de entrega</label><select class="in" onchange="${name}.delivery=this.value;${re}"><option value="recojo" ${o.delivery==='recojo'?'selected':''}>Recojo en sucursal</option><option value="envio" ${o.delivery==='envio'?'selected':''}>Envío a domicilio</option></select>
 ${o.delivery==='recojo'?`<label class="f">Sucursal</label><select class="in" onchange="${name}.branch=this.value">${S.branches.map(b=>`<option value="${b.id}" ${o.branch===b.id?'selected':''}>${esc(b.name)} – ${esc(b.addr)}</option>`).join('')}</select>`:`<label class="f">Dirección de entrega</label><textarea class="in" rows="2" oninput="${name}.place=this.value" placeholder="Calle, número, zona, referencia">${esc(o.place)}</textarea>`}
 ${biz?`<label class="f">Observaciones</label><textarea class="in" rows="2" oninput="${name}.obs=this.value">${esc(o.obs)}</textarea>`:''}`;
}
function cartQ(id,d){const i=S.cart.find(x=>x.pid===id);i.qty+=d;if(i.qty<=0)S.cart=S.cart.filter(x=>x.pid!==id);save();render();cartModal()}
function payForm(o,name,re){
 const m=o.pay||'efectivo';
 return `<h3 style="margin-top:18px">Pago</h3><label class="f">Tipo de pago</label><select class="in" onchange="${name}.pay=this.value;${re}">${[['efectivo','Efectivo (al recibir o recoger)'],['qr','QR'],['transferencia','Transferencia bancaria']].map(([k,l])=>`<option value="${k}" ${m===k?'selected':''}>${l}</option>`).join('')}</select>
 ${m!=='efectivo'?`<div class="panel" style="margin-top:10px">${S.pay.qr&&m==='qr'?`<img src="${S.pay.qr}" alt="QR de pago" style="max-width:220px;width:100%;border-radius:16px;display:block;margin:0 auto 8px">`:''}<div style="white-space:pre-wrap">${esc(S.pay.info)}</div></div>
 <label class="f">N° de operación / referencia</label><input class="in" value="${esc(o.ref||'')}" oninput="${name}.ref=this.value">
 <label class="f">Foto del comprobante (opcional)</label><input type="file" accept="image/*" onchange="readImg(this.files[0],d=>{${name}.proof=d;toast('Comprobante cargado')},800)">${o.proof?'<small>Comprobante cargado</small>':''}`:''}`;
}
function placeOf(o){if(o.delivery==='envio')return o.place.trim();const b=S.branches.find(x=>x.id===o.branch);return b?`${b.name} – ${b.addr}`:''}
function validate(o,np){if(!np&&!o.name.trim())return 'Escribe tu nombre';if(!np&&phoneWA(o.phone).length<10)return 'Escribe un teléfono válido';if(o.delivery==='envio'&&!o.place.trim())return 'Escribe la dirección de entrega';if(!np&&o.pay&&o.pay!=='efectivo'&&!(o.ref||'').trim()&&!o.proof)return 'Escribe el N° de operación o sube el comprobante';return ''}
async function newOrder(kind,o,items,subtotal,discount,extra={},np){
 const err=validate(o,np);if(err){toast(err);return null}
 const {payStatus,...ex}=extra,d=new Date(),pre=kind==='mayor'?'M55-':'A55-',dd=String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
 let ticket;for(let i=0;i<5;i++){ticket=pre+dd+'-'+genCode().slice(0,3);if(!S.orders.some(x=>x.ticket===ticket))break}
 const ord={id:uid(),ticket,code:genCode(),kind,name:o.name.trim()||'Cliente mostrador',phone:o.phone.trim(),delivery:o.delivery,place:placeOf(o),items,subtotal,discount,total:subtotal-discount,obs:o.obs||'',status:'espera',date:now(),by:'',channel:'web',pay:{method:o.pay||'efectivo',ref:o.ref||'',proof:o.proof||'',status:payStatus||'pendiente',by:payStatus?me():'',date:payStatus?now():'',note:''},...ex};
 try{await saveOrder(ord)}catch(e){S.orders=S.orders.filter(x=>x.ticket!==ticket);toast('Sin conexión: no se pudo enviar el pedido. Intenta de nuevo.');return null}
 if(ord.channel==='web'){S.myOrders.push({ticket,code:ord.code});save()}
 return ord;
}
async function checkout(){
 const L=cartLines(),sub=L.reduce((a,i)=>a+i.sub,0),o=await newOrder('retail',cust,L,sub,0);if(!o)return;
 S.cart=[];save();render();orderDone(o,'cliente_nuevo','¡Pedido registrado!');
}
function orderDone(o,tplKey,title){
 const msg=fill(S.tpl[tplKey],o);
 modal(`<h3>${title}</h3><div class="ticket"><small>${o.kind==='mayor'?'TICKET DE ESPERA':'TICKET DE PEDIDO'}</small><b>${o.ticket}</b><small>Código ${o.kind==='mayor'?'de confirmación':'de pedido'}</small><b style="font-size:26px">${o.code}</b><div class="row" style="justify-content:center;margin-top:6px"><button class="btn sm" onclick="copyText('${o.ticket}')">Copiar ticket</button><button class="btn sm" onclick="copyText('${o.code}')">Copiar código</button></div></div>
 <p>${o.kind==='mayor'?'Tu solicitud queda <b>En espera / Por confirmar</b>. Guarda tu ticket y código. ':''}Envía este mensaje por WhatsApp para avisarnos:</p>
 <textarea class="in" rows="9" id="wam">${esc(msg)}</textarea>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sm" onclick="closeModal();go('shop')">Cerrar</button><button class="btn sm" onclick="closeModal();go('track');trackOpen('${o.ticket}','${o.code}')">Seguir mi pedido</button><button class="btn sm" onclick="copyText($('#wam').value)">Copiar mensaje</button><button class="btn wa" onclick="openWA(S.waBiz,$('#wam').value)">Abrir WhatsApp</button></div>`);
}

/* ===== MAYORISTAS ===== */
function boxes(){return S.products.reduce((a,p)=>a+(wq[p.id]||0),0)}
function vWholeLogin(m){
 m.innerHTML=`<h1 class="t">Clientes mayoristas</h1><p class="s">Ingresa tu PIN de mayorista</p><div class="panel" style="max-width:420px;margin:0 auto;text-align:center"><input class="in" id="wpin" type="password" inputmode="numeric" placeholder="PIN" aria-label="PIN mayorista" style="text-align:center;font-size:22px" onkeydown="if(event.key==='Enter')wholeIn()"><div style="margin-top:14px"><button class="btn dark" onclick="wholeIn()">Ingresar</button></div><p style="font-size:13px">¿No tienes PIN? Pídelo por WhatsApp al ${esc(S.waBiz)}.</p></div>`;
}
function wholeIn(){if($('#wpin').value.trim()===S.wholePin){sessionStorage.setItem('a55whole','1');render()}else toast('PIN incorrecto')}
function wCalc(){
 const items=S.products.filter(p=>wq[p.id]>0).map(p=>({name:p.name,unit:p.boxUnit,qty:wq[p.id],price:p.boxPrice,sub:wq[p.id]*p.boxPrice}));
 const sub=items.reduce((a,i)=>a+i.sub,0),n=boxes(),t=[...S.tiers].sort((a,b)=>b.min-a.min).find(x=>n>=x.min),pct=t?t.pct:0;
 return {items,sub,n,pct,disc:Math.round(sub*pct)/100,};
}
function vWhole(m){
 if(!isStaff()&&sessionStorage.getItem('a55whole')!=='1')return vWholeLogin(m);
 m.innerHTML=`<h1 class="t">Pedidos al por mayor</h1><p class="s">Mínimo ${S.minBoxes} cajas en total · Descuentos: ${S.tiers.map(t=>`desde ${t.min} cajas ${t.pct}%`).join(' · ')}</p>
 <div class="grid">${S.products.filter(visible).map(p=>`<div class="card"><div class="pic">${picHTML(p)}</div><h3>${esc(p.name)}</h3><small>${esc(p.boxUnit)}</small><div class="price">${money(p.boxPrice)}</div>
 <div class="row" style="justify-content:center;margin-top:10px"><label for="w_${p.id}" style="font-size:13px">Cajas:</label><input class="in" type="number" min="0" value="${wq[p.id]||0}" id="w_${p.id}" style="width:80px;text-align:center" oninput="wq['${p.id}']=Math.max(0,parseInt(this.value)||0);wSum()"></div></div>`).join('')}</div>
 <div class="panel" style="margin-top:22px"><h3>Resumen</h3><div id="wsum"></div></div>
 <div class="panel"><h3>Datos del comprador / negocio</h3>${custForm(wf,'wf',"vWhole($('#main'))",true)}${payForm(wf,'wf',"vWhole($('#main'))")}
 <div style="margin-top:16px;text-align:right"><button class="btn dark" onclick="sendWhole()">Enviar solicitud mayorista</button></div></div>`;
 wSum();
}
function wSum(){
 const c=wCalc();
 $('#wsum').innerHTML=c.items.length?`<table class="t"><tr><th>Producto</th><th>Cajas</th><th>Subtotal</th></tr>${c.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.sub)}</td></tr>`).join('')}</table>
 <p>Subtotal: ${money(c.sub)}<br>Descuento por volumen (${c.pct}%): −${money(c.disc)}</p><div style="font-size:24px;font-weight:800">Total: ${money(c.sub-c.disc)}</div>${c.n<S.minBoxes?`<p style="color:var(--bad);font-weight:600">Faltan ${S.minBoxes-c.n} caja(s) para el mínimo.</p>`:''}`:'<p>Indica cuántas cajas quieres de cada producto.</p>';
}
async function sendWhole(){
 const c=wCalc();if(!c.items.length)return toast('Elige al menos un producto');
 if(c.n<S.minBoxes)return toast(`El mínimo es ${S.minBoxes} cajas en total`);
 const o=await newOrder('mayor',wf,c.items,c.sub,c.disc);if(!o)return;
 wq={};wf={name:'',phone:'',delivery:'recojo',place:'',branch:'b1',obs:'',pay:'efectivo',ref:'',proof:''};save();render();orderDone(o,'cliente_mayorista','¡Solicitud enviada!');
}

/* ===== PERSONAL ===== */
function vLogin(m){
 m.innerHTML=`<h1 class="t">Personal a cargo</h1><p class="s">Ingresa tu PIN personal</p>
 <div class="panel" style="max-width:420px;margin:0 auto;text-align:center"><input class="in" id="pin" type="password" inputmode="numeric" placeholder="PIN" aria-label="PIN" style="text-align:center;font-size:22px" onkeydown="if(event.key==='Enter')staffIn()">
 <div class="row" style="justify-content:center;margin-top:14px"><button class="btn dark" onclick="staffIn()">Ingresar</button></div></div>`;
}
function staffIn(){const p=S.staff.find(x=>x.pin===$('#pin').value.trim());if(p){sessionStorage.setItem('a55staff',p.name);view='staff';render();toast('Bienvenido/a '+p.name);if(ONLINE)refreshOrders().then(render)}else toast('PIN incorrecto')}
function vStaff(m){
 const T=[['orders','Pedidos'],['pagos','Pagos'],['ventas','Ventas'],['site','Apariencia'],['tpl','Mensajes WhatsApp'],['set','Ajustes']];
 m.innerHTML=`<h1 class="t">Gestión de pedidos</h1><p class="s">Personal: <b>${esc(me())}</b></p><div class="tabs">${T.map(t=>`<button class="${stab===t[0]?'on':''}" onclick="stab='${t[0]}';render()">${t[1]}</button>`).join('')}<button onclick="sessionStorage.removeItem('a55staff');go('shop')">Salir</button></div><div id="sbody"></div>`;
 ({orders:sOrders,pagos:sPagos,ventas:sVentas,site:sSite,tpl:sTpl,set:sSet})[stab]($('#sbody'));
}
function sOrders(m){
 let L=[...S.orders].reverse().filter(o=>(sf.kind==='all'||o.kind===sf.kind)&&(sf.status==='all'||o.status===sf.status));
 const cnt=k=>S.orders.filter(o=>o.status===k).length;
 m.innerHTML=`<div class="row" style="margin-bottom:14px"><button class="btn dark sm" onclick="manualModal()">+ Nuevo pedido (mostrador)</button><select class="in" style="width:auto" aria-label="Tipo" onchange="sf.kind=this.value;render()"><option value="all">Todos los tipos</option><option value="retail" ${sf.kind==='retail'?'selected':''}>En línea</option><option value="mayor" ${sf.kind==='mayor'?'selected':''}>Al por mayor</option></select>
 <select class="in" style="width:auto" aria-label="Estado" onchange="sf.status=this.value;render()"><option value="all">Todos los estados</option>${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${sf.status===k?'selected':''}>${v} (${cnt(k)})</option>`).join('')}</select></div>
 ${L.length?L.map(o=>{const an=o.status==='anulado';return `<div class="order" style="${an?'opacity:.7':''}"><div class="row" style="justify-content:space-between"><b style="font-size:18px">${o.ticket}</b><span class="row"><span class="badge ${o.kind==='mayor'?'b-bl':'b-ok'}">${o.kind==='mayor'?'Al por mayor':o.channel==='mostrador'?'Mostrador':'En línea'}</span><span class="badge ${o.delivery==='envio'?'b-mid':'b-bad'}">${o.delivery==='envio'?'Envío':'Recojo en sucursal'}</span>${an?'<span class="badge b-bad">ANULADO</span>':''}${o.pay?`<span class="badge ${o.pay.status==='verificado'?'b-ok':o.pay.status==='rechazado'?'b-bad':'b-mid'}">${payLabel(o).st}</span>`:''}</span></div>
 <div><b>${esc(o.name)}</b> · 📞 ${esc(o.phone||'—')} · 🔑 ${o.code}<br><small>${o.date} · 📍 ${esc(o.place)}${o.by?' · Atendió: '+esc(o.by):''}</small></div><pre>${esc(o.items.map(i=>`${i.qty} × ${i.name} (${i.unit}) – ${money(i.sub)}`).join('\n'))}${o.discount?`\nDescuento: −${money(o.discount)}`:''}</pre>${o.obs?`<div><small>📝 ${esc(o.obs)}</small></div>`:''}${an?`<div><small>Anulado por ${esc(o.annulBy||'—')}: ${esc(o.annulReason||'')}</small></div>`:''}
 <div class="row" style="justify-content:space-between;margin-top:8px"><b style="font-size:18px">${money(o.total)}</b><span class="row">${an?`<button class="btn sm" onclick="restoreOrder('${o.id}')">Restaurar</button>`:`<select class="in" style="width:auto" aria-label="Estado" onchange="setStatus('${o.id}',this.value)">${Object.keys(ST).filter(k=>k!=='anulado').map(k=>`<option value="${k}" ${o.status===k?'selected':''}>${stLabel(o,k)}</option>`).join('')}</select><button class="btn wa sm" onclick="msgModal('${o.id}')">💬 WhatsApp</button>`}<button class="btn sm dark" onclick="printModal('${o.id}')">🖨 Imprimir</button>${an?'':`<button class="btn bad sm" onclick="anulModal('${o.id}')">Anular</button>`}<button class="btn bad sm" onclick="delOrder('${o.id}')" aria-label="Eliminar">🗑 Eliminar</button></span></div></div>`}).join(''):'<div class="panel">No hay pedidos todavía. Aparecerán aquí cuando un cliente compre o cuando registres uno desde el mostrador.</div>'}`;
}
function setStatus(id,v){const o=S.orders.find(x=>x.id===id);o.status=v;o.by=o.by||me();pushOrder(o);render();msgModal(id)}
function delOrder(id){const o=S.orders.find(x=>x.id===id);ask(`¿Eliminar definitivamente el pedido ${o.ticket} de ${o.name}? No se puede deshacer.`,()=>{S.orders=S.orders.filter(x=>x.id!==id);save();if(ONLINE)dbDel('orders/'+o.ticket).catch(()=>toast('No se pudo borrar en línea'));render();toast('Pedido eliminado')},'Eliminar')}
function anulModal(id){const o=S.orders.find(x=>x.id===id);modal(`<h3>Anular pedido ${o.ticket}</h3><p>El pedido quedará registrado como anulado y no se sumará a las ventas.</p><label class="f">Motivo</label><input class="in" id="an_r" placeholder="Ej: el cliente canceló"><div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Volver</button><button class="btn bad" onclick="doAnul('${id}')">Anular pedido</button></div>`)}
function doAnul(id){const o=S.orders.find(x=>x.id===id);o.status='anulado';o.annulReason=$('#an_r').value.trim()||'Sin motivo';o.annulBy=me();o.by=o.by||me();pushOrder(o);closeModal();render();toast('Pedido anulado')}
function restoreOrder(id){ask('¿Restaurar este pedido como "En espera"?',()=>{const o=S.orders.find(x=>x.id===id);o.status='espera';pushOrder(o);render()},'Restaurar')}
function msgModal(id,key){
 const o=S.orders.find(x=>x.id===id);key=key||tplFor(o);
 modal(`<h3>Mensaje para ${esc(o.name)} · ${o.ticket}</h3>
 <label class="f">Plantilla</label><select class="in" onchange="msgModal('${id}',this.value)">${Object.entries(TPL).filter(([k])=>k!=='cliente_nuevo'&&k!=='cliente_mayorista').map(([k,v])=>`<option value="${k}" ${k===key?'selected':''}>${v[0]}</option>`).join('')}</select>
 <label class="f">Mensaje (puedes ajustarlo antes de enviar)</label><textarea class="in" rows="9" id="wam">${esc(fill(S.tpl[key],o))}</textarea>
 <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sm" onclick="closeModal()">Cerrar</button><button class="btn sm" onclick="copyText($('#wam').value)">Copiar</button><button class="btn wa" onclick="openWA('${esc(o.phone)}',$('#wam').value)">Abrir WhatsApp</button></div>`);
}
function sTpl(m){
 m.innerHTML=`<div class="panel"><p>Variables disponibles: ${['nombre','ticket','codigo','tipo_pedido','entrega','detalle','total','estado'].map(v=>`<span class="chip">{${v}}</span>`).join('')}</p>
 ${Object.entries(TPL).map(([k,v])=>`<label class="f">${v[0]}</label><textarea class="in" rows="5" id="t_${k}">${esc(S.tpl[k])}</textarea>`).join('')}
 <div class="row" style="margin-top:16px"><button class="btn dark" onclick="Object.keys(TPL).forEach(k=>S.tpl[k]=$('#t_'+k).value);save();toast('Plantillas guardadas')">Guardar plantillas</button><button class="btn" onclick="ask('¿Restaurar las plantillas originales?',()=>{Object.keys(TPL).forEach(k=>S.tpl[k]=TPL[k][1]);save();render()})">Restaurar originales</button></div></div>`;
}
function sSet(m){
 m.innerHTML=`<div class="panel"><h3>General</h3>
 <label class="f">WhatsApp de AGRO55 (con código de país, ej. 59170000000)</label><input class="in" id="s_wa" value="${esc(S.waBiz)}">
 <label class="f"><input type="checkbox" id="s_emo" ${S.useEmoji?'checked':''}> Permitir emojis en los mensajes de WhatsApp (pueden verse como "?" en algunos celulares; se recomienda dejarlo apagado)</label>
 <label class="f">PIN de acceso para mayoristas</label><input class="in" id="s_wpin" value="${esc(S.wholePin)}">
 <label class="f">Personal y PIN (una línea por persona: NOMBRE | PIN)</label><textarea class="in" rows="3" id="s_staff">${S.staff.map(p=>p.name+' | '+p.pin).join('\n')}</textarea>
 <label class="f">Mínimo de cajas para pedido mayorista</label><input class="in" type="number" min="1" id="s_min" value="${S.minBoxes}">
 <label class="f">Descuentos por volumen (una línea por tramo: cajas:porcentaje)</label><textarea class="in" rows="3" id="s_tiers">${S.tiers.map(t=>t.min+':'+t.pct).join('\n')}</textarea>
 <label class="f">Sucursales (una por línea: nombre | dirección)</label><textarea class="in" rows="4" id="s_br">${S.branches.map(b=>b.name+' | '+b.addr).join('\n')}</textarea>
 <div style="margin-top:14px"><button class="btn dark" onclick="saveSet()">Guardar ajustes</button></div></div>
 <div class="panel"><h3>Productos</h3><button class="btn sm dark" onclick="prodEdit()" style="margin-bottom:12px">+ Nuevo producto</button>
 <table class="t"><tr><th></th><th>Producto</th><th>Detalle</th><th>Mayor</th><th></th></tr>${S.products.map(p=>`<tr><td>${esc(p.emoji)}</td><td>${esc(p.name)}</td><td>${esc(p.unit)} · ${money(p.price)}</td><td>${esc(p.boxUnit)} · ${money(p.boxPrice)}</td><td><button class="btn sm" onclick="prodEdit('${p.id}')">Editar</button></td></tr>`).join('')}</table></div>
 <div class="panel"><h3>Datos</h3><button class="btn bad sm" onclick="ask('Se borrarán TODOS los pedidos y ajustes. ¿Continuar?',()=>{localStorage.removeItem(KEY);location.reload()})">Borrar todos los datos</button></div>`;
}
function saveSet(){
 S.waBiz=$('#s_wa').value.trim();S.wholePin=$('#s_wpin').value.trim()||'5555';S.useEmoji=$('#s_emo').checked;S.staff=$('#s_staff').value.split('\n').map(l=>{const [n,p]=l.split('|');return {name:(n||'').trim().toUpperCase(),pin:(p||'').trim()}}).filter(x=>x.name&&x.pin);if(!S.staff.length)S.staff=[{name:'ADMIN',pin:'1234'}];S.minBoxes=Math.max(1,parseInt($('#s_min').value)||1);
 S.tiers=$('#s_tiers').value.split('\n').map(l=>l.split(':')).filter(a=>a.length==2&&+a[0]>0).map(a=>({min:+a[0],pct:+a[1]||0}));
 S.branches=$('#s_br').value.split('\n').map((l,i)=>{const [n,...a]=l.split('|');return {id:'b'+(i+1),name:(n||'').trim(),addr:a.join('|').trim()}}).filter(b=>b.name);
 if(!S.branches.length)S.branches=[{id:'b1',name:'Sucursal',addr:''}];
 save();toast('Ajustes guardados');publishCatalog();
}
let peImg='';
function prodEdit(id){
 const p=id?S.products.find(x=>x.id===id):{name:'',emoji:'🍇',unit:'Bolsita 100 g',price:0,boxUnit:'Caja x 20 bolsitas',boxPrice:0};
 peImg=p.img||'';const F=(k,l,t='text')=>`<label class="f">${l}</label><input class="in" type="${t}" id="pe_${k}" value="${esc(p[k])}">`;
 modal(`<h3>${id?'Editar':'Nuevo'} producto</h3>${F('name','Nombre')}${F('emoji','Ícono (emoji)')}${F('unit','Presentación al detalle')}${F('price','Precio unitario (Bs.)','number')}${F('boxUnit','Presentación mayorista')}${F('boxPrice','Precio mayorista (Bs.)','number')}
 <label class="f">Foto del producto</label><div class="row"><input type="file" accept="image/*" onchange="readImg(this.files[0],d=>{peImg=d;toast('Foto cargada')})"><button class="btn sm" onclick="peImg='';toast('Foto quitada')">Quitar foto</button></div><label class="f"><input type="checkbox" id="pe_show" ${p.show!==false?'checked':''}> Mostrar en la tienda</label>
 <div class="row" style="margin-top:16px;justify-content:space-between">${id?'<button class="btn bad sm" onclick="delProd(\''+id+'\')">Eliminar</button>':'<span></span>'}<span class="row"><button class="btn sm" onclick="closeModal()">Cancelar</button><button class="btn dark sm" onclick="saveProd('${id||''}')">Guardar</button></span></div>`);
}
function saveProd(id){
 const g=k=>$('#pe_'+k).value.trim();if(!g('name'))return toast('Falta el nombre');
 const o=id?S.products.find(x=>x.id===id):{id:uid()};
 Object.assign(o,{name:g('name'),emoji:g('emoji')||'🍇',unit:g('unit'),price:+g('price')||0,boxUnit:g('boxUnit'),boxPrice:+g('boxPrice')||0,img:peImg,show:$('#pe_show').checked});
 if(!id)S.products.push(o);save();closeModal();render();publishCatalog();
}
function delProd(id){ask('¿Eliminar este producto?',()=>{S.products=S.products.filter(x=>x.id!==id);S.cart=S.cart.filter(i=>i.pid!==id);save();render();publishCatalog()})}

render();loadCatalog();setInterval(poll,15000);
