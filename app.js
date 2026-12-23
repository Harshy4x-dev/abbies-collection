
const SUPABASE_URL = "https://ctymzgbaczetiuuknlqf.supabase.co";
const SUPABASE_KEY = "sb_publishable_4TEKanL9oq6vnm_b5rwCjw_3apgCaFB";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const fallbackProducts = [
  {id:1,name:"Lip Mask",category:"Skincare",price:1000,description:"A simple beauty-care essential."},
  {id:2,name:"Facial Mask",category:"Skincare",price:1000,description:"A feel-good addition to your skincare routine."},
  {id:3,name:"Semi Permanent Tattoo Stickers",category:"Accessories",price:3000,description:"Temporary style with a little extra personality."},
  {id:4,name:"Pimple Patch",category:"Skincare",price:1000,description:"A handy skincare essential."}
];

let products = fallbackProducts;
const cart = JSON.parse(localStorage.getItem("abbies-cart") || "{}");
const wishlist = new Set(JSON.parse(localStorage.getItem("abbies-wishlist") || "[]"));
let filter = "All";

const money = n => "₦" + Number(n).toLocaleString("en-NG");
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[char]));
const safeImageUrl = value => {
  try {
    const url = new URL(String(value || ""), window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
};
const grid = document.getElementById("productGrid");

async function loadProducts() {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/products?select=id,name,category,price,description,image_url&is_active=eq.true&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("Could not load products from Supabase");
    }

    const data = await response.json();

    if (Array.isArray(data)) {
      products = data;
    }

    renderProducts();
    renderCart();
  } catch (error) {
    console.error(error);
    renderProducts();
    renderCart();
  }
}

function renderProducts() {
  const q = document.getElementById("search").value.toLowerCase();

  const list = products.filter(p =>
    (filter === "All" || String(p.category || "").toLowerCase() === filter.toLowerCase()) &&
    (String(p.name || "") + " " + String(p.description || "")).toLowerCase().includes(q)
  );

  grid.innerHTML = list.map(p => {
    const id = escapeHtml(p.id);
    const name = escapeHtml(p.name || "Untitled product");
    const category = escapeHtml(p.category || "ABBIES FIND");
    const description = escapeHtml(p.description || "A lovely little find, chosen for your everyday.");
    const imageUrl = escapeHtml(safeImageUrl(p.image_url));
    const saved = wishlist.has(String(p.id));
    return `
      <article class="product-card">
        <button class="wishlist-button ${saved ? "saved" : ""}" data-action="wishlist" data-id="${id}" aria-label="Save ${name} to wishlist" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
        <div class="product-image" role="img" aria-label="${name}">
          ${imageUrl
            ? `<img src="${imageUrl}" alt="${name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;">`
            : `<span class="placeholder">PRODUCT PHOTO</span>`
          }
        </div>
        <div class="product-info">
          <small class="product-category-label">${category}</small>
          <h3>${name}</h3>
          <p class="product-description">${description}</p>
          <p>${money(p.price)}</p>
          <button class="add" data-action="details" data-id="${id}">VIEW DETAILS <span>↗</span></button>
        </div>
      </article>
    `;
  }).join("") || "<p>No products match your search.</p>";
}

grid.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "wishlist") toggleWishlist(id);
  if (button.dataset.action === "add") addToCart(id);
  if (button.dataset.action === "details") openProductDetails(id);
});

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("button[data-action='quantity']");
  if (!button) return;
  updateQty(button.dataset.id, Number(button.dataset.change));
});


let activeProductId = null;
function openProductDetails(id) {
  const product = products.find(item => String(item.id) === String(id));
  if (!product) return;
  activeProductId = String(id);
  const image = safeImageUrl(product.image_url);
  document.getElementById("detailImage").innerHTML = image
    ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name || "Product")}" loading="lazy">`
    : '<div class="detail-placeholder">ABBIES COLLECTION</div>';
  document.getElementById("detailCategory").textContent = product.category || "ABBIES FIND";
  document.getElementById("detailName").textContent = product.name || "Untitled product";
  document.getElementById("detailPrice").textContent = money(product.price);
  document.getElementById("detailDescription").textContent = product.description || "A lovely little find, chosen for your everyday.";
  const modal = document.getElementById("productModal");
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("product-modal-open");
  document.getElementById("closeProductModal").focus();
}
function closeProductDetails() {
  const modal = document.getElementById("productModal");
  if (!modal) return;
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("product-modal-open");
  activeProductId = null;
}
document.getElementById("closeProductModal").addEventListener("click", closeProductDetails);
document.getElementById("productModal").addEventListener("click", event => {
  if (event.target.id === "productModal") closeProductDetails();
});
document.getElementById("detailAddToBag").addEventListener("click", () => {
  if (!activeProductId) return;
  const id = activeProductId;
  closeProductDetails();
  addToCart(id);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeProductDetails();
});

function persistCart() {
  localStorage.setItem("abbies-cart", JSON.stringify(cart));
}
function updateWishlistCount() {
  const count = document.getElementById("wishlistCount");
  if (count) count.textContent = wishlist.size;
}
function toggleWishlist(id) {
  const key = String(id);
  wishlist.has(key) ? wishlist.delete(key) : wishlist.add(key);
  localStorage.setItem("abbies-wishlist", JSON.stringify([...wishlist]));
  updateWishlistCount();
  renderProducts();
}
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  persistCart();
  renderCart();
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("overlay").classList.add("show");
}

function updateQty(id, n) {
  cart[id] = (cart[id] || 0) + n;
  if (cart[id] <= 0) delete cart[id];
  persistCart();
  renderCart();
}

function renderCart() {
  const entries = products.filter(p => cart[p.id]);
  const count = entries.reduce((s, p) => s + cart[p.id], 0);
  const total = entries.reduce((s, p) => s + p.price * cart[p.id], 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("subtotal").textContent = money(total);

  document.getElementById("cartItems").innerHTML = entries.length
    ? entries.map(p => `
      <div class="cart-line">
        <div>
          <strong>${escapeHtml(p.name || "Untitled product")}</strong>
          <small>${money(p.price)} each</small>
        </div>
        <div class="qty">
          <button data-action="quantity" data-id="${escapeHtml(p.id)}" data-change="-1" aria-label="Remove one ${escapeHtml(p.name)}">−</button>
          <span>${cart[p.id]}</span>
          <button data-action="quantity" data-id="${escapeHtml(p.id)}" data-change="1" aria-label="Add one ${escapeHtml(p.name)}">+</button>
        </div>
      </div>
    `).join("")
    : "<p class='tiny'>Your cart is empty. Add something lovely.</p>";

  document.getElementById("checkoutBtn").disabled = !count;
  document.getElementById("checkoutBtn").style.opacity = count ? 1 : .5;
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
}

document.getElementById("openCart").onclick = () => {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("overlay").classList.add("show");
};

document.getElementById("closeCart").onclick = closeCart;
document.getElementById("overlay").onclick = closeCart;

const mobileMenuButton = document.querySelector(".mobile-menu-toggle");
if (mobileMenuButton) {
  mobileMenuButton.addEventListener("click", () => {
    const header = mobileMenuButton.closest(".header");
    const isOpen = header.classList.toggle("menu-open");
    mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
    mobileMenuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  document.querySelectorAll("#siteNavigation a").forEach(link => link.addEventListener("click", () => {
    mobileMenuButton.closest(".header").classList.remove("menu-open");
    mobileMenuButton.setAttribute("aria-expanded", "false");
    mobileMenuButton.setAttribute("aria-label", "Open navigation");
  }));
}

document.getElementById("search").addEventListener("input", renderProducts);

document.querySelectorAll("#filters button").forEach(b => {
  b.onclick = () => {
    document.querySelectorAll("#filters button").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    filter = b.dataset.filter;
    renderProducts();
  };
});

document.getElementById("checkoutBtn").onclick = () => {
  const lines = products.filter(p => cart[p.id]);

  document.getElementById("checkoutSummary").textContent =
    lines.map(p => `${p.name} × ${cart[p.id]} — ${money(p.price * cart[p.id])}`).join(" · ") +
    ` | Total: ${money(lines.reduce((s, p) => s + p.price * cart[p.id], 0))}`;

  document.getElementById("checkoutModal").classList.add("show");
  closeCart();
};

document.getElementById("closeCheckout").onclick = () => {
  document.getElementById("checkoutModal").classList.remove("show");
};

document.getElementById("checkoutForm").onsubmit = async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const lines = products.filter(p => cart[p.id]);
  const total = lines.reduce((s, p) => s + Number(p.price) * cart[p.id], 0);
  const orderId = "ABB" + Date.now().toString().slice(-7);
  const { data: sessionData } = await supabaseClient.auth.getSession();
  const customer = sessionData.session?.user;

  if (customer) {
    const { data: order, error: orderError } = await supabaseClient.from("customer_orders").insert({
      user_id: customer.id, order_number: orderId,
      customer_name: String(f.get("name") || "").trim(),
      phone: String(f.get("phone") || "").trim(),
      delivery_address: String(f.get("address") || "").trim(),
      payment_method: String(f.get("payment") || ""),
      order_note: String(f.get("note") || "").trim() || null,
      total_amount: total
    }).select("id").single();
    if (orderError) { alert("We could not save this order to your account yet. Please try again. " + orderError.message); return; }
    const orderItems = lines.map(p => ({order_id:order.id,product_id:Number.isFinite(Number(p.id))?Number(p.id):null,product_name:String(p.name||"Product"),unit_price:Number(p.price),quantity:cart[p.id],line_total:Number(p.price)*cart[p.id]}));
    const { error: itemsError } = await supabaseClient.from("customer_order_items").insert(orderItems);
    if (itemsError) { alert("Order record created, but its item list could not be saved. Contact the store with order " + orderId + ". " + itemsError.message); return; }
  }

  const msg = [
    "NEW ABBIES COLLECTION ORDER",
    `Order: ${orderId}`,
    ...lines.map(p => `${p.name} x ${cart[p.id]} = ${money(p.price * cart[p.id])}`),
    `TOTAL: ${money(total)}`,
    `Customer: ${f.get("name")}`,
    `Phone: ${f.get("phone")}`,
    `Delivery address: ${f.get("address")}`,
    `Payment: ${f.get("payment")}`,
    `Note: ${f.get("note") || "None"}`
  ].join("\n");

  window.open("https://wa.me/2349028492810?text=" + encodeURIComponent(msg), "_blank");
  document.getElementById("checkoutModal").classList.remove("show");
  alert(customer ? "Order saved to your account. Tap Send in WhatsApp to submit it to the store." : "Your order details are ready in WhatsApp. Tap Send there to submit. Sign in to keep an order history.");
  Object.keys(cart).forEach(k => delete cart[k]);
  persistCart(); renderCart(); e.target.reset();
};
document.getElementById("year").textContent = new Date().getFullYear();

renderProducts();
renderCart();
updateWishlistCount();
loadProducts();

// Boutique feature shortcut
 document.querySelectorAll("[data-select-filter]").forEach(button => {
   button.addEventListener("click", () => {
     filter = button.dataset.selectFilter;
     document.querySelectorAll("#filters button").forEach(item => item.classList.toggle("active", item.dataset.filter === filter));
     renderProducts();
     document.getElementById("products").scrollIntoView({behavior:"smooth"});
   });
 });


// Branded opening loader: always releases even if product loading is slow.
(function(){
  const loader=document.getElementById("storeLoader");
  if(!loader)return;
  const dismiss=function(){
    loader.classList.add("is-hidden");
    window.setTimeout(function(){loader.remove();},650);
  };
  window.addEventListener("load",dismiss,{once:true});
  window.setTimeout(dismiss,2400);
})();
