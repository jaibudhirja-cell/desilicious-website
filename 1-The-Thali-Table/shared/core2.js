/* DesiLicious preview — shared ordering engine for design options V2–V4.
   Reuses data.js + app.js (cart, rules, postcode, time) but NOT V1's layout. All checkout/enquiry actions are SIMULATED. */
(function(){
const D=DL,R=D.CONFIG.rules,S=D.CONFIG.sample,fmt=D.fmt,esc=D.esc;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[].slice.call(r.querySelectorAll(s));
const X=window.DL2={$,$$,fmt,esc};
X.SVC={tiffin:'Tiffin',alc:'À La Carte',frozen:'Frozen Food',catering:'Catering'};
X.byId=id=>D.ALC.find(i=>i.id===id)||D.FRZ.find(i=>i.id===id)||D.BOXES.find(i=>i.id===id);
X.add=(id,q=1)=>{const it=D.itemById(id);if(!it)return;D.cart.add({id:it.id,name:it.name,price:it.price,svc:it.svc,meta:it.meta},q);D.toast(it.name+' added')};
/* pictures */
X.pic=(it,w,cls)=>'<div class="phwrap '+(cls||'')+'">'+D.art(it.art,it.id)+D.photoImg(it.id,it.n,w||700)+'</div>';
X.scene=(key,alt,w,cls)=>'<div class="phwrap scene '+(cls||'')+'">'+D.photoImg(key,alt,w||1400)+'</div>';
X.hasPhoto=D.hasPhoto;
/* stepper control */
X.ctl=id=>'<div class="x-ctl" data-id="'+id+'"><button type="button" data-dec aria-label="Remove one">−</button><b data-qty>0</b><button type="button" data-inc aria-label="Add one">+</button></div>';
X.addBtn=(id,label)=>'<button type="button" class="x-add" data-addid="'+id+'">'+(label||'Add')+'</button>';
function syncCtl(){$$('.x-ctl').forEach(c=>{const q=D.cart.qty(c.dataset.id);$('[data-qty]',c).textContent=q;c.classList.toggle('has',q>0)});
  const n=D.cart.count(),t=D.cart.total();$$('[data-count]').forEach(e=>e.textContent=n);$$('[data-total]').forEach(e=>e.textContent=fmt(t));$$('[data-hascart]').forEach(e=>e.classList.toggle('has',n>0))}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-addid]');if(a){X.add(a.dataset.addid);return}
  const c=e.target.closest('.x-ctl');if(c){const id=c.dataset.id;if(e.target.closest('[data-inc]'))X.add(id);else if(e.target.closest('[data-dec]'))D.cart.set(id,D.cart.qty(id)-1)}
  const ci=e.target.closest('[data-cinc]');if(ci){const it=D.cart.items.find(x=>x.id===ci.dataset.cinc);if(it)D.cart.set(it.id,it.qty+1)}
  const cd=e.target.closest('[data-cdec]');if(cd){const it=D.cart.items.find(x=>x.id===cd.dataset.cdec);if(it)D.cart.set(it.id,it.qty-1)}
  const cr=e.target.closest('[data-crm]');if(cr)D.cart.remove(cr.dataset.crm);
  if(e.target.closest('[data-checkout]')){if(D.cart.valid())X.checkout();else D.toast('Add a little more to reach the minimum')}
  if(e.target.closest('[data-reorder]'))X.reorder();
});
document.addEventListener('cart:change',()=>{syncCtl();X._cartEls.forEach(r=>r())});
/* cart panel */
X._cartEls=[];
X.cartHTML=()=>{
  const it=D.cart.items;if(!it.length)return '<div class="x-empty"><p>Your basket is empty.</p>'+(D.store.get('dl_last_order',null)?'<button class="x-btn ghost" data-reorder>↻ Reorder last order</button>':'')+'</div>';
  let h='';Object.keys(X.SVC).forEach(k=>{const l=it.filter(i=>i.svc===k);if(!l.length)return;h+='<div class="x-grp"><span>'+X.SVC[k]+'</span><span>'+fmt(D.cart.sub(k))+'</span></div>'+l.map(i=>'<div class="x-line"><div><b>'+esc(i.name)+'</b>'+(i.meta?'<small>'+esc(i.meta)+'</small>':'')+'</div><div class="x-lq"><button data-cdec="'+i.id+'" aria-label="Less">−</button><span>'+i.qty+'</span><button data-cinc="'+i.id+'" aria-label="More">+</button></div><span class="x-lp">'+fmt(i.price*i.qty)+'</span><button class="x-rm" data-crm="'+i.id+'" aria-label="Remove">×</button></div>').join('')});
  h+=D.cart.mins().map(m=>'<div class="x-min '+(m.ok?'ok':'')+'"><div class="x-bar"><i style="width:'+Math.min(100,m.sub/m.min*100)+'%"></i></div><p>'+(m.ok?'✓ '+X.SVC[m.svc]+' minimum ('+fmt(m.min)+') reached':'Add <b>'+fmt(m.need)+'</b> more for '+X.SVC[m.svc]+' (minimum '+fmt(m.min)+')')+'</p></div>').join('');
  h+='<div class="x-tot"><span>Subtotal</span><b>'+fmt(D.cart.total())+'</b></div><button class="x-btn" data-checkout '+(D.cart.valid()?'':'disabled')+'>Checkout (simulated)</button><p class="x-note">Delivery fee and slot are shown at checkout. No payment is taken in this preview.</p>';
  return h};
X.mountCart=el=>{const r=()=>{el.innerHTML=X.cartHTML()};X._cartEls.push(r);r();return r};
/* countdowns */
function dur(ms){let s=Math.max(0,Math.floor(ms/1e3));const d=Math.floor(s/86400);s-=d*86400;const h=Math.floor(s/3600);s-=h*3600;const m=Math.floor(s/60);s-=m*60;const p=x=>String(x).padStart(2,'0');return(d?d+'d ':'')+p(h)+':'+p(m)+':'+p(s)}
X.dur=dur;
function tick(){$$('[data-cd]').forEach(el=>{
  if(el.dataset.cd==='alc'){const s=D.alcStatus();el.innerHTML=s.open?'Order in <b>'+dur(s.ms)+'</b> for delivery on '+D.dateLabel(s.earliest):'Today’s 7 PM cut-off has passed — earliest slot '+D.dateLabel(s.earliest);el.classList.toggle('closed',!s.open)}
  else if(el.dataset.cd==='tiffin'){const t=D.tiffinDeadline();el.innerHTML='Next week’s tiffin closes in <b>'+dur(t.ms)+'</b> <em>(sample cut-off)</em>'}
  else if(el.dataset.cd==='frozen'){el.innerHTML='Frozen orders: ready from <b>'+D.dateLabel(D.frozenEarliest())+'</b> (2–3 days prep)'}})}
setInterval(tick,1000);document.addEventListener('DOMContentLoaded',()=>{tick();syncCtl()});X.tick=tick;
/* postcode */
X.pcHTML=(cls)=>'<form class="x-pc '+(cls||'')+'" novalidate><input aria-label="Your postcode" placeholder="Your postcode, e.g. B91 3AB" autocomplete="postal-code"><button class="x-btn">Check</button></form><div class="x-pcres" aria-live="polite"></div>';
document.addEventListener('submit',e=>{const f=e.target.closest('.x-pc');if(!f)return;e.preventDefault();const r=D.checkPostcode($('input',f).value),o=f.nextElementSibling;
  const m={bad:['no','Please enter a valid UK postcode, e.g. <b>B91 3AB</b>.'],core:['ok','✓ We deliver to <b>'+r.out+'</b> <small>(sample zone)</small>. Next-day orders close 7 PM.'],ext:['mid','<b>'+r.out+'</b> is outside our core area — extended delivery may be possible. Use the enquiry form or choose collection.'],out:['no','<b>'+r.out+'</b> looks outside our range. Collection in Solihull is available, or <a href="'+D.waLink('Hi DesiLicious, do you deliver to '+r.out+'?')+'" target="_blank" rel="noopener">ask on WhatsApp</a>.']}[r.s];
  o.className='x-pcres '+m[0];o.innerHTML=m[1];if(r.s!=='bad'){D.store.set('dl_pc',$('input',f).value.toUpperCase());D.store.set('dl_pc_status',r.s)}});
document.addEventListener('DOMContentLoaded',()=>{const pc=D.store.get('dl_pc','');if(pc)$$('.x-pc input').forEach(i=>i.value=pc)});
/* tiffin maths: picks = array of 'veg'|'non'|'' for Mon-Fri; */
X.tiffinCalc=(plan,picks,monthVeg)=>{
  const pv=S.tiffinVeg,pn=S.tiffinNonVeg;
  if(plan==='monthly'){const v=monthVeg==null?10:monthVeg,n=S.tiffinMonthlyDays,gross=v*pv+(n-v)*pn;return{days:n,gross,disc:gross*R.monthlyDiscount,net:gross*(1-R.monthlyDiscount),pct:15}}
  const sel=picks.filter(Boolean),gross=sel.reduce((a,k)=>a+(k==='veg'?pv:pn),0),pct=plan==='weekly'?10:0,disc=gross*pct/100;return{days:sel.length,gross,disc,net:gross-disc,pct}};
X.addTiffin=(plan,calc,meta)=>{if(!calc.days){D.toast('Pick at least one day');return false}
  D.cart.add({id:'t-'+plan+'-'+Date.now().toString(36),name:'Tiffin · '+({daily:'Daily',weekly:'Weekly plan',monthly:'Monthly plan'}[plan]),price:Math.round(calc.net*100)/100,svc:'tiffin',meta:meta+(calc.pct?' · saves '+calc.pct+'%':''),freeDel:plan!=='daily'});D.toast('Tiffin added to basket');return true};
/* modals */
X.field=(label,name,type,req,extra)=>'<div class="f"><label>'+label+(req?' *':'')+'</label><input name="'+name+'" type="'+(type||'text')+'" '+(req?'required ':'')+(extra||'')+'></div>';
X.checkout=()=>{
  const t=D.cart.total(),hasT=D.cart.items.some(i=>i.svc==='tiffin'),fee=D.cart.items.every(i=>i.freeDel)?0:S.deliveryFee,e=D.alcStatus();
  D.modal('<span class="x-eyebrow">Checkout · preview</span><h2>Almost there</h2><div class="x-sim">SIMULATED — nothing is charged, sent or stored on a server.</div><form id="x-co" novalidate><div class="x-two">'+X.field('Full name','n','text',1)+X.field('Phone','p','tel',1)+'</div>'+X.field('Email','e','email',1)+'<div class="x-two"><div class="f"><label>Method</label><select name="m"><option value="delivery">Delivery (+'+fmt(fee)+' sample)</option><option value="pickup">Collection (Solihull)</option></select></div>'+X.field('Postcode','pc','text',1,'data-postcode value="'+esc(D.store.get('dl_pc',''))+'"')+'</div>'+X.field('Preferred date','d','date',1,'min="'+D.isoDate(D.alcStatus().earliest)+'"')+'<div class="f"><label>Notes / allergies</label><textarea name="no" rows="2"></textarea></div><label class="x-chk"><input type="checkbox" name="c"> I understand this is a preview — no real order is placed.</label><div class="x-tot"><span>Total (sample)</span><b>'+fmt(t+fee)+'</b></div><button class="x-btn">Place simulated order</button></form>',m=>{
    const f=$('#x-co',m);f.addEventListener('submit',ev=>{ev.preventDefault();if(!D.validate(f))return;if(!f.c.checked){D.toast('Please tick the preview acknowledgement');return}
      const ref='DL-PREVIEW-'+Math.random().toString(36).slice(2,7).toUpperCase();D.store.set('dl_last_order',{ref,items:D.cart.items.slice(),total:t});D.cart.clear();
      $('.modal__box',m).innerHTML='<button class="x modal__x" data-close>×</button><span class="x-eyebrow">Thank you</span><h2>Preview order placed</h2><p>Reference <b>'+ref+'</b>. This was a simulation — no payment, message or order has been sent.</p><button class="x-btn" data-close-link>Close</button>';$$('[data-close],[data-close-link]',m).forEach(b=>b.onclick=D.closeModal)})})};
X.enquiry=(title,summary,opts)=>{opts=opts||{};
  D.modal('<span class="x-eyebrow">Enquiry · preview</span><h2>'+esc(title)+'</h2><div class="x-sim">SIMULATED — this form does not send anything.</div>'+(summary?'<div class="x-sum">'+summary+'</div>':'')+'<form id="x-en" novalidate><div class="x-two">'+X.field('Your name','n','text',1)+X.field('Phone','p','tel',1)+'</div>'+X.field('Email','e','email',1)+'<div class="x-two">'+X.field('Event / delivery date','d','date',1,'min="'+D.isoDate(D.addDays(D.ukNow(),opts.lead||S.cateringLeadDays))+'"')+(opts.guests===false?X.field('Postcode','pc','text',1,'data-postcode'):X.field('Guests','g','number',1,'min="10" value="20"'))+'</div><div class="f"><label>Anything else?</label><textarea name="no" rows="2" placeholder="Diets, allergies, spice level…"></textarea></div><label class="x-chk"><input type="checkbox" name="c"> I understand nothing is sent in this preview.</label><button class="x-btn">Send simulated enquiry</button></form>',m=>{
    const f=$('#x-en',m);f.addEventListener('submit',ev=>{ev.preventDefault();if(!D.validate(f))return;if(!f.c.checked){D.toast('Please tick the preview acknowledgement');return}
      $('.modal__box',m).innerHTML='<button class="x modal__x" data-close>×</button><span class="x-eyebrow">Received (simulated)</span><h2>Thank you</h2><p>In the live site this would reach the DesiLicious team and they would reply with a quote. Nothing was sent.</p><button class="x-btn" data-close-link>Close</button>';$$('[data-close],[data-close-link]',m).forEach(b=>b.onclick=D.closeModal)})})};
X.reorder=()=>{const l=D.store.get('dl_last_order',null);if(!l)return;l.items.forEach(i=>D.cart.add(i,i.qty));D.toast('Your last order is back in the basket')};
X.credits=()=>D.modal('<h2>Photo credits</h2><p class="x-note">Preview photography is hotlinked from Wikimedia Commons (Creative Commons licences — see each file page). It is a stand-in only: swap in DesiLicious’s own photography before launch.</p><ul class="x-credits">'+D.creditsHTML()+'</ul>');
document.addEventListener('click',e=>{if(e.target.closest('[data-credits]')){e.preventDefault();X.credits()}});
X.reveal=()=>{const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12});$$('.rv').forEach(el=>io.observe(el))};
X.heat=n=>'🌶'.repeat(n||1);
})();
