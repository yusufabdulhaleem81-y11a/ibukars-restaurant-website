'use strict';
(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const products = new Map(MENU_PRODUCTS.map(p => [p.id, p]));
  const currency = new Intl.NumberFormat('en-NG', {style:'currency',currency:'NGN',maximumFractionDigits:0});
  const formatPrice = value => currency.format(value);
  const priceLabel = p => p.price === null ? 'Price on request' : formatPrice(p.price);
  const whatsapp = 'https://wa.me/2349013583494';
  const business = "I.Bukar's Treats And Catering Service";
  const cartKey = 'ibukars-cart-v1';
  const perPage = 12;
  const state = {category:'All dishes',query:'',limit:perPage,cart:loadCart()};
  const cartDialog = $('#cart-dialog');
  const checkoutDialog = $('#checkout-dialog');
  let toastTimer;
  let lastFocus;
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  // Only catalogue-controlled strings are used for dynamic markup, never customer data.
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
      return Object.fromEntries(Object.entries(saved).filter(([id, qty]) =>
        products.has(id) && Number.isInteger(qty) && qty > 0 && qty <= 999));
    } catch { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem(cartKey, JSON.stringify(state.cart)); }
    catch { /* Cart remains usable in memory when browser storage is unavailable. */ }
  }
  function cartLines() {
    return Object.entries(state.cart).map(([id, quantity]) => ({product:products.get(id),quantity}));
  }
  function totals() {
    return cartLines().reduce((t, {product, quantity}) => {
      t.count += quantity;
      if (product.price === null) t.unpriced += quantity;
      else t.subtotal += product.price * quantity;
      return t;
    }, {count:0,subtotal:0,unpriced:0});
  }
  function subtotalText(t) {
    if (!t.count) return formatPrice(0);
    if (t.unpriced === t.count) return 'To be confirmed';
    return formatPrice(t.subtotal) + (t.unpriced ? ' + unpriced items' : '');
  }
  function totalText(t) {
    return t.unpriced ? 'To be confirmed' : formatPrice(t.subtotal);
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('show');
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2400);
  }
  function productCard(p) {
    return '<article class="product" data-product="'+escape(p.id)+'">'+
      '<div class="product-image"><img src="'+escape(p.image)+'" alt="'+escape(p.name)+(p.illustration?' (illustrative image)':p.enhanced?' (AI-enhanced catalogue reference)':'')+'" loading="lazy" decoding="async">'+
      (p.illustration?'<span class="image-credit">Illustrative image</span>':'')+'</div>'+
      '<div class="product-content"><div class="product-category">'+escape(p.category)+'</div>'+
      '<h3>'+escape(p.name)+'</h3><p>'+escape(p.description)+'</p>'+
      '<div class="product-bottom"><span class="product-price">'+escape(priceLabel(p))+'</span>'+
      '<button class="add-btn" type="button" data-add="'+escape(p.id)+'" aria-label="Add '+escape(p.name)+' to cart">'+icon('plus')+' Add to cart</button></div></div></article>';
  }
  function renderFilters() {
    $('#filters').innerHTML=['All dishes', ...MENU_CATEGORIES].map(category =>
      '<button type="button" class="filter" data-category="'+escape(category)+'" aria-pressed="'+(category===state.category)+'">'+escape(category)+'</button>').join('');
  }
  function renderMenu() {
    const query = state.query.trim().toLocaleLowerCase();
    const catalogue = state.category === 'All dishes' && !query
      ? [...MENU_PRODUCTS].sort((a,b) => Number(a.price===null)-Number(b.price===null))
      : MENU_PRODUCTS;
    const matching = catalogue.filter(p =>
      (state.category === 'All dishes' || p.category === state.category) &&
      (!query || (p.name+' '+p.description+' '+p.category).toLocaleLowerCase().includes(query)));
    const visible = matching.slice(0,state.limit);
    $('#menu-grid').innerHTML = visible.map(productCard).join('');
    $('#empty-menu').hidden = matching.length !== 0;
    $('#result-count').textContent = matching.length ? 'Showing '+visible.length+' of '+matching.length+' dishes' : '0 dishes';
    $('#show-more').hidden = visible.length >= matching.length;
    $$('.filter').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === state.category)));
  }
  function updateCart(id, delta) {
    if (!products.has(id)) return;
    const qty = Math.max(0,Math.min(999,(state.cart[id] || 0)+delta));
    if (!qty) delete state.cart[id]; else state.cart[id]=qty;
    saveCart();
    renderCart();
  }
  function renderCart() {
    const t=totals();
    $('#cart-count').textContent=t.count;
    $('#cart-open').setAttribute('aria-label','Open cart, '+t.count+' item'+(t.count===1?'':'s'));
    $('#cart-items').innerHTML = t.count ? cartLines().map(({product:p,quantity:q}) =>
      '<article class="cart-row"><img src="'+escape(p.image)+'" alt="" width="72" height="68"><div><h3>'+escape(p.name)+'</h3>'+
      '<p>'+escape(p.price===null?'Price on request':formatPrice(p.price)+' each')+'</p>'+
      '<div class="qty"><button type="button" data-qty="'+p.id+'" data-delta="-1" aria-label="Decrease '+escape(p.name)+' quantity">'+icon('minus')+'</button>'+
      '<span aria-label="Quantity">'+q+'</span><button type="button" data-qty="'+p.id+'" data-delta="1" aria-label="Increase '+escape(p.name)+' quantity" '+(q>=999?'disabled':'')+'>'+icon('plus')+'</button></div></div>'+
      '<div class="cart-row-end"><strong>'+escape(p.price===null?'Confirm':formatPrice(p.price*q))+'</strong><br><button class="remove-btn" type="button" data-remove="'+p.id+'" aria-label="Remove '+escape(p.name)+'">Remove</button></div></article>').join('')
      : '<div class="cart-empty">'+icon('bag')+'<h3>Your cart is empty</h3><p>Add a meal, treat or catering package to get started.</p></div>';
    $('#subtotal').textContent=subtotalText(t);
    $('#total').textContent=totalText(t);
    $('#checkout-open').disabled=!t.count;
    $('#cart-note').textContent=t.unpriced?'Some items need a price confirmation. Delivery fees and final total will be confirmed on WhatsApp.':'Delivery fees, availability and final order total will be confirmed on WhatsApp.';
    $('#checkout-summary').innerHTML='<strong>'+t.count+' item'+(t.count===1?'':'s')+'</strong><ul>'+cartLines().map(({product:p,quantity:q})=>
      '<li>'+q+' × '+escape(p.name)+' — '+escape(p.price===null?'Price to confirm':formatPrice(p.price*q))+'</li>').join('')+
      '</ul><div class="summary-row"><span>Food total</span><strong>'+escape(totalText(t))+'</strong></div>';
  }
  function syncModal() {
    document.body.classList.toggle('modal-open',cartDialog.open || checkoutDialog.open);
  }
  function showDialog(dialog) {
    if (dialog.open) return;
    if (!cartDialog.open && !checkoutDialog.open) lastFocus = document.activeElement;
    if (dialog===cartDialog && checkoutDialog.open) checkoutDialog.close();
    if (dialog===checkoutDialog && cartDialog.open) cartDialog.close();
    dialog.showModal();
    syncModal();
    $('.drawer-header button',dialog)?.focus();
  }
  function closeDialog(dialog) {
    if(dialog.open)dialog.close();
    syncModal();
    if (!cartDialog.open && !checkoutDialog.open && lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
  }
  for (const dialog of [cartDialog,checkoutDialog]) {
    dialog.addEventListener('close',syncModal);
    dialog.addEventListener('click',e=>{
      if (e.target===dialog) {
        const rect=dialog.getBoundingClientRect();
        if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) closeDialog(dialog);
      }
    });
  }
  function openWhatsApp(message) {
    // User reviews and sends the prepared message in WhatsApp; no order is sent automatically.
    const url=whatsapp+(message?'?text='+encodeURIComponent(message):'');
    window.open(url,'_blank','noopener,noreferrer');
  }
  function validateForm(form) {
    for(const input of $$('input,textarea',form)) {
      input.setCustomValidity('');
      if(input.required && !input.value.trim()) input.setCustomValidity('Please enter this information.');
      else if(input.type==='tel' && (!/^[+0-9() .-]+$/.test(input.value.trim()) || input.value.replace(/\D/g,'').length<7 || input.value.replace(/\D/g,'').length>15)) input.setCustomValidity('Enter a valid phone number.');
      else if(input.minLength>0 && input.value.trim().length<input.minLength && (input.required||input.value)) input.setCustomValidity('Please enter at least '+input.minLength+' characters.');
    }
    return form.reportValidity();
  }
  function formData(form) {
    return Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
  }
  function orderMessage(data) {
    const t=totals();
    let lines = ['*NEW ORDER — '+business+'*','','*Customer*','Name: '+data.name,'Phone: '+data.phone,'Delivery address: '+data.address,'','*Order items*'];
    for(const {product:p,quantity:q} of cartLines()) {
      lines.push(q+' × '+p.name+' — '+(p.price===null?'unit price & line total to confirm':formatPrice(p.price)+' each = '+formatPrice(p.price*q)));
    }
    lines.push('', 'Known item subtotal: '+(t.unpriced===t.count?'To be confirmed':formatPrice(t.subtotal)),
      'Food total: '+totalText(t), 'Delivery: to be confirmed', 'Final payable total: to be confirmed by restaurant',
      '', 'Special instructions: '+(data.notes||'None'), '', 'Please confirm prices, availability, delivery and final total. Thank you!');
    return lines.join('\n');
  }
  // Event delegation keeps catalogue and cart controls functional after rerenders.
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.add) {
      const p=products.get(button.dataset.add);
      const before=state.cart[p.id]||0;
      updateCart(p.id,1);
      toast(before>=999?'Maximum quantity reached.':p.name+' added to cart');
      if(before<999){
        button.innerHTML=icon('check')+' Added';
        clearTimeout(button._reset);
        button._reset=setTimeout(()=>{if(button.isConnected)button.innerHTML=icon('plus')+' Add to cart';},1000);
      }
    }
    if(button.dataset.category) {
      state.category=button.dataset.category; state.limit=perPage; renderMenu();
    }
    if(button.dataset.qty) {
      const id=button.dataset.qty, delta=Number(button.dataset.delta);
      updateCart(id,delta);
      const next=$('[data-qty="'+id+'"][data-delta="'+delta+'"]');
      (next||$('#checkout-open')).focus({preventScroll:true});
    }
    if(button.dataset.remove) {
      delete state.cart[button.dataset.remove];saveCart();renderCart();$('#continue-shopping').focus({preventScroll:true});
    }
    if(button.dataset.close) closeDialog(document.getElementById(button.dataset.close));
  });
  $('#search').addEventListener('input',e=>{state.query=e.target.value;state.limit=perPage;renderMenu()});
  $('#show-more').addEventListener('click',()=>{state.limit+=perPage;renderMenu()});
  $('#reset-filters').addEventListener('click',()=>{state.category='All dishes';state.query='';state.limit=perPage;$('#search').value='';renderMenu();$('#search').focus()});
  $('#cart-open').addEventListener('click',()=>{renderCart();showDialog(cartDialog)});
  $('[data-order]').addEventListener('click',e=>{if(totals().count){e.preventDefault();renderCart();showDialog(cartDialog)}else{state.category='All dishes';state.query='';state.limit=perPage;$('#search').value='';renderMenu()}});
  $('#continue-shopping').addEventListener('click',()=>{closeDialog(cartDialog);location.hash='menu'});
  $('#checkout-open').addEventListener('click',()=>{if(totals().count){renderCart();showDialog(checkoutDialog)}});
  $('#back-to-cart').addEventListener('click',()=>showDialog(cartDialog));
  $('#checkout-form').addEventListener('submit',e=>{
    e.preventDefault();
    if (!totals().count || !validateForm(e.currentTarget)) return;
    openWhatsApp(orderMessage(formData(e.currentTarget)));
    // Keep cart intact until the customer has confirmed the order in WhatsApp.
    toast('Order prepared. Review and send it in WhatsApp.');
  });
  $('#contact-form').addEventListener('submit',e=>{
    e.preventDefault();
    if(!validateForm(e.currentTarget))return;
    const d=formData(e.currentTarget);
    openWhatsApp('Hello '+business+'!\n\nName: '+d.name+'\nPhone: '+d.phone+'\nMessage: '+d.message);
    toast('Message prepared for WhatsApp.');
  });
  for(const form of $$('#checkout-form,#contact-form')) form.addEventListener('input',e=>e.target.setCustomValidity?.(''));
  $('#quick-chat').addEventListener('click',()=>openWhatsApp('Hello '+business+'! I would like to make an enquiry.'));
  const menuToggle=$('#menu-toggle'), nav=$('#nav');
  function setNav(open) {
    nav.classList.toggle('open',open);
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    menuToggle.innerHTML=icon(open?'close':'menu');
  }
  menuToggle.addEventListener('click',()=>setNav(!nav.classList.contains('open')));
  $$('.nav a').forEach(link=>link.addEventListener('click',()=>{
    $$('.nav a').forEach(a=>a.classList.toggle('active',a===link));
    setNav(false);
  }));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open'))setNav(false)});
  document.addEventListener('click',e=>{if(nav.classList.contains('open') && !e.target.closest('.header'))setNav(false)});
  window.matchMedia('(min-width:821px)').addEventListener?.('change',e=>{if(e.matches)setNav(false)});
  window.addEventListener('storage',e=>{if(e.key===cartKey){state.cart=loadCart();renderCart();if(!totals().count&&checkoutDialog.open)showDialog(cartDialog)}});
  // Update current navigation section while the visitor scrolls.
  if('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) {
        $$('.nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));
      }
    },{rootMargin:'-18% 0px -62% 0px'});
    for (const id of ['home','menu','about','catering','contact']) observer.observe(document.getElementById(id));
  }
  $('#year').textContent=new Date().getFullYear();
  $('#featured-grid').innerHTML=['mandi-rice','grill-chicken','shinkafa-da-wake','bento-cakes'].map(id=>productCard(products.get(id))).join('');
  renderFilters();renderMenu();renderCart();
})();
