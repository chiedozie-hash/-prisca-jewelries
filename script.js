const products = [];
const cart = [];
const money = value => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(value);
const $ = id => document.getElementById(id);

$('year').textContent = new Date().getFullYear();

const menuToggle = $('menuToggle');
const mainNav = $('mainNav');
menuToggle.addEventListener('click',()=>{const open=mainNav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));menuToggle.textContent=open?'×':'☰';});
mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mainNav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.textContent='☰';}));

function showToast(message){const toast=$('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2600);}
function openCart(){ $('cartDrawer').classList.add('open');$('drawerBackdrop').classList.add('open');$('cartDrawer').setAttribute('aria-hidden','false');}
function closeCart(){ $('cartDrawer').classList.remove('open');$('drawerBackdrop').classList.remove('open');$('cartDrawer').setAttribute('aria-hidden','true');}
$('openCart').addEventListener('click',openCart);$('closeCart').addEventListener('click',closeCart);$('drawerBackdrop').addEventListener('click',closeCart);

function renderCart(){
  $('cartCount').textContent=cart.reduce((sum,item)=>sum+item.qty,0);
  $('cartTotal').textContent=money(cart.reduce((sum,item)=>sum+item.price*item.qty,0));
  $('checkoutButton').disabled=cart.length===0;
  $('cartItems').innerHTML=cart.length?cart.map(item=>`<div class="cart-row"><div><h4>${escapeHTML(item.name)}</h4><small>${money(item.price)} each</small><div class="qty-controls"><button data-change="-1" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-change="1" data-id="${item.id}" aria-label="Increase quantity">+</button></div></div><strong>${money(item.price*item.qty)}</strong></div>`).join(''):'<p class="empty-cart">Your bag is waiting for something beautiful.</p>';
  $('cartItems').querySelectorAll('[data-change]').forEach(button=>button.addEventListener('click',()=>{const item=cart.find(p=>p.id===button.dataset.id);if(!item)return;item.qty+=Number(button.dataset.change);if(item.qty<=0)cart.splice(cart.indexOf(item),1);renderCart();}));
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
$('checkoutButton').addEventListener('click',()=>{closeCart();$('orderDialog').showModal();});
$('closeOrder').addEventListener('click',()=>$('orderDialog').close());
$('orderForm').addEventListener('submit',event=>{
  event.preventDefault();
  if(!cart.length)return;
  const form=new FormData(event.currentTarget);
  const orderNumber='PJ-'+new Date().toISOString().slice(0,10).replaceAll('-','')+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
  const order={orderNumber,createdAt:new Date().toISOString(),customer:{name:form.get('name'),email:form.get('email'),phone:form.get('phone'),address:form.get('address')},items:cart.map(item=>({...item})),total:cart.reduce((sum,item)=>sum+item.price*item.qty,0),status:'Order request received — awaiting confirmation'};
  // This is a temporary browser-only demonstration. Connect a database before accepting real customer orders.
  const saved=JSON.parse(localStorage.getItem('prisca_demo_orders')||'[]');saved.push(order);localStorage.setItem('prisca_demo_orders',JSON.stringify(saved));
  const lines=order.items.map(item=>`- ${item.name} x${item.qty}: ${money(item.price*item.qty)}`).join('%0A');
  const message=`Hello Prisca_jewelries, I would like to place order ${orderNumber}.%0A${lines}%0A Total: ${money(order.total)}%0AName: ${order.customer.name}%0APhone: ${order.customer.phone}%0AEmail: ${order.customer.email}%0ADelivery address: ${order.customer.address}%0APlease confirm availability, delivery and payment instructions.`;
  cart.splice(0,cart.length);renderCart();event.currentTarget.reset();$('orderDialog').close();
  showToast('Order request created: '+orderNumber);
  setTimeout(()=>{window.open('https://wa.me/2349027488221?text='+message,'_blank','noopener');},450);
});
$('filters').addEventListener('click',event=>{if(event.target.matches('.filter')){document.querySelectorAll('.filter').forEach(button=>button.classList.remove('active'));event.target.classList.add('active');showToast('Product catalogue will be added soon.');}});
$('productSearch').addEventListener('input',()=>{if($('productSearch').value.trim())showToast('The full product catalogue is coming soon.');});
renderCart();