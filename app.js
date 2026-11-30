const WHATSAPP = '5581993729165';
const groups = [
  {id:'pastel',name:'Pastel',category:'pastel',image:'assets/pastel.jpg',tag:'Pastel',options:[
    {id:'pastel-charque',name:'Pastel de charque',label:'Charque · R$ 8,00',price:8},
    {id:'pastel-calabresa',name:'Pastel de calabresa',label:'Calabresa · R$ 7,00',price:7},
    {id:'pastel-queijo',name:'Pastel de queijo',label:'Queijo · R$ 7,00',price:7},
    {id:'pastel-frango',name:'Pastel de frango',label:'Frango · R$ 7,00',price:7},
    {id:'pastel-carne',name:'Pastel de carne',label:'Carne · R$ 7,00',price:7},
    {id:'pastel-mussarela-fiambre',name:'Pastel de mussarela com fiambre',label:'Mussarela com fiambre · R$ 7,00',price:7},
  ]},
  {id:'coxinha',name:'Coxinha',category:'salgado',image:'assets/coxinha.jpg',tag:'Salgado',options:[{id:'coxinha-unit',name:'Coxinha',price:2.5}]},
  {id:'empadao',name:'Empadão de frango',category:'salgado',image:'assets/empadao-referencia.jpg',tag:'Salgado',options:[{id:'empadao-frango',name:'Empadão de frango',price:10}]},
  {id:'hotdog',name:'Cachorro-quente',category:'lanche',image:'assets/cachorro-quente.jpg',tag:'Lanche',options:[{id:'cachorro-quente',name:'Cachorro-quente',price:7.5}]},
  {id:'coca',name:'Coca-Cola',category:'bebida',image:'assets/coca-cola.jpg',tag:'Bebida',options:[
    {id:'coca-cola-2l',name:'Coca-Cola retornável 2 L',label:'Retornável · 2 L',price:null},
    {id:'coca-cola-1l',name:'Coca-Cola retornável 1 L',label:'Retornável · 1 L',price:null},
    {id:'coca-cola-lata',name:'Coca-Cola lata 350 ml',label:'Lata · 350 ml',price:null},
    {id:'coca-cola-pet',name:'Coca-Cola PET 250 ml',label:'PET · 250 ml',price:null},
  ]},
  {id:'guarana',name:'Guaraná Antarctica',category:'bebida',image:'assets/guarana.jpg',tag:'Bebida',options:[
    {id:'guarana-1l',name:'Guaraná Antarctica 1 L',label:'Garrafa · 1 L',price:null},
    {id:'guarana-lata',name:'Guaraná Antarctica lata 350 ml',label:'Lata · 350 ml',price:null},
    {id:'guarana-pet',name:'Guaraná Antarctica PET 250 ml',label:'PET · 250 ml',price:null},
  ]},
];
const state={cart:{},filter:'todos',query:'',fulfillment:null};
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const money=value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
const grid=$('#productGrid'),cartDrawer=$('#cartDrawer'),checkoutOverlay=$('#checkoutOverlay');
let toastTimeout;
function renderProducts(){
  const q=state.query.trim().toLocaleLowerCase('pt-BR');
  const filtered=groups.filter(g=>(state.filter==='todos'||g.category===state.filter)&&`${g.name} ${g.options.map(o=>o.name).join(' ')}`.toLocaleLowerCase('pt-BR').includes(q));
  grid.innerHTML=filtered.length?filtered.map((g,i)=>{
    const multi=g.options.length>1;
    const options=g.options.map(o=>`<option value="${o.id}">${o.label||o.name}</option>`).join('');
    const price=g.category==='bebida'?'Valor sob consulta':multi?'A partir de '+money(Math.min(...g.options.map(o=>o.price))):money(g.options[0].price);
    const sub=g.category==='pastel'?'6 sabores':g.category==='bebida'?'confirme no WhatsApp':'';
    const alt=g.name+' — recorte da arte enviada pela cantina.';
    return `<article class="product-card" style="animation-delay:${Math.min(i*65,300)}ms"><div class="product-image"><img src="${g.image}" alt="${alt}" loading="lazy"><span class="product-tag">${g.tag}</span></div><div class="product-info"><span class="product-category">${g.category==='pastel'?'PASTÉIS':g.category==='salgado'?'SALGADOS':g.category==='lanche'?'LANCHES':'BEBIDAS'}</span><h3>${g.name}</h3>${multi?`<label class="select-wrap"><span class="sr-only">Escolher ${g.name}</span><select data-choice="${g.id}" aria-label="Escolher ${g.name}">${options}</select><span class="select-arrow">⌄</span></label>`:''}<div class="product-bottom"><div class="product-price">${price}${sub?`<small>${sub}</small>`:''}</div><button class="add-button" data-add="${g.id}" aria-label="Adicionar ${g.name} ao pedido">+</button></div></div></article>`;
  }).join(''):'<div class="no-results"><strong>Não achei esse sabor.</strong><p>Tente outra busca ou fale com a cantina pelo WhatsApp.</p></div>';
}
function cartCount(){return Object.values(state.cart).reduce((n,item)=>n+item.qty,0)}
function cartTotal(){return Object.values(state.cart).reduce((sum,item)=>sum+(item.product.price??0)*item.qty,0)}
function cartHasUnpriced(){return Object.values(state.cart).some(item=>item.product.price===null)}
function renderCart(){
  const entries=Object.values(state.cart),count=cartCount();$('#cartCount').textContent=`${count} ${count===1?'item':'itens'}`;$('#cartEmpty').style.display=count?'none':'flex';$('#drawerBottom').style.display=count?'block':'none';
  $('#cartItems').innerHTML=entries.map(({product:p,qty})=>`<div class="cart-row"><img class="cart-thumb" src="${p.image}" alt="" loading="lazy"><div><h3>${p.name}</h3><small>${p.price===null?'Preço a confirmar':money(p.price)+' cada'}</small><div class="quantity-controls"><button data-qty="${p.id}" data-change="-1" aria-label="Diminuir">−</button><span>${qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Aumentar">+</button></div></div><div class="cart-row-price">${p.price===null?'—':money(p.price*qty)}</div></div>`).join('');
  $('#subtotal').textContent=money(cartTotal());$('#checkoutSubtotal').textContent=money(cartTotal());$('#subtotalLabel').textContent=cartHasUnpriced()?'Subtotal parcial':'Subtotal';$('#cartDisclaimer').textContent=cartHasUnpriced()?'Há bebidas sem preço na arte; a loja confirma o valor pelo WhatsApp.':'Entrega e confirmação final são combinadas pelo WhatsApp.';
}
function showToast(text){const el=$('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('visible'),2100)}
function closeCart(){}
function openCart(){document.querySelector('#pedido').scrollIntoView({behavior:'smooth'});}
function openCheckout(){if(!cartCount()){showToast('Adicione pelo menos um item ao pedido.');return}checkoutOverlay.classList.add('open');checkoutOverlay.setAttribute('aria-hidden','false');document.body.classList.add('no-scroll');$('#customerName').focus()}
function closeCheckout(){checkoutOverlay.classList.remove('open');checkoutOverlay.setAttribute('aria-hidden','true');document.body.classList.remove('no-scroll')}
grid.addEventListener('click',e=>{const button=e.target.closest('[data-add]');if(!button)return;const group=groups.find(g=>g.id===button.dataset.add);if(!group)return;const selector=$(`[data-choice="${group.id}"]`,button.closest('.product-card'));const product=group.options.find(o=>o.id===(selector?.value||group.options[0].id));const item={...product,image:group.image};if(!state.cart[item.id])state.cart[item.id]={product:item,qty:0};state.cart[item.id].qty++;renderCart();$('#cartDrawer').classList.add('cart-updated');setTimeout(()=>$('#cartDrawer').classList.remove('cart-updated'),500);button.classList.add('added');button.textContent='✓';setTimeout(()=>{button.classList.remove('added');button.textContent='+'},700);showToast(`${item.name} adicionado ao pedido.`)});
$('#cartItems').addEventListener('click',async e=>{
  const button=e.target.closest('[data-qty]');if(!button)return;
  const id=button.dataset.qty,item=state.cart[id];if(!item)return;
  const nextQty=item.qty+Number(button.dataset.change);
  if(nextQty<=0){
    delete state.cart[id];renderCart();return;
  }
  item.qty=nextQty;renderCart();$('#cartDrawer').classList.add('cart-updated');setTimeout(()=>$('#cartDrawer').classList.remove('cart-updated'),500);
});
$$('.filter').forEach(button=>button.addEventListener('click',()=>{$$('.filter').forEach(b=>b.classList.remove('active'));button.classList.add('active');state.filter=button.dataset.filter;renderProducts()}));
$('#searchInput').addEventListener('input',e=>{state.query=e.target.value;renderProducts()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();$('#searchInput').focus()}if(e.key==='Escape'){closeCheckout()}});
$('#checkoutButton').addEventListener('click',openCheckout);
$('#closeCheckout').addEventListener('click',closeCheckout);checkoutOverlay.addEventListener('click',e=>{if(e.target===checkoutOverlay)closeCheckout()});
$$('.fulfillment').forEach(button=>button.addEventListener('click',()=>{state.fulfillment=button.dataset.fulfillment;$$('.fulfillment').forEach(b=>b.classList.toggle('active',b===button));$('#addressGroup').hidden=state.fulfillment!=='entrega';$('#customerAddress').required=state.fulfillment==='entrega'}));
$('#checkoutForm').addEventListener('submit',e=>{e.preventDefault();if(!cartCount())return;if(!state.fulfillment){showToast('Escolha entrega ou retirada.');return}const form=new FormData(e.currentTarget),name=String(form.get('name')||'').trim(),address=String(form.get('address')||'').trim(),notes=String(form.get('notes')||'').trim();if(!name){$('#customerName').focus();return}if(state.fulfillment==='entrega'&&!address){$('#customerAddress').focus();return}
 const lines=Object.values(state.cart).map(({product:p,qty})=>`• ${qty}x ${p.name} — ${p.price===null?'valor a confirmar':money(p.price*qty)}`);const delivery=state.fulfillment==='entrega'?`Entrega\nEndereço: ${address}\nTaxa: a combinar`:'Retirada no estabelecimento';const message=[`Olá! Quero fazer um pedido na Cantina das Gêmeas.`,``,`Nome: ${name}`,`Recebimento: ${delivery}`,``,`Itens:`,...lines,``,`Subtotal dos itens com preço informado: ${money(cartTotal())}${cartHasUnpriced()?' (parcial; bebidas a confirmar)':''}`,...(notes?[``,`Observação: ${notes}`]:[]),``,`Pode confirmar disponibilidade e valor final?`].join('\n');window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
});
const mobileMenu=$('#mobileMenu');mobileMenu.addEventListener('click',()=>{const open=$('.main-nav').classList.toggle('open');mobileMenu.setAttribute('aria-expanded',String(open))});$$('.main-nav a').forEach(a=>a.addEventListener('click',()=>{$('.main-nav').classList.remove('open');mobileMenu.setAttribute('aria-expanded','false')}));$('#year').textContent=new Date().getFullYear();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}}),{threshold:.12});$$('.reveal').forEach(el=>observer.observe(el));renderProducts();renderCart();

const progressBar=$('#scrollProgress'),siteHeader=$('.site-header');
let scrollFrame=0;
window.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progressBar.style.transform=`scaleX(${max>0?window.scrollY/max:0})`;siteHeader.classList.toggle('scrolled',window.scrollY>18);scrollFrame=0})},{passive:true});
