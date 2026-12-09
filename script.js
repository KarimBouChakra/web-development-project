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

// Get the cart from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

// Save the cart in localStorage
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// Update the cart number in the navigation
function updateCartCount() {
    const cartCount = document.getElementById("cart-count");

    if (cartCount) {
        const cart = getCart();

        const count = cart.reduce((total, item) => {
            return total + item.quantity;
        }, 0);

        cartCount.textContent = count;
    }
}

// Add a product to the cart
function addToCart(product, color, size) {
    const cart = getCart();

    // Check if the same product with the same options is already in the cart
    const existingItem = cart.find(item =>
        item.id === product.id &&
        item.color === color &&
        item.size === size
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            color: color,
            size: size,
            quantity: 1
        });
    }

    saveCart(cart);
    updateCartCount();

    alert("Product added to cart!");
}

// Display the cart on cart.html
function displayCart() {
    const cartList = document.getElementById("cart-list");

    if (!cartList) return;

    const cart = getCart();
    cartList.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartList.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement("div");
        cartItem.classList.add("cart-item");

        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" width="100">

            <div>
                <h3>${item.name}</h3>
                <p>Price: $${item.price.toFixed(2)}</p>
                <p>Color: ${item.color}</p>
                <p>Size: ${item.size}</p>
                <p>Quantity: ${item.quantity}</p>
                <p>Subtotal: $${itemTotal.toFixed(2)}</p>

                <button class="btn remove-btn" data-index="${index}" type="button">
                    Remove
                </button>
            </div>
        `;

        cartList.appendChild(cartItem);
    });

    document.getElementById("total").textContent = total.toFixed(2);

    // Add a click event to each Remove button
    const removeButtons = document.querySelectorAll(".remove-btn");

    removeButtons.forEach(button => {
        button.addEventListener("click", function() {
            const index = Number(this.dataset.index);

            cart.splice(index, 1);

            saveCart(cart);
            displayCart();
            updateCartCount();
        });
    });
}

// Run cart updates on every page
updateCartCount();
displayCart();

async function showProduct() {

    const response = await fetch("products.json");
    const products = await response.json();

    // Get the product ID from the URL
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

    // Get the Color and Size dropdowns
    const colorSelect = document.getElementById("color");
    const sizeSelect = document.getElementById("size");

    // Add the available colors
    product.colors.forEach(color => {
        const option = document.createElement("option");
        option.value = color;
        option.textContent = color;
        colorSelect.appendChild(option);
    });

    // Add the available sizes
    product.sizes.forEach(size => {
        const option = document.createElement("option");
        option.value = size;
        option.textContent = size;
        sizeSelect.appendChild(option);
    });

    // Add the product to the cart when the button is clicked
    const addButton = document.getElementById("add-btn");

    addButton.addEventListener("click", function() {

        const selectedColor = colorSelect.value;
        const selectedSize = sizeSelect.value;

        if (selectedColor === "" || selectedSize === "") {
            alert("Please select a color and a size!");
            return;
        }

        addToCart(product, selectedColor, selectedSize);
    });
}

if (document.getElementById("product-img")) {
    showProduct();
}



// Discount code function
const applyBtn = document.getElementById("apply-btn");

if (applyBtn) {
    applyBtn.addEventListener("click", function() {

        const code = document.getElementById("code").value.trim();
        const total = document.getElementById("total");
        const message = document.getElementById("code-msg");

        // Calculate the original cart total
        const cart = getCart();
        const currentTotal = cart.reduce((sum, item) => {
            return sum + item.price * item.quantity;
        }, 0);

        if (code === "LABESNI10") {
            const newTotal = currentTotal * 0.90;
            total.textContent = newTotal.toFixed(2);

            message.textContent = "10% discount applied successfully!";
            message.style.color = "green";

        } else if (code === "") {
            total.textContent = currentTotal.toFixed(2);
            message.textContent = "Please enter your discount code!";
            message.style.color = "red";

        } else {
            total.textContent = currentTotal.toFixed(2);
            message.textContent = "Invalid discount code!";
            message.style.color = "red";
        }
    });
}

// Function for displaying place order messages
function showMessage(message, color) {
    const cartMsg = document.getElementById("cart-msg");

    if (cartMsg) {
        cartMsg.textContent = message;
        cartMsg.style.color = color;
    }
}

// Place order function
const checkoutBtn = document.getElementById("checkout-btn");

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function() {

        const name = document.getElementById("c-name").value.trim();
        const phone = document.getElementById("c-phone").value.trim();
        const address = document.getElementById("c-address").value.trim();

        if (getCart().length === 0) {
            showMessage("Your cart is empty!", "orange");
        }

        else if (name === "") {
            showMessage("Please enter your full name!", "orange");
        }

        else if (phone === "") {
            showMessage("Please enter your phone number!", "orange");
        }

        else if (address === "") {
            showMessage("Please enter your address!", "orange");
        }

        else if (!/^[0-9]{8}$/.test(phone)) {
            showMessage("Phone number must contain exactly 8 digits!", "orange");
        }

        else {
            showMessage("Your order has been placed successfully!", "green");

            // Clear the cart after placing the order
            saveCart([]);
            displayCart();
            updateCartCount();

            document.getElementById("c-name").value = "";
            document.getElementById("c-phone").value = "";
            document.getElementById("c-address").value = "";
        }
    });
}
