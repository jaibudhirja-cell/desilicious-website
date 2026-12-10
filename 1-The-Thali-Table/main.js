(function(){
const D=DL,X=DL2,$=X.$,$$=X.$$,fmt=D.fmt,esc=D.esc,C=D.CONFIG;
$$('[data-scene]').forEach(el=>el.innerHTML=X.scene(el.dataset.scene,'Indian thali',1200));
$('#date').textContent=D.ukNow().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
$('#wa').href=$('#swa').href=D.waLink();$('#tel').href=$('#stel').href='tel:'+C.phoneTel;$('#tel').textContent='Call '+C.phoneDisplay;
/* ---- Thali composer ---- */
const cat=c=>D.ALC.filter(i=>c.includes(i.c)),ids=l=>l.map(x=>D.ALC.find(i=>i.id===x));
const ROLES=[{k:'starter',n:'Starter',l:cat(['Starters'])},{k:'main',n:'Main',l:cat(['Veg Mains','Non-Veg Mains'])},{k:'side',n:'Side curry',l:cat(['Veg Mains'])},{k:'rice',n:'Rice',l:ids(['a-jeera','a-vegbiryani','a-chickbiryani','a-lambbiryani'])},{k:'bread',n:'Bread',l:ids(['a-naan','a-roti','a-paratha'])},{k:'sweet',n:'Sweet',l:cat(['Desserts & Drinks'])}];
const sel={},pos=ROLES.map((r,i)=>{const a=(i/6)*Math.PI*2-Math.PI/2;return[50+33*Math.cos(a),50+33*Math.sin(a)]});let act=null;
function plate(){$('#plate').innerHTML=ROLES.map((r,i)=>{const it=sel[r.k];return '<button class="bowl '+(act===r.k?'act ':'')+(it?'full':'')+'" data-r="'+r.k+'" style="left:'+(pos[i][0]-15)+'%;top:'+(pos[i][1]-15)+'%" aria-label="'+r.n+(it?': '+esc(it.n):'')+'">'+(it?X.pic(it,300):'')+'<span>'+(it?esc(it.n):r.n)+'</span></button>'}).join('')+'<div class="bowl" style="left:35%;top:35%;width:30%;cursor:default;background:none;border:0;box-shadow:none;font:italic 1.2rem var(--serif);text-transform:none;color:#6b6456;letter-spacing:0">your<br>thali</div>'}
function picker(){const p=$('#picker'),r=ROLES.find(x=>x.k===act);if(!r){p.innerHTML='<p class="hint">← Choose a bowl to begin</p>';return}
  p.innerHTML='<h4>Choose your '+r.n.toLowerCase()+'</h4>'+r.l.map(i=>'<button class="opt '+(sel[r.k]&&sel[r.k].id===i.id?'sel':'')+'" data-i="'+i.id+'"><span class="t">'+X.pic(i,200)+'</span><span><b>'+esc(i.n)+'</b><small>'+(i.v?'Vegetarian':'Non-veg')+' · '+X.heat(i.s||0)+'</small></span><b>'+fmt(i.p)+'</b></button>').join('')+(sel[r.k]?'<button class="x-btn ghost" id="clr" style="margin-top:12px">Empty this bowl</button>':'')}
function cbar(){const l=Object.values(sel),t=l.reduce((a,b)=>a+b.p,0);$('#cbar').innerHTML='<div><div class="big">'+fmt(t)+'</div><span>'+l.length+' of 6 bowls · À La Carte minimum £30 applies to the whole basket</span></div><div><button class="x-btn ghost" id="rand">Surprise me</button> <button class="x-btn" id="tadd" '+(l.length?'':'disabled')+'>Add thali to basket</button></div>'}
function all(){plate();picker();cbar()}
$('#plate').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;act=b.dataset.r;all()});
$('#picker').addEventListener('click',e=>{const o=e.target.closest('[data-i]');if(o){const r=ROLES.find(x=>x.k===act);sel[r.k]=D.ALC.find(i=>i.id===o.dataset.i);const n=ROLES[ROLES.indexOf(r)+1];act=n?n.k:null;all();return}if(e.target.id==='clr'){delete sel[act];all()}});
$('#cbar').addEventListener('click',e=>{if(e.target.id==='tadd'){Object.values(sel).forEach(i=>X.add(i.id))}if(e.target.id==='rand'){ROLES.forEach(r=>{const l=r.l.filter(i=>!sel.main||r.k!=='side'||i.id!==sel.main.id);sel[r.k]=l[Math.floor(Math.random()*l.length)]});act=null;all()}});
all();
/* ---- Tiffin menu card ---- */
const MP={veg:['tiffin-counter','thali','tiffin-granite','tiffin-tower','a-chana'],non:['tiffin-prep','ctm-naan','a-butterchicken','a-rogan','a-chickbiryani']};
let plan='weekly',picks=['veg','veg','veg','veg','veg'],mveg=10;
function mcard(){const m=plan==='monthly';$('#mcard').style.display=m?'none':'';
 $('#mcard').innerHTML=D.TIFFIN.map((d,i)=>'<div class="md"><h4>'+d.full+'</h4>'+['veg','non'].map(k=>'<button class="mopt '+(picks[i]===k?'on':'')+'" data-i="'+i+'" data-k="'+k+'"><span class="c">'+X.scene(MP[k][i],d[k].name,200)+'</span><span><b>'+esc(d[k].name)+'</b><i>'+(k==='veg'?'Veg':'Non-veg')+' · '+d[k].items.slice(0,2).map(esc).join(', ')+'…</i></span></button>').join('')+'<button class="mopt '+(!picks[i]?'on':'')+'" data-i="'+i+'" data-k="" style="justify-content:center">No tiffin</button></div>').join('');tsum()}
function tsum(){const c=X.tiffinCalc(plan,picks,mveg);$('#tsum').innerHTML='<div><div class="big">'+(c.disc?'<s>'+fmt(c.gross)+'</s>':'')+fmt(c.net)+'</div><span>'+(plan==='monthly'?'20 meals':c.days+' meal(s)')+(c.disc?' · <span class="save">saves '+fmt(c.disc)+' ('+c.pct+'%)</span>':'')+' · sample prices · delivery or pickup</span></div>'+(plan==='monthly'?'<label>Veg meals <b>'+mveg+'</b>/20 <input type="range" id="mv" min="0" max="20" value="'+mveg+'"></label>':'')+'<button class="x-btn" id="ta">Add to basket</button>'}
$('#mcard').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;picks[+b.dataset.i]=b.dataset.k;mcard()});
$('#plan').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;plan=b.dataset.p;$$('#plan button').forEach(x=>x.classList.toggle('on',x===b));mcard()});
$('#tsum').addEventListener('input',e=>{if(e.target.id==='mv'){mveg=+e.target.value;tsum()}});
$('#tsum').addEventListener('click',e=>{if(e.target.id!=='ta')return;const c=X.tiffinCalc(plan,picks,mveg);X.addTiffin(plan,c,plan==='monthly'?mveg+' veg + '+(20-mveg)+' non-veg':D.TIFFIN.map((d,i)=>picks[i]?d.d+(picks[i]==='veg'?' V':' N'):'').filter(Boolean).join(', '))});
mcard();
/* ---- Recipe cards ---- */
const flt={d:'all',h:'all'};
function filters(){$('#filters').innerHTML=[['all','All'],['veg','Vegetarian'],['non','Non-veg'],['mild','Mild'],['hot','Spicy']].map(a=>'<button data-f="'+a[0]+'" class="'+(flt.d===a[0]?'on':'')+'">'+a[1]+'</button>').join('')}
function rgrid(){const l=D.ALC.filter(i=>flt.d==='all'||(flt.d==='veg'&&i.v)||(flt.d==='non'&&!i.v)||(flt.d==='mild'&&(i.s||0)<=1)||(flt.d==='hot'&&(i.s||0)>=2));
 $('#rgrid').innerHTML=l.map(i=>'<div class="rc"><div class="rc__in"><div class="rc__f"><div class="rc__ph" data-flip>'+X.pic(i,500)+'<button class="flipb" data-flip aria-label="Turn card">↻</button></div><div class="rc__t"><span class="diet '+(i.v?'':'n')+'"><i></i>'+(i.v?'Veg':'Non-veg')+(i.pop?' · Popular':'')+'</span><h4>'+esc(i.n)+'</h4><p>'+X.heat(i.s||0)+' '+(['Mild','Gentle','Medium','Hot'][i.s||0])+'</p><div class="rc__r"><b>'+fmt(i.p)+'</b>'+X.ctl(i.id)+'</div></div></div><div class="rc__b"><button class="flipb" data-flip aria-label="Turn card" style="color:#000">↻</button><span class="x-eyebrow" style="color:#fff;opacity:.8">'+esc(i.c)+'</span><h4>'+esc(i.n)+'</h4><p>'+esc(i.d)+'</p><p>Spice: '+(['mild','gentle','medium','hot'][i.s||0])+' · '+(i.v?'vegetarian':'contains meat/fish/egg')+'<br><small>Tell us about allergies when you order.</small></p><button class="x-btn" data-addid="'+i.id+'">Add · '+fmt(i.p)+'</button></div></div></div>').join('');document.dispatchEvent(new Event('cart:change'))}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;flt.d=b.dataset.f;filters();rgrid()});
$('#rgrid').addEventListener('click',e=>{const f=e.target.closest('[data-flip]');if(f)f.closest('.rc').classList.toggle('flip')});
filters();rgrid();
/* ---- Freezer notes ---- */
$('#notes').innerHTML=D.BUNDLES.map(b=>{const t=Object.keys(b.items).reduce((a,id)=>a+X.byId(id).p*b.items[id],0);return '<li><h4>'+esc(b.n)+'</h4><p>'+esc(b.d)+'</p><p><small>For: '+esc(b.who)+'</small></p><div class="r"><b>'+fmt(t)+' <small>sample</small></b><button class="x-btn" data-b="'+b.id+'">Add bundle</button></div></li>'}).join('');
$('#notes').addEventListener('click',e=>{const bt=e.target.closest('[data-b]');if(!bt)return;const b=D.BUNDLES.find(x=>x.id===bt.dataset.b);Object.keys(b.items).forEach(id=>{const it=D.itemById(id);D.cart.add({id,name:it.name,price:it.price,svc:'frozen',meta:it.meta},b.items[id])});D.toast(b.n+' added')});
$('#fz').innerHTML=D.FRZ.map(i=>'<div><span class="t">'+X.pic(i,150)+'</span><span><b>'+esc(i.n)+'</b><small>'+esc(i.w)+' · '+fmt(i.p)+'</small></span>'+X.ctl(i.id)+'</div>').join('');
$('#ext').onclick=()=>X.enquiry('Extended delivery enquiry','Frozen order enquiry for an address outside the core zone.',{guests:false,lead:3});
/* ---- Feast quiz ---- */
const Q=[{q:'What are we celebrating?',o:D.EVENTS.map(e=>e[0])},{q:'How many guests?',o:['10–25','25–60','60+']},{q:'What should the table feel like?',o:D.FOODPREF.slice(0,6)}];let qa=[],qi=0;
function quiz(){if(qi<Q.length){$('#quiz').innerHTML='<div class="qs">'+Q.map((_,i)=>'<i class="'+(i<=qi?'on':'')+'"></i>').join('')+'</div><h4>'+Q[qi].q+'</h4><div class="qo">'+Q[qi].o.map(o=>'<button data-o="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>';return}
 const p=D.PKGS[qa[1]==='10–25'?0:qa[1]==='25–60'?1:2];$('#quiz').innerHTML='<span class="x-eyebrow">Our suggestion</span><h4>'+esc(p.n)+' <small style="font:400 1rem var(--x-font)">· '+esc(p.g)+'</small></h4><p>For your <b>'+esc(qa[0])+'</b> with a <b>'+esc(qa[2].toLowerCase())+'</b> feel — from '+fmt(p.from)+' per head <em>(sample price)</em>.</p><ul>'+p.pts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><button class="x-btn" id="qreq">Request this quote (simulated)</button> <button class="x-btn ghost" id="qre">Start again</button>'}
$('#quiz').addEventListener('click',e=>{const o=e.target.closest('[data-o]');if(o){qa[qi++]=o.dataset.o;quiz();return}if(e.target.id==='qre'){qa=[];qi=0;quiz()}if(e.target.id==='qreq'){const p=D.PKGS[qa[1]==='10–25'?0:qa[1]==='25–60'?1:2];X.enquiry('Catering quote request',esc(qa[0])+' · '+esc(qa[1])+' guests · '+esc(p.n)+' · '+esc(qa[2]),{lead:C.sample.cateringLeadDays})}});quiz();
$('#boxes').innerHTML=D.BOXES.map(b=>'<div class="bx">'+X.pic(b,500)+'<div class="t"><h4 style="font-size:1.5rem">'+esc(b.n)+'</h4><p>'+esc(b.d)+'</p><div class="r"><b>'+fmt(b.p)+'</b>'+X.ctl(b.id)+'</div></div></div>').join('');
/* ---- Club / find ---- */
$('#clubf').addEventListener('submit',e=>{e.preventDefault();if(!D.validate(e.target))return;D.toast('Welcome to the club (simulated — nothing stored)');e.target.reset()});
$('#pcbox').innerHTML=X.pcHTML();$('#faq').innerHTML=D.FAQ.map(f=>'<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>').join('');
/* ---- basket ---- */
X.mountCart($('#cartbox'));const dr=$('#drawer'),sc=$('#scrim');const tg=o=>{dr.classList.toggle('on',o);sc.classList.toggle('on',o)};
$('#open').onclick=$('#open2').onclick=()=>tg(true);$('#close').onclick=sc.onclick=()=>tg(false);document.addEventListener('click',e=>{if(e.target.closest('[data-checkout]'))tg(false)});
document.dispatchEvent(new Event('cart:change'));
})();
