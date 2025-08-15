const products = [
  { id: "arv-001", title: "عطر كلاسيك 50ml", category: "عطور", price: 4500, image: "images/perfume1.png", description: "عطر Arvia برائحة زهرية خشبية، ثبات عالٍ ولمسة راقية." },
  { id: "arv-002", title: "كريم ترطيب الوجه 50ml", category: "عناية بالوجه", price: 2200, image: "images/cream1.png", description: "كريم مرطب خفيف يمتص بسرعة ويمنح نعومة فورية." },
  { id: "arv-003", title: "جل استحمام منعش 300ml", category: "عناية بالجسم", price: 1500, image: "images/bodygel1.png", description: "جل استحمام برائحة منعشة مناسب للاستخدام اليومي." },
  { id: "arv-004", title: "روج حريري 04", category: "مكياج", price: 1800, image: "images/lipstick1.png", description: "أحمر شفاه بتركيبة ناعمة ولمعان متوازن." }
];

let cart = JSON.parse(localStorage.getItem('cart_arvia')) || {};

const $ = (s)=>document.querySelector(s);
const els = {
  products: $("#products"),
  search: $("#search"),
  category: $("#category-filter"),
  sort: $("#sort-select"),
  cartBtn: $("#cart-toggle"),
  cartPanel: $("#cart"),
  cartItems: $("#cart-items"),
  cartCount: $("#cart-count"),
  cartTotal: $("#cart-total"),
  checkout: $("#checkout-btn"),
  clearCart: $("#clear-cart"),
  modal: $("#product-modal"),
  modalClose: $("#modal-close"),
  modalImage: $("#modal-image"),
  modalTitle: $("#modal-title"),
  modalDesc: $("#modal-desc"),
  modalPrice: $("#modal-price"),
  modalQty: $("#modal-qty"),
  addToCart: $("#add-to-cart"),
  year: $("#year")
};

els.year.textContent = new Date().getFullYear();
const formatPrice = (n)=> n.toLocaleString('ar-DZ') + ' د.ج';

function renderProducts(list){
  els.products.innerHTML = '';
  if(!list.length){ els.products.innerHTML = '<p>لا يوجد منتجات مطابقة.</p>'; return; }
  list.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'product';
    card.innerHTML = \`
      <img src="\${p.image}" alt="\${p.title}" loading="lazy">
      <h4>\${p.title}</h4>
      <div class="muted">\${p.category}</div>
      <div class="price">\${formatPrice(p.price)}</div>
      <div class="meta">
        <button class="btn muted view-btn" data-id="\${p.id}">عرض</button>
        <button class="btn primary add-btn" data-id="\${p.id}">أضف للسلة</button>
      </div>\`;
    els.products.appendChild(card);
  });
}

function applyFilters(){
  const q = els.search.value.trim().toLowerCase();
  const cat = els.category.value;
  const sort = els.sort.value;
  let filtered = products.filter(p=>{
    const s = (p.title+' '+p.description+' '+p.category).toLowerCase();
    return s.includes(q) && (cat==='all' || p.category===cat);
  });
  if(sort==='price-asc') filtered.sort((a,b)=>a.price-b.price);
  if(sort==='price-desc') filtered.sort((a,b)=>b.price-a.price);
  renderProducts(filtered);
}

function openModal(id){
  const p = products.find(x=>x.id===id);
  if(!p) return;
  els.modalImage.src = p.image;
  els.modalImage.alt = p.title;
  els.modalTitle.textContent = p.title;
  els.modalDesc.textContent = p.description;
  els.modalPrice.textContent = formatPrice(p.price);
  els.modalQty.value = 1;
  els.addToCart.dataset.id = p.id;
  els.modal.classList.remove('hidden');
}

function closeModal(){ els.modal.classList.add('hidden'); }
function saveCart(){ localStorage.setItem('cart_arvia', JSON.stringify(cart)); }

function renderCart(){
  const items = Object.values(cart);
  els.cartItems.innerHTML = '';
  if(items.length===0){ els.cartItems.innerHTML = '<p>السلة فارغة.</p>'; }
  else{
    items.forEach(it=>{
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = \`
        <img src="\${it.image}" alt="\${it.title}">
        <div class="info">
          <div><strong>\${it.title}</strong></div>
          <div class="muted">\${formatPrice(it.price)} × \${it.qty}</div>
        </div>
        <div class="actions">
          <button class="btn muted dec" data-id="\${it.id}">−</button>
          <button class="btn muted inc" data-id="\${it.id}">+</button>
        </div>\`;
      els.cartItems.appendChild(row);
    });
  }
  const count = items.reduce((s,i)=>s+i.qty,0);
  const total = items.reduce((s,i)=>s+i.qty*i.price,0);
  els.cartCount.textContent = count;
  els.cartTotal.textContent = formatPrice(total);
}

function addToCart(id, qty=1){
  const p = products.find(x=>x.id===id);
  if(!p) return;
  if(cart[id]) cart[id].qty += qty;
  else cart[id] = { id:p.id, title:p.title, price:p.price, image:p.image, qty:qty };
  saveCart(); renderCart();
}

// Events
els.search.addEventListener('input', applyFilters);
els.category.addEventListener('change', applyFilters);
els.sort.addEventListener('change', applyFilters);
document.addEventListener('click', (e)=>{
  const t=e.target;
  if(t.matches('.view-btn')) openModal(t.dataset.id);
  if(t.matches('.add-btn')) addToCart(t.dataset.id, 1);
  if(t.matches('#cart-toggle')){ const hidden = els.cartPanel.classList.toggle('hidden'); els.cartBtn.setAttribute('aria-expanded', String(!hidden)); }
  if(t.matches('#modal-close') || t===els.modal) closeModal();
  if(t.matches('.inc')) addToCart(t.dataset.id,1);
  if(t.matches('.dec')){ const id=t.dataset.id; if(!cart[id]) return; cart[id].qty-=1; if(cart[id].qty<=0) delete cart[id]; saveCart(); renderCart(); }
  if(t.matches('#clear-cart')){ if(confirm('هل تريد تفريغ السلة؟')){ cart={}; saveCart(); renderCart(); } }
  if(t.matches('#checkout-btn')){
    if(Object.keys(cart).length===0){ alert('السلة فارغة'); return; }
    const order={ items:Object.values(cart), total:Object.values(cart).reduce((s,i)=>s+i.qty*i.price,0), createdAt:new Date().toISOString() };
    console.log('Order (demo):', order);
    alert('تم إنشاء الطلب (تجريبي). اربط هذه الخطوة مع خادم أو بوابة دفع لاحقًا.');
    cart={}; saveCart(); renderCart();
  }
});

applyFilters();
renderCart();
