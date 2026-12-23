const mobileMenuButton = document.querySelector(".mobile-menu-toggle");
if (mobileMenuButton) {
 mobileMenuButton.addEventListener("click", () => {
  const header=mobileMenuButton.closest(".header");
  const isOpen=header.classList.toggle("menu-open");
  mobileMenuButton.setAttribute("aria-expanded",String(isOpen));
  mobileMenuButton.setAttribute("aria-label",isOpen?"Close navigation":"Open navigation");
 });
 document.querySelectorAll("#siteNavigation a").forEach(link=>link.addEventListener("click",()=>{
  mobileMenuButton.closest(".header").classList.remove("menu-open");
  mobileMenuButton.setAttribute("aria-expanded","false");
  mobileMenuButton.setAttribute("aria-label","Open navigation");
 }));
}
const SUPABASE_URL = "https://ctymzgbaczetiuuknlqf.supabase.co";
const SUPABASE_KEY = "sb_publishable_4TEKanL9oq6vnm_b5rwCjw_3apgCaFB";
const fallbackProducts = [
 {id:1,name:"Lip Mask",category:"Skincare",price:1000,description:"A simple beauty-care essential."},
 {id:2,name:"Facial Mask",category:"Skincare",price:1000,description:"A feel-good addition to your skincare routine."},
 {id:3,name:"Semi Permanent Tattoo Stickers",category:"Accessories",price:3000,description:"Temporary style with a little extra personality."},
 {id:4,name:"Pimple Patch",category:"Skincare",price:1000,description:"A handy skincare essential."}
];
const money = n => "₦" + Number(n).toLocaleString("en-NG");
let products = fallbackProducts;
let saved = new Set(JSON.parse(localStorage.getItem("abbies-wishlist") || "[]").map(String));
const grid = document.getElementById("wishlistGrid");
const empty = document.getElementById("wishlistEmpty");
function saveWishlist(){localStorage.setItem("abbies-wishlist",JSON.stringify([...saved]));}
function renderWishlist(){
 const items=products.filter(p=>saved.has(String(p.id)));
 document.getElementById("savedCount").textContent=items.length;
 empty.hidden=items.length!==0;
 grid.innerHTML=items.map(p=>`
 <article class="product-card">
  <button class="wishlist-button saved" data-remove="${p.id}" aria-label="Remove ${p.name} from wishlist" aria-pressed="true">♥</button>
  <div class="product-image" role="img" aria-label="${p.name}">
   ${p.image_url?`<img src="${p.image_url}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;">`:`<span class="placeholder">PRODUCT PHOTO</span>`}
  </div>
  <div class="product-info"><small>${p.category||""}</small><h3>${p.name}</h3><p>${money(p.price)}</p>
   <div class="wishlist-actions"><button class="add" data-cart="${p.id}">ADD TO CART +</button><button class="remove-item" data-remove="${p.id}">REMOVE</button></div>
  </div>
 </article>`).join("");
}
grid.addEventListener("click",e=>{
 const remove=e.target.closest("[data-remove]");
 const add=e.target.closest("[data-cart]");
 if(remove){saved.delete(String(remove.dataset.remove));saveWishlist();renderWishlist();}
 if(add){const id=String(add.dataset.cart);const cart=JSON.parse(localStorage.getItem("abbies-cart")||"{}");cart[id]=(cart[id]||0)+1;localStorage.setItem("abbies-cart",JSON.stringify(cart));add.textContent="ADDED ✓";setTimeout(()=>add.textContent="ADD TO CART +",1300);}
});
document.getElementById("clearWishlist").addEventListener("click",()=>{
 if(!saved.size)return;
 if(confirm("Remove all saved items from your wishlist?")){saved.clear();saveWishlist();renderWishlist();}
});
async function loadProducts(){
 try{
  const res=await fetch(`${SUPABASE_URL}/rest/v1/products?select=id,name,category,price,description,image_url&is_active=eq.true&order=created_at.desc`,{headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${SUPABASE_KEY}`}});
  if(!res.ok)throw new Error("Product service unavailable");
  const data=await res.json();if(Array.isArray(data))products=data;
 }catch(err){console.warn("Showing available saved product details:",err);}
 renderWishlist();
}
document.getElementById("year").textContent=new Date().getFullYear();
renderWishlist();loadProducts();