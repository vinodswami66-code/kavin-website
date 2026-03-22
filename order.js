// ================================================
// KAVIN — order.js
// Cart logic for order.html
// ================================================

// Cart: array of { name, price, emoji, qty }
var cart = [];

// ---- On page load: check for ?item= in URL ----
window.addEventListener('DOMContentLoaded', function () {
  var params  = new URLSearchParams(window.location.search);
  var preItem = params.get('item');
  if (preItem) {
    var tile = document.querySelector('.menu-tile[data-name="' + preItem + '"]');
    if (tile) addItemFromTile(tile);
  }
});

// ================================================
// addToCart(btn)  — called by onclick on tile button
// ================================================
function addToCart(btn) {
  var tile = btn.closest('.menu-tile');
  addItemFromTile(tile);
}

function addItemFromTile(tile) {
  var name  = tile.getAttribute('data-name');
  var price = parseInt(tile.getAttribute('data-price'), 10);
  var emoji = tile.getAttribute('data-emoji') || '';

  // Add to cart array or increase qty
  var found = false;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      cart[i].qty++;
      found = true;
      break;
    }
  }
  if (!found) {
    cart.push({ name: name, price: price, emoji: emoji, qty: 1 });
  }

  // Update tile appearance
  tile.classList.add('in-cart');
  var btn = tile.querySelector('.tile-add-btn');
  btn.textContent = 'Added \u2713';
  btn.classList.add('btn-added');

  renderCart();
}

// ================================================
// changeQty(name, delta) — +1 or -1
// ================================================
function changeQty(name, delta) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      cart[i].qty += delta;
      if (cart[i].qty <= 0) {
        deleteItem(name);
        return;
      }
      break;
    }
  }
  renderCart();
}

// ================================================
// deleteItem(name) — remove from cart entirely
// ================================================
function deleteItem(name) {
  // Remove from array
  cart = cart.filter(function (item) { return item.name !== name; });

  // Reset the tile button back to "+ Add"
  var tile = document.querySelector('.menu-tile[data-name="' + name + '"]');
  if (tile) {
    tile.classList.remove('in-cart');
    var btn = tile.querySelector('.tile-add-btn');
    btn.textContent = '+ Add';
    btn.classList.remove('btn-added');
  }

  renderCart();
}

// ================================================
// renderCart() — rebuild the order summary panel
// ================================================
function renderCart() {
  var cartList   = document.getElementById('cart-list');
  var emptyCart  = document.getElementById('empty-cart');
  var cartTotals = document.getElementById('cart-totals');
  var placeBtn   = document.getElementById('place-order-btn');

  // Empty state
  if (cart.length === 0) {
    emptyCart.style.display  = 'block';
    cartList.innerHTML       = '';
    cartTotals.style.display = 'none';
    placeBtn.disabled        = true;
    return;
  }

  // Has items
  emptyCart.style.display  = 'none';
  cartTotals.style.display = 'block';
  placeBtn.disabled        = false;

  // Rebuild list rows
  cartList.innerHTML = '';
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var li   = document.createElement('li');
    li.className = 'cart-row';

    // Use a closure-safe name variable for onclick
    var safeName = item.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

    li.innerHTML =
      '<span class="cart-name">' + safeHtml(item.name) + '</span>' +
      '<div class="qty-box">' +
        '<button class="qty-btn" onclick="changeQty(\'' + safeName + '\', -1)">&#8722;</button>' +
        '<span class="qty-num">' + item.qty + '</span>' +
        '<button class="qty-btn" onclick="changeQty(\'' + safeName + '\', 1)">+</button>' +
      '</div>' +
      '<span class="cart-price">&#8377;' + (item.price * item.qty) + '</span>' +
      '<button class="del-btn" onclick="deleteItem(\'' + safeName + '\')" title="Remove">&#128465;</button>';

    cartList.appendChild(li);
  }

  // Update totals
  var subtotal = 0;
  for (var j = 0; j < cart.length; j++) {
    subtotal += cart[j].price * cart[j].qty;
  }
  document.getElementById('subtotal').textContent    = '\u20B9' + subtotal;
  document.getElementById('grand-total').textContent = '\u20B9' + subtotal;
}

// ================================================
// placeOrder() — validate, send WhatsApp, confirm
// ================================================
function placeOrder() {
  var name    = document.getElementById('cust-name').value.trim();
  var phone   = document.getElementById('cust-phone').value.trim().replace(/\s/g, '');
  var address = document.getElementById('cust-address').value.trim();
  var note    = document.getElementById('special-req').value.trim();

  // --- Validations ---
  if (cart.length === 0) {
    showToast('Please add at least one item first!');
    return;
  }
  if (!name) {
    showToast('Please enter your full name.');
    document.getElementById('cust-name').focus();
    return;
  }
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    showToast('Please enter a valid 10-digit mobile number.');
    document.getElementById('cust-phone').focus();
    return;
  }
  if (!address) {
    showToast('Please enter your delivery address.');
    document.getElementById('cust-address').focus();
    return;
  }

  // --- Build order details ---
  var itemLines    = '';   // for WhatsApp (plain text)
  var itemLinesHtml = ''; // for success overlay (HTML)
  var subtotal = 0;

  for (var i = 0; i < cart.length; i++) {
    var item      = cart[i];
    var lineTotal = item.price * item.qty;
    subtotal     += lineTotal;
    itemLines     += '\n' + (i + 1) + '. ' + item.name + ' x' + item.qty + ' = Rs.' + lineTotal;
    itemLinesHtml += item.emoji + ' ' + item.name + ' x' + item.qty + ' = \u20B9' + lineTotal + '<br>';
  }

  // --- Build WhatsApp message ---
  var waMessage =
    '*New Order from Kavin Website* \uD83C\uDF7D\uFE0F' +
    '\n\n*Customer Details*' +
    '\nName: ' + name +
    '\nPhone: +91 ' + phone +
    '\nAddress: ' + address +
    (note ? '\nNote: ' + note : '') +
    '\n\n*Order Items*' +
    itemLines +
    '\n\n*Total: Rs.' + subtotal + '*' +
    '\n_(Delivery FREE)_' +
    '\n\nPlease confirm the order!';

  // --- Open WhatsApp ---
  var waNumber = '919834516148'; // your number with country code, no +
  var waUrl    = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(waMessage);
  window.open(waUrl, '_blank');

  // --- Show success overlay ---
  document.getElementById('success-msg').textContent =
    'Thank you, ' + name + '! Your order has been sent to WhatsApp. We\u2019ll call you on +91 ' + phone + ' to confirm.';

  document.getElementById('success-details').innerHTML =
    '<b>Items Ordered:</b><br>' + itemLinesHtml +
    '<br><b>Deliver to:</b><br>' + safeHtml(address) +
    (note ? '<br><br><b>Note:</b> ' + safeHtml(note) : '') +
    '<br><br><b>Grand Total:</b> \u20B9' + subtotal + ' &nbsp;&#10003; Delivery FREE';

  document.getElementById('success-overlay').style.display = 'flex';
}

// ================================================
// showToast(msg) — brief notification at top
// ================================================
function showToast(msg) {
  var existing = document.getElementById('kavin-toast');
  if (existing) existing.remove();

  var toast = document.createElement('div');
  toast.id = 'kavin-toast';
  toast.textContent = msg;
  document.body.appendChild(toast);

  setTimeout(function () {
    if (toast.parentNode) toast.remove();
  }, 3000);
}

// ================================================
// safeHtml(str) — prevent XSS in innerHTML
// ================================================
function safeHtml(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}