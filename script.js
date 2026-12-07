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

// Discount code function
let applyBtn = document.getElementById("apply-btn");

applyBtn.addEventListener("click", function() {
        let code = document.getElementById("code").value;
        let total = document.getElementById("total");
        let message = document.getElementById("code-msg");

        // checks if the code is valid and calculates the discounted price
        if (code === "LABESNI10") {
            let currentTotal = Number(total.textContent);
            let discount = currentTotal * 0.10;
            let newTotal = currentTotal - discount;
            total.textContent = newTotal.toFixed(2);
            message.textContent = "10% discount applied successfully!";
            message.style.color = "green";

        // Checks if code is empty
        } else if (code === "") {
            message.textContent = "Please enter your discount code!";
            message.style.color= "red";

        // displays that the code is invalid
        } else {
            message.textContent = "Invalid discount code!";
            message.style.color = "red";
        }
});

// function for displaying place order messages.
function showMessage(message, color) {
    let cartMsg = document.getElementById("cart-msg");
    cartMsg.textContent = message;
    cartMsg.style.color = color;
}

// Place order function
let checkoutBtn = document.getElementById("checkout-btn");

checkoutBtn.addEventListener("click", function() {
    let name = document.getElementById("c-name").value.trim();
    let phone = document.getElementById("c-phone").value.trim();
    let address = document.getElementById("c-address").value.trim();

    // Checks the name field
    if (name === "") {
        showMessage("Please enter your full name!", "orange");
    }

    // Checks the phone field
    else if (phone === "") {
        showMessage("Please enter your phone number!", "orange");
    }

    // Checks the address field
    else if (address === "") {
        showMessage("Please enter your address!", "orange");
    }

    // Make sure that the phone number is exactly 8 digits long and contains only numbers
    else if (!/^[0-9]{8}$/.test(phone)) {
        showMessage("Phone number must contain exactly 8 digits!", "orange");
    }

    // All fields valid, displays the success message and clears the input fields
    else {
        showMessage("Your order has been placed successfully!", "green");
        document.getElementById("c-name").value = "";
        document.getElementById("c-phone").value = "";
        document.getElementById("c-address").value = "";
    }
});