/* ==========================================================
   EMILIA'S GRACES — Shared Cart System
   Place this file in your project root folder.
   Load on every page: <script src="cart.js"></script>
   ========================================================== */

const EGCart = (() => {

  const STORAGE_KEY = 'eg_cart';

  function getCart() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateBadges();
  }

  function addItem(id, name, price, image) {
    // Normalize image path — strip leading ../ so it always works from root
    if (image && image.startsWith('../')) {
      image = image.replace(/^(\.\.\/)+/, '');
    }
    const cart = getCart();
    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price: parseFloat(price), image: image || '', qty: 1 });
    }
    saveCart(cart);
    flashButton(id);
  }

  function removeItem(id) {
    saveCart(getCart().filter(i => i.id !== id));
  }

  function setQty(id, qty) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    if (qty <= 0) { removeItem(id); return; }
    item.qty = qty;
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function updateBadges() {
    const total = getCart().reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = total;
      el.style.display = total > 0 ? 'flex' : 'none';
    });
  }

  function flashButton(id) {
    const btn = document.querySelector(`[data-product-id="${id}"] .btn-add-cart`)
              || document.getElementById(`atc-${id}`);
    if (!btn) return;
    const orig = btn.textContent;
    btn.textContent = 'Added ✓';
    btn.style.background  = 'var(--green)';
    btn.style.borderColor = 'var(--green)';
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background  = '';
      btn.style.borderColor = '';
    }, 1600);
  }

  function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    const summary   = document.getElementById('cart-summary-container');
    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
      container.innerHTML = `
        <div style="text-align:center;padding:5rem 0;">
          <span style="font-size:4rem;display:block;margin-bottom:1.5rem;">🛒</span>
          <h3 style="font-family:var(--font-display);color:var(--ink);">Your cart is empty</h3>
          <p style="color:var(--muted);margin-top:0.75rem;">Add some granola to get started.</p>
          <a href="shop.html" class="btn-eg btn-orange" style="margin-top:1.5rem;display:inline-flex;">Browse Flavors →</a>
        </div>`;
      if (summary) {
        summary.innerHTML = `
          <div class="cart-summary-box">
            <h2 style="font-family:var(--font-display);font-size:var(--text-xl);font-weight:700;color:var(--ink);margin-bottom:1.25rem;">Order Summary</h2>
            <div class="cart-summary-row"><span>Subtotal (0 items)</span><span>$0.00</span></div>
            <div class="cart-summary-row"><span>Shipping</span><span>$0.00</span></div>
            <div class="cart-summary-row"><span>Estimated Tax</span><span>$0.00</span></div>
            <div class="cart-summary-total"><span>Total</span><span>$0.00</span></div>
            <div style="margin-top:1.25rem;">
              <div style="display:flex;gap:0.5rem;">
                <input type="text" placeholder="Promo code"
                  style="flex:1;font-family:var(--font-body);font-size:var(--text-sm);padding:0.6rem 0.85rem;border:1.5px solid var(--linen);border-radius:var(--r-md);background:var(--cream);color:var(--brown);outline:none;" />
                <button class="btn-eg btn-brown btn-sm">Apply</button>
              </div>
            </div>
            <button class="btn-eg btn-orange w-100" style="font-size:0.85rem;padding:1rem;margin-top:1.25rem;opacity:0.5;cursor:not-allowed;">Proceed to Checkout →</button>
            <div style="margin-top:1.25rem;padding-top:1.25rem;border-top:1px solid var(--linen);">
              <div style="font-size:var(--text-xs);color:var(--muted);display:flex;flex-direction:column;gap:0.4rem;">
                <span>🔒 Secure checkout</span>
                <span>🌾 100% Certified Gluten-Free</span>
                <span>📦 Ships in 2–3 business days</span>
                <span>↩️ Easy returns within 30 days</span>
              </div>
            </div>
          </div>`;
      }
      return;
    }

    container.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'" />
        </div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-sub">12 oz · Single Bag</div>
          <div class="cart-item-sub" style="color:var(--green-dark);font-weight:600;margin-top:0.2rem;">🌾 Certified Gluten-Free</div>
        </div>
        <div class="cart-item-qty">
          <button class="cart-qty-btn" onclick="EGCart.setQty('${item.id}', ${item.qty - 1}); EGCart.renderCartPage();">−</button>
          <span class="cart-qty-num">${item.qty}</span>
          <button class="cart-qty-btn" onclick="EGCart.setQty('${item.id}', ${item.qty + 1}); EGCart.renderCartPage();">+</button>
        </div>
        <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        <button onclick="EGCart.removeItem('${item.id}'); EGCart.renderCartPage();"
          style="background:none;border:none;color:var(--muted);cursor:pointer;padding:0.25rem 0.5rem;font-size:1rem;" title="Remove">✕</button>
      </div>
    `).join('');

    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping  = subtotal >= 40 ? 0 : 5.99;
    const tax       = subtotal * 0.08;
    const total     = subtotal + shipping + tax;

    if (summary) {
      summary.innerHTML = `
        <div class="cart-summary-box">
          <h2 style="font-family:var(--font-display);font-size:var(--text-xl);font-weight:700;color:var(--ink);margin-bottom:1.25rem;">Order Summary</h2>
          <div class="cart-summary-row">
            <span>Subtotal (${cart.reduce((s,i) => s + i.qty, 0)} items)</span>
            <span>$${subtotal.toFixed(2)}</span>
          </div>
          <div class="cart-summary-row">
            <span>Shipping</span>
            <span style="${shipping === 0 ? 'color:var(--green-dark);font-weight:600;' : ''}">
              ${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}
            </span>
          </div>
          ${shipping > 0 ? `<div style="font-size:var(--text-xs);color:var(--muted);margin-top:-0.25rem;margin-bottom:0.5rem;">Add $${(40 - subtotal).toFixed(2)} more for free shipping</div>` : ''}
          <div class="cart-summary-row"><span>Estimated Tax</span><span>$${tax.toFixed(2)}</span></div>
          <div class="cart-summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
          <div style="margin:1.25rem 0;">
            <div style="display:flex;gap:0.5rem;">
              <input type="text" placeholder="Promo code"
                style="flex:1;font-family:var(--font-body);font-size:var(--text-sm);padding:0.6rem 0.85rem;border:1.5px solid var(--linen);border-radius:var(--r-md);background:var(--cream);color:var(--brown);outline:none;" />
              <button class="btn-eg btn-brown btn-sm">Apply</button>
            </div>
          </div>
          <button class="btn-eg btn-orange w-100" style="font-size:0.85rem;padding:1rem;">Proceed to Checkout →</button>
          <div style="margin-top:1.25rem;padding-top:1.25rem;border-top:1px solid var(--linen);">
            <div style="font-size:var(--text-xs);color:var(--muted);display:flex;flex-direction:column;gap:0.4rem;">
              <span>🔒 Secure checkout</span>
              <span>🌾 100% Certified Gluten-Free</span>
              <span>📦 Ships in 2–3 business days</span>
              <span>↩️ Easy returns within 30 days</span>
            </div>
          </div>
        </div>`;
    }
  }

  function init() {
    updateBadges();
    if (document.getElementById('cart-items-container')) {
      renderCartPage();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { addItem, removeItem, setQty, clearCart, getCart, updateBadges, renderCartPage };

})();