
const products = [
  {
    id: 1,
    title: "Shohei Ohtani Graded Rookie Card",
    category: "Baseball Cards",
    price: 249,
    marketLow: 235,
    marketHigh: 290,
    trend: 8.4,
    confidence: 88,
    score: 91,
    badge: "FEATURED",
    auth: "PSA",
    cert: "Certification number available on listing",
    bg: "linear-gradient(145deg,#b91e23,#111 65%)"
  },
  {
    id: 2,
    title: "Dennis Rodman Signed Chicago Jersey",
    category: "Signed Jerseys",
    price: 329,
    marketLow: 300,
    marketHigh: 375,
    trend: 4.1,
    confidence: 84,
    score: 88,
    badge: "SIGNED",
    auth: "Beckett",
    cert: "Beckett hologram included",
    bg: "linear-gradient(145deg,#d20d22,#050505 62%)"
  },
  {
    id: 3,
    title: "Shaquille O'Neal Autographed Card",
    category: "Basketball Cards",
    price: 179,
    marketLow: 165,
    marketHigh: 215,
    trend: 5.8,
    confidence: 80,
    score: 86,
    badge: "BGS",
    auth: "Beckett",
    cert: "Encapsulated and authenticated",
    bg: "linear-gradient(145deg,#552a8c,#e3b22f)"
  },
  {
    id: 4,
    title: "Fernando Tatis Jr. Signed Jersey",
    category: "Signed Jerseys",
    price: 289,
    marketLow: 275,
    marketHigh: 340,
    trend: 3.2,
    confidence: 83,
    score: 85,
    badge: "AUTHENTICATED",
    auth: "Beckett",
    cert: "Serial-numbered hologram",
    bg: "linear-gradient(145deg,#5f4323,#f2d648)"
  },
  {
    id: 5,
    title: "Elly De La Cruz Signed Baseball Bat",
    category: "Memorabilia",
    price: 399,
    marketLow: 375,
    marketHigh: 465,
    trend: 10.1,
    confidence: 79,
    score: 89,
    badge: "HOT ITEM",
    auth: "JSA",
    cert: "JSA authentication included",
    bg: "linear-gradient(145deg,#d02c2c,#111)"
  },
  {
    id: 6,
    title: "Michael Jordan Graded Card",
    category: "Basketball Cards",
    price: 219,
    marketLow: 205,
    marketHigh: 255,
    trend: 2.9,
    confidence: 90,
    score: 87,
    badge: "GRADED",
    auth: "PSA",
    cert: "PSA graded card",
    bg: "linear-gradient(145deg,#d62d2d,#f2f2f2)"
  },
  {
    id: 7,
    title: "Hulk Hogan & Ric Flair Signed Belt",
    category: "Memorabilia",
    price: 749,
    marketLow: 700,
    marketHigh: 850,
    trend: 6.3,
    confidence: 76,
    score: 84,
    badge: "RARE",
    auth: "Schwartz",
    cert: "Schwartz Sports authentication",
    bg: "linear-gradient(145deg,#f0c238,#111)"
  },
  {
    id: 8,
    title: "Vintage Amazing Spider-Man Comic",
    category: "Comics",
    price: 95,
    marketLow: 85,
    marketHigh: 120,
    trend: 1.8,
    confidence: 72,
    score: 81,
    badge: "VINTAGE",
    auth: "Raw",
    cert: "Condition shown in listing photos",
    bg: "linear-gradient(145deg,#e32626,#1d4b8f)"
  }
];

let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("mtc_cart") || "[]");

const productGrid = document.getElementById("productGrid");
const categoryPills = document.getElementById("categoryPills");
const sortSelect = document.getElementById("sortSelect");

function money(value){ return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value); }

function categories(){
  return ["All", ...new Set(products.map(p => p.category))];
}

function renderCategories(){
  categoryPills.innerHTML = categories().map(cat =>
    `<button class="${cat === activeCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`
  ).join("");
  categoryPills.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function sortedProducts(){
  let list = activeCategory === "All" ? [...products] : products.filter(p => p.category === activeCategory);
  switch(sortSelect.value){
    case "price-low": list.sort((a,b)=>a.price-b.price); break;
    case "price-high": list.sort((a,b)=>b.price-a.price); break;
    case "value": list.sort((a,b)=>b.score-a.score); break;
  }
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  if(q) list = list.filter(p => `${p.title} ${p.category} ${p.auth}`.toLowerCase().includes(q));
  return list;
}

function renderProducts(){
  const list = sortedProducts();
  productGrid.innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      <div class="product-image" style="--product-bg:${p.bg}">
        <span class="product-badge">${p.badge}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category.toUpperCase()}</span>
        <h3 class="product-title">${p.title}</h3>
        <div class="price-row">
          <div class="price">${money(p.price)}</div>
          <div class="market-value">AI MARKET RANGE<strong>${money(p.marketLow)}–${money(p.marketHigh)}</strong></div>
        </div>
        <div class="value-meter" title="Value score ${p.score}/100"><span style="--value-score:${p.score}%"></span></div>
      </div>
      <div class="product-actions">
        <button onclick="openProduct(${p.id})">VIEW DETAILS</button>
        <button onclick="addToCart(${p.id})">ADD TO CART</button>
      </div>
    </article>
  `).join("") : `<p>No matching items found.</p>`;
}

function openProduct(id){
  const p = products.find(x=>x.id===id);
  const avg = Math.round((p.marketLow+p.marketHigh)/2);
  document.getElementById("modalContent").innerHTML = `
    <div class="modal-product">
      <div class="modal-visual" style="--product-bg:${p.bg}"></div>
      <div>
        <span class="product-category">${p.category.toUpperCase()}</span>
        <h3>${p.title}</h3>
        <div class="modal-price">${money(p.price)}</div>
        <p>This demo product page is ready for your real photos, full description, condition notes, shipping information and checkout link.</p>
        <div class="market-box">
          <h4>AI MARKET VALUE</h4>
          <div class="result-price">${money(p.marketLow)} – ${money(p.marketHigh)}</div>
          <div class="market-box-grid">
            <div><span>MARKET AVERAGE</span><strong>${money(avg)}</strong></div>
            <div><span>30-DAY TREND</span><strong class="positive">↑ ${p.trend}%</strong></div>
            <div><span>CONFIDENCE</span><strong>${p.confidence}%</strong></div>
          </div>
        </div>
        <div class="auth-box">
          <strong>Authentication: ${p.auth}</strong><br>${p.cert}
        </div>
        <button class="btn btn-primary analyzer-btn" onclick="addToCart(${p.id})">ADD TO CART</button>
      </div>
    </div>`;
  document.getElementById("productModal").classList.add("open");
  document.getElementById("productModal").setAttribute("aria-hidden","false");
}

function closeProduct(){
  document.getElementById("productModal").classList.remove("open");
  document.getElementById("productModal").setAttribute("aria-hidden","true");
}

function addToCart(id){
  const existing = cart.find(i=>i.id===id);
  if(existing) existing.qty += 1;
  else cart.push({id,qty:1});
  saveCart();
  renderCart();
  document.getElementById("cartDrawer").classList.add("open");
}

function removeFromCart(id){
  cart = cart.filter(i=>i.id!==id);
  saveCart(); renderCart();
}

function saveCart(){
  localStorage.setItem("mtc_cart", JSON.stringify(cart));
  document.getElementById("cartCount").textContent = cart.reduce((sum,i)=>sum+i.qty,0);
}

function renderCart(){
  const wrap = document.getElementById("cartItems");
  if(!cart.length){
    wrap.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
    document.getElementById("cartTotal").textContent = money(0);
    saveCart();
    return;
  }
  let total=0;
  wrap.innerHTML = cart.map(item=>{
    const p=products.find(x=>x.id===item.id);
    total += p.price*item.qty;
    return `<div class="cart-item">
      <div class="cart-thumb" style="--product-bg:${p.bg}"></div>
      <div><h4>${p.title}</h4><p>${item.qty} × ${money(p.price)}</p></div>
      <button class="remove-item" onclick="removeFromCart(${p.id})">×</button>
    </div>`;
  }).join("");
  document.getElementById("cartTotal").textContent = money(total);
  saveCart();
}

document.querySelectorAll("[data-close-modal]").forEach(el=>el.addEventListener("click",closeProduct));
document.querySelectorAll("[data-close-cart]").forEach(el=>el.addEventListener("click",()=>document.getElementById("cartDrawer").classList.remove("open")));
document.getElementById("cartButton").addEventListener("click",()=>document.getElementById("cartDrawer").classList.add("open"));
document.getElementById("checkoutButton").addEventListener("click",()=>alert("Connect Stripe, Shopify Checkout, or another payment provider here."));
sortSelect.addEventListener("change",renderProducts);

document.getElementById("searchButton").addEventListener("click",()=>document.getElementById("searchPanel").classList.add("open"));
document.getElementById("closeSearch").addEventListener("click",()=>document.getElementById("searchPanel").classList.remove("open"));
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.getElementById("viewAll").addEventListener("click",()=>{activeCategory="All";renderCategories();renderProducts();});

document.getElementById("analyzeButton").addEventListener("click",()=>{
  const title=document.getElementById("analyzerTitle").value.trim();
  const condition=document.getElementById("analyzerCondition").value;
  const auth=document.getElementById("analyzerAuth").value;
  const seed=[...title].reduce((a,c)=>a+c.charCodeAt(0),0)+condition.length+auth.length;
  const avg=120+(seed%360);
  const low=Math.round(avg*.87);
  const high=Math.round(avg*1.14);
  const trend=((seed%91)/10).toFixed(1);
  const confidence=70+(seed%23);
  document.getElementById("analysisResult").innerHTML=`
    <div class="result-label">ESTIMATED MARKET RANGE</div>
    <div class="result-price">${money(low)} – ${money(high)}</div>
    <div class="result-grid">
      <div><span>Market Average</span><strong>${money(avg)}</strong></div>
      <div><span>Trend</span><strong class="positive">↑ ${trend}%</strong></div>
      <div><span>Confidence</span><strong>${confidence}%</strong></div>
    </div>
    <p>Demo estimate only. Production version requires approved marketplace data and real comparison logic.</p>`;
});

renderCategories();
renderProducts();
renderCart();
