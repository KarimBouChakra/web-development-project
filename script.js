async function loadProducts() {

    const response = await fetch("products.json");
    const products = await response.json();

    
    const menContainer = document.getElementById("men-list");

    if (menContainer) {
        const menProducts = products.filter(
            product => product.category === "men"
        );

        displayProducts(menProducts, menContainer);
    }

    
    const womenContainer = document.getElementById("women-list");

    if (womenContainer) {
        const womenProducts = products.filter(
            product => product.category === "women"
        );

        displayProducts(womenProducts, womenContainer);
    }

    
    const homeContainer = document.getElementById("home-list");

    if (homeContainer) {
        displayProducts(products.slice(0, 4), homeContainer);
    }
}


function displayProducts(products, container) {

    container.innerHTML = "";

    products.forEach(product => {

        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <img src="${product.image}"
                 alt="${product.name}"
                 class="product-photo">

            <div class="info">
                <h3>${product.name}</h3>

                <p>${product.description}</p>

                <p class="price">$${product.price}</p>

                <button class="btn"
                    onclick="window.location.href='product.html?id=${product.id}'">
                    View Product
                </button>
            </div>
        `;

        container.appendChild(card);
    });
}

loadProducts();

async function setupShop() {
  const searchInput = document.getElementById("search");
  const priceFilter = document.getElementById("price-filter");

  
  if (!searchInput || !priceFilter) return;

  
  let container = document.getElementById("men-list");
  let category = "men";
  if (!container) {
    container = document.getElementById("women-list");
    category = "women";
  }
  if (!container) return;

  
  const response = await fetch("products.json");
  const products = await response.json();
  const list = products.filter(product => product.category === category);

  
  function update() {
    const text = searchInput.value.toLowerCase().trim();
    const limit = priceFilter.value;

    const result = list.filter(product => {
      let priceOk = true;
      if (limit === "low") priceOk = product.price < 40;
      if (limit === "high") priceOk = product.price >= 40;

      const nameOk = product.name.toLowerCase().includes(text);
      return priceOk && nameOk;
    });

    
    displayProducts(result, container);

    
    if (result.length === 0) {
      container.innerHTML = "<p>No products match your search.</p>";
    }
  }

  searchInput.addEventListener("input", update);
  priceFilter.addEventListener("change", update);
}

setupShop();
async function showProduct() {

    const response = await fetch("products.json");
    const products = await response.json();

    // Get the ID from the URL
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    // Find the selected product
    const product = products.find(p => p.id == id);

    if (!product) {
        document.getElementById("product-name").textContent = "Product not found";
        return;
    }

    // Display product information
    document.getElementById("product-img").innerHTML =
        `<img src="${product.image}" alt="${product.name}">`;

    document.getElementById("product-name").textContent = product.name;

    document.getElementById("product-price").textContent = product.price;

    document.getElementById("product-desc").textContent = product.description;
}
if (document.getElementById("product-img")) {
    showProduct();
}

let applyBtn = document.getElementById("apply-btn");
 applyBtn.addEventListener("click", function() {
        let code = document.getElementById("code").value;
        let total = document.getElementById("total");
        let message = document.getElementById("code-msg");

        if (code === "LABESNI10") {
            let currentTotal = Number(total.textContent);
            let discount = currentTotal * 0.10;
            let newTotal = currentTotal - discount;
            total.textContent = newTotal.toFixed(2);
            message.textContent = "10% discount applied successfully!";
            message.style.color = "green";
        } else if (code==="") {
            message.textContent = "Please enter your discount code!";
            message.style.color= "red";
        } else{
            message.textContent = "Invalid discount code!";
            message.style.color = "red";
        }

    });