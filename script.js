
// ============================================================
// LABESNI - Shared JavaScript for all website pages
// This file controls products, the cart, accounts, orders, stock and payments.
// ============================================================

// -------------------- Shared variables --------------------

let products = [];

if (localStorage.getItem("labesniBuildVersion") !== "2.0") {
  localStorage.removeItem("labesniCart");
  localStorage.removeItem("labesniStock");
  localStorage.setItem("labesniBuildVersion", "2.0");
}

let cart = readStorage("labesniCart", []);
let currentProduct = null;
let selectedColor = "";
let selectedSize = "";
let discountApplied = false;
let registerMode = false;

// -------------------- Local Storage --------------------

function readStorage(key, defaultValue) {
  try {
    let saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

function saveCart() {
  localStorage.setItem("labesniCart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  let count = 0;
  cart.forEach(function (item) {
    count += Number(item.quantity) || 0;
  });

  let cartCount = document.getElementById("cartCount");
  if (cartCount) cartCount.textContent = count;
}

function showMessage(message) {
  let siteMsg = document.getElementById("siteMsg");
  if (!siteMsg) return;

  siteMsg.textContent = message;
  siteMsg.classList.add("show");

  setTimeout(function () {
    siteMsg.classList.remove("show");
  }, 2500);
}

function getCurrentUser() {
  return readStorage("labesniCurrentUser", null);
}

function getOrders() {
  return readStorage("labesniOrders", []);
}

function saveOrders(orders) {
  localStorage.setItem("labesniOrders", JSON.stringify(orders));
}

// -------------------- Stock management --------------------

function getStock(product, color, size) {
  if (!product || !product.stock || !product.stock[color]) return 0;
  return Number(product.stock[color][size]) || 0;
}

function saveStock() {
  let stockData = products.map(function (product) {
    return {
      id: product.id,
      stock: product.stock
    };
  });

  localStorage.setItem("labesniStock", JSON.stringify(stockData));
}

function loadSavedStock() {
  let savedStock = readStorage("labesniStock", []);

  savedStock.forEach(function (savedProduct) {
    let product = products.find(function (item) {
      return item.id === savedProduct.id;
    });

    if (product && savedProduct.stock) {
      product.stock = savedProduct.stock;
    }
  });
}

// -------------------- Products --------------------

function makeProductCard(product) {
  let oldPrice = product.oldPrice
    ? `<span class="oldPrice">$${product.oldPrice.toFixed(2)}</span>`
    : "";

  let badge = product.badge
    ? `<span class="badgeText">${product.badge}</span>`
    : "";

  return `<article class="productCard">
    <div class="productImage" data-product-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" loading="lazy">${badge}
      <button class="quickView" data-action="details" data-product-id="${product.id}">VIEW DETAILS</button>
    </div>
    <div class="productInfo">
      <h3>${product.name}</h3>
      <p>${product.category}</p>
      <p class="price">$${product.price.toFixed(2)}${oldPrice}</p>
    </div>
  </article>`;
}

function renderProductList(list, containerId, countId) {
  let container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = list.map(makeProductCard).join("");

  if (countId && document.getElementById(countId)) {
    document.getElementById(countId).textContent = list.length + " pieces";
  }
}

function sortProducts(category, sortValue) {
  let list = products.filter(function (product) {
    return product.category === category;
  });

  if (sortValue === "low") {
    list.sort(function (a, b) {
      return a.price - b.price;
    });
  }

  if (sortValue === "high") {
    list.sort(function (a, b) {
      return b.price - a.price;
    });
  }

  return list;
}

function renderCatalogues() {
  let menSort = document.getElementById("menSort");
  let womenSort = document.getElementById("womenSort");

  if (menSort) {
    renderProductList(
      sortProducts("Men", menSort.value),
      "menList",
      "menCount"
    );
  }

  if (womenSort) {
    renderProductList(
      sortProducts("Women", womenSort.value),
      "womenList",
      "womenCount"
    );
  }

  let featuredMen = products
    .filter(function (product) {
      return product.category === "Men";
    })
    .slice(0, 2);

  let featuredWomen = products
    .filter(function (product) {
      return product.category === "Women";
    })
    .slice(0, 2);

  let featuredProducts = [...featuredMen, ...featuredWomen];

  renderProductList(featuredProducts, "featuredList");
  renderProductList(products, "allProductsList", "allProductsCount");
}

function showProductDetails(productId) {
  localStorage.setItem("labesniSelectedProduct", String(productId));
  window.location.href = "product.html?id=" + productId;
}

// -------------------- Product details --------------------

function renderProductDetails() {
  let productDetails = document.getElementById("productDetails");
  if (!productDetails || !currentProduct) return;

  let product = currentProduct;

  let colorsHTML = product.colors.map(function (color) {
    let selected = color.name === selectedColor ? "selected" : "";

    return `<button class="colorChoice ${selected}"
      style="background:${color.hex}"
      title="${color.name}"
      aria-label="${color.name}"
      data-color="${color.name}"></button>`;
  }).join("");

  let sizesHTML = product.sizes.map(function (size) {
    let available = getStock(product, selectedColor, size) > 0;
    let selected = size === selectedSize ? "selected" : "";

    return `<button class="sizeChoice ${selected}"
      data-size="${size}"
      ${available ? "" : "disabled"}>${size}</button>`;
  }).join("");

  let stock = getStock(product, selectedColor, selectedSize);

  let stockText = stock === 0
    ? "Currently out of stock in this size."
    : stock <= 3
      ? `Only ${stock} left in this option.`
      : `${stock} available in this option.`;

  let stockClass = stock === 0 ? "out" : stock <= 3 ? "low" : "";

  let oldPrice = product.oldPrice
    ? `<span class="oldPrice">$${product.oldPrice.toFixed(2)}</span>`
    : "";

  productDetails.innerHTML = `<div class="detailImage">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="detailInfo">
      <p class="eyebrow">${product.category.toUpperCase()} / LABESNI EDIT</p>
      <h1>${product.name}</h1>
      <p class="detailPrice">$${product.price.toFixed(2)} ${oldPrice}</p>
      <p class="detailDescription">${product.description}</p>

      <p class="optionLabel">COLOR — ${selectedColor.toUpperCase()}</p>
      <div class="colorChoices">${colorsHTML}</div>

      <p class="optionLabel">SIZE</p>
      <div class="sizeChoices">${sizesHTML}</div>

      <p class="stockMsg ${stockClass}" id="stockMsg">${stockText}</p>

      <div class="quantityRow">
        <input class="quantityInput" id="productQuantity"
          type="number" min="1" max="${stock}" value="1"
          ${stock === 0 ? "disabled" : ""}>

        <button class="darkBtn addCartBtn" id="addCartBtn"
          ${stock === 0 ? "disabled" : ""}>ADD TO BAG</button>
      </div>

      <p class="formMsg" id="productMsg"></p>
      <p class="optionLabel">PRODUCT DETAILS</p>
      <p class="detailDescription">
        Selected with everyday comfort and versatile styling in mind.
        Stock is shown for each color and size combination.
      </p>
    </div>`;

  document.querySelectorAll(".colorChoice").forEach(function (button) {
    button.addEventListener("click", function () {
      selectedColor = this.dataset.color;

      if (getStock(product, selectedColor, selectedSize) === 0) {
        let firstAvailable = product.sizes.find(function (size) {
          return getStock(product, selectedColor, size) > 0;
        });

        selectedSize = firstAvailable || product.sizes[0];
      }

      renderProductDetails();
    });
  });

  document.querySelectorAll(".sizeChoice:not(:disabled)").forEach(function (button) {
    button.addEventListener("click", function () {
      selectedSize = this.dataset.size;
      renderProductDetails();
    });
  });

  let addButton = document.getElementById("addCartBtn");

  if (addButton) {
    addButton.addEventListener("click", addToCart);
  }
}

function addToCart() {
  let quantity = Number(document.getElementById("productQuantity").value);
  let available = getStock(currentProduct, selectedColor, selectedSize);
  let productMsg = document.getElementById("productMsg");

  let existing = cart.find(function (item) {
    return item.productId === currentProduct.id &&
      item.color === selectedColor &&
      item.size === selectedSize;
  });

  let alreadyInCart = existing ? Number(existing.quantity) : 0;

  if (!Number.isInteger(quantity) || quantity < 1) {
    productMsg.textContent = "Please enter a valid quantity.";
    return;
  }

  if (quantity + alreadyInCart > available) {
    productMsg.textContent =
      `Only ${Math.max(0, available - alreadyInCart)} more can be added.`;
    return;
  }

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      productId: currentProduct.id,
      color: selectedColor,
      size: selectedSize,
      quantity: quantity
    });
  }

  saveCart();
  productMsg.textContent = "Added to your bag.";
  showMessage("Added to your bag.");
}

// -------------------- Cart and order summary --------------------

function calculateSubtotal() {
  let subtotal = 0;

  cart.forEach(function (item) {
    let product = products.find(function (record) {
      return record.id === Number(item.productId);
    });

    if (product) {
      subtotal += product.price * Number(item.quantity);
    }
  });

  return subtotal;
}

function renderSummary(containerId, isCheckout) {
  let box = document.getElementById(containerId);
  if (!box) return;

  let subtotal = calculateSubtotal();
  let discount = isCheckout && discountApplied ? subtotal * 0.10 : 0;
  let delivery = subtotal >= 60 ? 0 : 3;

  box.innerHTML = `<h2>Order summary</h2>
    <div class="summaryLine">
      <span>Subtotal</span>
      <strong>$${subtotal.toFixed(2)}</strong>
    </div>
    <div class="summaryLine">
      <span>Discount</span>
      <strong>−$${discount.toFixed(2)}</strong>
    </div>
    <div class="summaryLine">
      <span>Delivery</span>
      <strong>${delivery === 0 ? "FREE" : "$" + delivery.toFixed(2)}</strong>
    </div>
    <div class="summaryLine total">
      <span>Total</span>
      <strong>$${(subtotal - discount + delivery).toFixed(2)}</strong>
    </div>
    ${isCheckout ? "" : `<button class="darkBtn" id="goCheckout">CONTINUE TO CHECKOUT</button>`}
    <p class="formMsg">Use LABESNI10 for 10% off your items.</p>`;

  let checkoutButton = document.getElementById("goCheckout");

  if (checkoutButton) {
    checkoutButton.addEventListener("click", function () {
      window.location.href = "checkout.html";
    });
  }
}

function renderCart() {
  let cartItems = document.getElementById("cartItems");
  if (!cartItems) return;

  cart = cart.filter(function (item) {
    return products.some(function (product) {
      return product.id === Number(item.productId);
    }) && Number(item.quantity) > 0;
  });

  saveCart();

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="emptyState">
      <h2>Your bag is waiting.</h2>
      <p>You haven't added anything yet.</p>
      <a class="darkBtn" href="men.html">EXPLORE THE COLLECTION</a>
    </div>`;

    let cartSummary = document.getElementById("cartSummary");
    if (cartSummary) cartSummary.innerHTML = "";
    return;
  }

  cartItems.innerHTML = cart.map(function (item, index) {
    let product = products.find(function (record) {
      return record.id === Number(item.productId);
    });

    return `<article class="cartItem">
      <img src="${product.image}" alt="${product.name}">
      <div>
        <h3>${product.name}</h3>
        <p>${item.color} / Size ${item.size}</p>
        <p>$${product.price.toFixed(2)} each</p>
        <div class="cartControls">
          <button data-cart-action="minus" data-cart-index="${index}">−</button>
          <span>${item.quantity}</span>
          <button data-cart-action="plus" data-cart-index="${index}">+</button>
        </div>
      </div>
      <div>
        <strong>$${(product.price * item.quantity).toFixed(2)}</strong>
        <br>
        <button class="removeBtn" data-cart-action="remove"
          data-cart-index="${index}">REMOVE</button>
      </div>
    </article>`;
  }).join("");

  renderSummary("cartSummary", false);
}

function updateCartItem(index, action) {
  let item = cart[index];
  if (!item) return;

  let product = products.find(function (record) {
    return record.id === Number(item.productId);
  });

  if (action === "remove") {
    cart.splice(index, 1);
  }

  if (action === "minus") {
    item.quantity -= 1;
    if (item.quantity <= 0) cart.splice(index, 1);
  }

  if (action === "plus") {
    let inStock = getStock(product, item.color, item.size);

    if (item.quantity < inStock) {
      item.quantity += 1;
    } else {
      showMessage("You have reached the available stock.");
      return;
    }
  }

  saveCart();
  renderCart();
}

// -------------------- Account and orders --------------------

function updateLoginPage() {
  let user = getCurrentUser();
  let accountLink = document.getElementById("accountLink");

  if (accountLink && user) {
    accountLink.textContent = "My account";
    accountLink.href = "account.html";
  }

  if (accountLink && !user) {
    accountLink.textContent = "Login";
    accountLink.href = "login.html";
  }

  let title = document.getElementById("loginTitle");
  let intro = document.getElementById("loginIntro");

  if (title && user) {
    title.textContent = "You're signed in.";
    intro.textContent = "Your account is ready.";
  }
}

function renderAccount() {
  let container = document.getElementById("accountContent");
  if (!container) return;

  let user = getCurrentUser();

  if (!user) {
    container.innerHTML = `<div class="emptyState">
      <h2>Please log in first.</h2>
      <a class="darkBtn" href="login.html">GO TO LOGIN</a>
    </div>`;
    return;
  }

  let orders = getOrders().filter(function (order) {
    return order.email === user.email;
  });

  let orderHTML = orders.length ? orders.map(function (order) {
    let lines = order.items.map(function (item) {
      return `<p>${item.name} — ${item.color} / ${item.size} × ${item.quantity}</p>`;
    }).join("");

    return `<article class="orderCard">
      <h3>Order ${order.orderNumber}</h3>
      <p>${order.date} · Status: ${order.status}</p>
      <p>Payment method: ${order.paymentMethod || "Not specified"}</p>
      <p>Payment status: ${order.paymentStatus || "Not specified"}</p>
      ${lines}
      <strong>Total: $${Number(order.total).toFixed(2)}</strong>
    </article>`;
  }).join("") : `<div class="emptyState">
    <h2>No orders yet.</h2>
    <p>Your completed orders will appear here.</p>
  </div>`;

  container.innerHTML = `<div class="accountTop">
    <div>
      <p class="eyebrow">SIGNED IN AS</p>
      <h2>${user.name}</h2>
      <p>${user.email}</p>
    </div>
    <button class="lineBtn" id="logoutBtn">LOG OUT</button>
  </div>
  <h2>Order history</h2>
  ${orderHTML}`;

  document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("labesniCurrentUser");
    updateLoginPage();
    window.location.href = "index.html";
  });
}

// -------------------- Payment interface --------------------

// Add the payment choices to the checkout form automatically.
function setupPaymentUI(checkoutForm) {
  if (document.getElementById("paymentSection")) return;

  let paymentSection = document.createElement("div");
  paymentSection.id = "paymentSection";
  paymentSection.style.cssText =
    "margin:25px 0;padding:20px;border:1px solid #ddd;border-radius:8px;";

  paymentSection.innerHTML = `
    <h2>Payment method</h2>
    <p style="margin-bottom:15px;color:#777;">
      Choose how you would like to pay.
    </p>

    <label style="display:block;margin:12px 0;">
      <input type="radio" name="paymentMethod" value="card" checked>
      Credit / Debit Card
    </label>

    <label style="display:block;margin:12px 0;">
      <input type="radio" name="paymentMethod" value="wallet">
      Mobile Wallet
    </label>

    <label style="display:block;margin:12px 0;">
      <input type="radio" name="paymentMethod" value="cod">
      Cash on Delivery
    </label>

    <div id="cardPaymentFields" style="margin-top:20px;">
      <h3>Demo card details</h3>

      <label for="demoCardNumber">Card number</label>
      <input id="demoCardNumber" type="text"
        placeholder="1234 5678 9012 3456"
        maxlength="19"
        autocomplete="off"
        style="display:block;width:100%;padding:12px;margin:8px 0 15px;">

      <label for="demoCardExpiry">Expiry date (MM/YY)</label>
      <input id="demoCardExpiry" type="text"
        placeholder="MM/YY"
        maxlength="5"
        autocomplete="off"
        style="display:block;width:100%;padding:12px;margin:8px 0 15px;">

      <label for="demoCardCVV">CVV</label>
      <input id="demoCardCVV" type="password"
        placeholder="123"
        maxlength="4"
        autocomplete="off"
        style="display:block;width:100%;padding:12px;margin:8px 0 15px;">
    </div>

    <div id="walletPaymentFields" style="display:none;margin-top:20px;">
      <h3>Mobile wallet demo</h3>

      <label for="walletReference">Demo transaction reference</label>
      <input id="walletReference" type="text"
        placeholder="Enter any demo reference"
        autocomplete="off"
        style="display:block;width:100%;padding:12px;margin:8px 0 15px;">

      <p style="font-size:13px;color:#777;">
        This is a simulated wallet payment. No real transaction will occur.
      </p>
    </div>

    <div id="cashPaymentFields" style="display:none;margin-top:20px;">
      <p>You will pay the delivery person when your order arrives.</p>
    </div>

    <p style="font-size:12px;color:#999;margin-top:15px;">
      DEMO ONLY — Do not enter real card or banking information.
      No actual payment will be processed.
    </p>
  `;

  // Put the payment section before the checkout submit button.
  let submitButton = checkoutForm.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  if (submitButton) {
    checkoutForm.insertBefore(paymentSection, submitButton);
  } else {
    checkoutForm.appendChild(paymentSection);
  }

  // Show the fields belonging to the selected payment method.
  paymentSection.querySelectorAll("input[name='paymentMethod']").forEach(function (radio) {
    radio.addEventListener("change", function () {
      document.getElementById("cardPaymentFields").style.display =
        this.value === "card" ? "block" : "none";

      document.getElementById("walletPaymentFields").style.display =
        this.value === "wallet" ? "block" : "none";

      document.getElementById("cashPaymentFields").style.display =
        this.value === "cod" ? "block" : "none";
    });
  });
}

// Validate the demo card details.
// These values are only checked in the browser and are never saved.
function validateDemoCard() {
  let cardNumber = document.getElementById("demoCardNumber").value.replace(/\s/g, "");
  let expiry = document.getElementById("demoCardExpiry").value.trim();
  let cvv = document.getElementById("demoCardCVV").value.trim();

  if (!/^\d{16}$/.test(cardNumber)) {
    return "Please enter a valid 16-digit demo card number.";
  }

  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    return "Please enter the expiry date in MM/YY format.";
  }

  let parts = expiry.split("/");
  let month = Number(parts[0]);
  let year = 2000 + Number(parts[1]);

  if (month < 1 || month > 12) {
    return "Please enter a valid expiry month.";
  }

  let now = new Date();
  let expiryDate = new Date(year, month);

  if (expiryDate <= new Date(now.getFullYear(), now.getMonth())) {
    return "Your demo card has expired.";
  }

  if (!/^\d{3,4}$/.test(cvv)) {
    return "Please enter a valid 3 or 4 digit CVV.";
  }

  return "";
}

// -------------------- Connect page events --------------------

function setupPage() {
  let backToShop = document.getElementById("backToShop");

  if (backToShop) {
    backToShop.addEventListener("click", function () {
      window.location.href =
        currentProduct && currentProduct.category === "Women"
          ? "women.html"
          : "men.html";
    });
  }

  let menuBtn = document.getElementById("menuBtn");

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      document.getElementById("mainNav").classList.toggle("open");
    });
  }

  let menSort = document.getElementById("menSort");

  if (menSort) {
    menSort.addEventListener("change", function () {
      renderProductList(sortProducts("Men", this.value), "menList", "menCount");
    });
  }

  let womenSort = document.getElementById("womenSort");

  if (womenSort) {
    womenSort.addEventListener("change", function () {
      renderProductList(sortProducts("Women", this.value), "womenList", "womenCount");
    });
  }

  document.addEventListener("click", function (event) {
    let detailButton = event.target.closest("[data-action='details']");
    let productImage = event.target.closest(".productImage");

    if (detailButton || productImage) {
      showProductDetails(Number((detailButton || productImage).dataset.productId));
    }

    let cartButton = event.target.closest("[data-cart-action]");

    if (cartButton) {
      updateCartItem(
        Number(cartButton.dataset.cartIndex),
        cartButton.dataset.cartAction
      );
    }
  });

  // -------------------- Login and registration --------------------

  let cameFromCheckout =
    new URLSearchParams(window.location.search).get("redirect") === "checkout";

  function goAfterLogin() {
    window.location.href = cameFromCheckout
      ? "checkout.html"
      : "account.html";
  }

  if (
    cameFromCheckout &&
    document.getElementById("loginForm") &&
    !getCurrentUser()
  ) {
    document.getElementById("loginTitle").innerHTML = "Almost there<span>.</span>";
    document.getElementById("loginIntro").textContent =
      "Log in or create an account to proceed with your purchase.";
  }

  // Restore checkout information after the customer logs in.
  let savedCheckoutInfo = readStorage("labesniCheckoutInfo", null);

  if (savedCheckoutInfo && document.getElementById("checkoutForm")) {
    let nameInput = document.getElementById("customerName");
    let phoneInput = document.getElementById("customerPhone");
    let addressInput = document.getElementById("customerAddress");

    if (nameInput) nameInput.value = savedCheckoutInfo.name || "";
    if (phoneInput) phoneInput.value = savedCheckoutInfo.phone || "";
    if (addressInput) addressInput.value = savedCheckoutInfo.address || "";
  }

  let loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let email = document.getElementById("loginEmail").value.trim().toLowerCase();
      let password = document.getElementById("loginPassword").value;
      let users = readStorage("labesniUsers", []);

      let user = users.find(function (record) {
        return record.email === email && record.password === password;
      });

      if (!user) {
        document.getElementById("loginMsg").textContent =
          "Email or password is incorrect.";
        return;
      }

      localStorage.setItem(
        "labesniCurrentUser",
        JSON.stringify({ name: user.name, email: user.email })
      );

      goAfterLogin();
    });
  }

  let registerForm = document.getElementById("registerForm");

  if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let name = document.getElementById("registerName").value.trim();
      let email = document.getElementById("registerEmail").value.trim().toLowerCase();
      let password = document.getElementById("registerPassword").value;
      let users = readStorage("labesniUsers", []);

      if (users.some(function (user) {
        return user.email === email;
      })) {
        document.getElementById("registerMsg").textContent =
          "An account with this email already exists.";
        return;
      }

      users.push({ name: name, email: email, password: password });

      localStorage.setItem("labesniUsers", JSON.stringify(users));
      localStorage.setItem(
        "labesniCurrentUser",
        JSON.stringify({ name: name, email: email })
      );

      goAfterLogin();
    });
  }

  let showLogin = document.getElementById("showLogin");
  let showRegister = document.getElementById("showRegister");

  if (showLogin) {
    showLogin.addEventListener("click", function () {
      document.getElementById("loginForm").classList.remove("hidden");
      document.getElementById("registerForm").classList.add("hidden");
      showLogin.classList.add("selected");
      showRegister.classList.remove("selected");
    });
  }

  if (showRegister) {
    showRegister.addEventListener("click", function () {
      document.getElementById("registerForm").classList.remove("hidden");
      document.getElementById("loginForm").classList.add("hidden");
      showRegister.classList.add("selected");
      showLogin.classList.remove("selected");
    });
  }

  // -------------------- Checkout and payment --------------------

  let checkoutForm = document.getElementById("checkoutForm");

  if (checkoutForm) {
    // Create the payment options on the checkout page.
    setupPaymentUI(checkoutForm);

    checkoutForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let user = getCurrentUser();
      let checkoutMsg = document.getElementById("checkoutMsg");

      if (!cart.length) {
        checkoutMsg.textContent = "Your bag is empty.";
        return;
      }

      let name = document.getElementById("customerName").value.trim();
      let phone = document.getElementById("customerPhone").value.trim();
      let address = document.getElementById("customerAddress").value.trim();

      if (!/^\d{8}$/.test(phone)) {
        checkoutMsg.textContent =
          "Phone number must contain exactly 8 digits.";
        return;
      }

      if (!user) {
        localStorage.setItem(
          "labesniCheckoutInfo",
          JSON.stringify({
            name: name,
            phone: phone,
            address: address
          })
        );

        checkoutMsg.textContent =
          "Please log in or create an account to complete your purchase. Redirecting...";

        setTimeout(function () {
          window.location.href = "login.html?redirect=checkout";
        }, 1200);

        return;
      }

      // Check that all products still have enough stock.
      for (let i = 0; i < cart.length; i++) {
        let item = cart[i];

        let product = products.find(function (record) {
          return record.id === Number(item.productId);
        });

        if (!product || getStock(product, item.color, item.size) < Number(item.quantity)) {
          checkoutMsg.textContent =
            "Some items no longer have enough stock. Please review your bag.";
          return;
        }
      }

      // Find which payment method the customer selected.
      let selectedPayment = document.querySelector(
        "input[name='paymentMethod']:checked"
      );

      let paymentMethod = selectedPayment ? selectedPayment.value : "card";

      let paymentMethodName = "";
      let paymentStatus = "";

      if (paymentMethod === "card") {
        let cardError = validateDemoCard();

        if (cardError) {
          checkoutMsg.textContent = cardError;
          return;
        }

        paymentMethodName = "Credit / Debit Card";
        paymentStatus = "Paid (Demo)";
      }

      if (paymentMethod === "wallet") {
        let reference = document.getElementById("walletReference").value.trim();

        if (reference.length < 6) {
          checkoutMsg.textContent =
            "Please enter a demo wallet reference with at least 6 characters.";
          return;
        }

        paymentMethodName = "Mobile Wallet";
        paymentStatus = "Paid (Demo)";
      }

      if (paymentMethod === "cod") {
        paymentMethodName = "Cash on Delivery";
        paymentStatus = "Payment pending";
      }

      // Disable the button to prevent accidental duplicate orders.
      let submitButton = checkoutForm.querySelector(
        'button[type="submit"], input[type="submit"]'
      );

      if (submitButton) submitButton.disabled = true;

      // Create and save the order after the simulated payment.
      function completeOrder() {
        let subtotal = calculateSubtotal();
        let discount = discountApplied ? subtotal * 0.10 : 0;
        let delivery = subtotal >= 60 ? 0 : 3;

        let order = {
          orderNumber: "LB" + Date.now().toString().slice(-7),
          email: user.email,
          name: name,
          phone: phone,
          address: address,
          date: new Date().toLocaleDateString(),
          status: "Order received",
          paymentMethod: paymentMethodName,
          paymentStatus: paymentStatus,

          items: cart.map(function (item) {
            let product = products.find(function (record) {
              return record.id === Number(item.productId);
            });

            return {
              productId: product.id,
              name: product.name,
              color: item.color,
              size: item.size,
              quantity: Number(item.quantity),
              price: product.price
            };
          }),

          subtotal: subtotal,
          discount: discount,
          delivery: delivery,
          total: subtotal - discount + delivery
        };

        // Deduct the exact color and size quantities.
        cart.forEach(function (item) {
          let product = products.find(function (record) {
            return record.id === Number(item.productId);
          });

          product.stock[item.color][item.size] =
            getStock(product, item.color, item.size) - Number(item.quantity);
        });

        saveStock();

        // Save the order and empty the cart.
        let orders = getOrders();
        orders.push(order);
        saveOrders(orders);

        cart = [];
        saveCart();
        discountApplied = false;

        checkoutForm.reset();

        localStorage.removeItem("labesniCheckoutInfo");
        localStorage.removeItem("labesniSavedCode");

        window.location.href = "account.html?ordered=1";
      }

      // Cash on Delivery does not need a simulated online payment.
      if (paymentMethod === "cod") {
        checkoutMsg.textContent = "Placing your Cash on Delivery order...";
        completeOrder();
        return;
      }

      // Simulate processing for card and wallet payments.
      checkoutMsg.textContent = "Processing your demo payment. Please wait...";

      setTimeout(function () {
        checkoutMsg.textContent = "Demo payment successful! Completing your order...";
        completeOrder();
      }, 1500);
    });
  }

  // -------------------- Discount code --------------------

  let applyDiscount = document.getElementById("applyDiscount");

  if (applyDiscount) {
    applyDiscount.addEventListener("click", function () {
      let code = document.getElementById("discountCode").value.trim().toUpperCase();
      let msg = document.getElementById("discountMsg");

      if (code === "LABESNI10") {
        discountApplied = true;
        msg.textContent = "10% discount applied.";
      } else {
        discountApplied = false;
        msg.textContent = "That discount code is not valid.";
      }

      renderSummary("checkoutSummary", true);
    });
  }

  // -------------------- Promo banner: copy discount code --------------------

  let copyCodeBtn = document.getElementById("copyCodeBtn");

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", function () {
      let code = "LABESNI10";

      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(function () {});
      }

      localStorage.setItem("labesniSavedCode", code);
      copyCodeBtn.textContent = "CODE COPIED ✓";

      showMessage("LABESNI10 copied. It will be applied at checkout.");

      setTimeout(function () {
        copyCodeBtn.textContent = "COPY CODE";
      }, 2500);
    });
  }

  // Apply a code copied from the homepage.
  let savedCode = localStorage.getItem("labesniSavedCode");

  if (savedCode && document.getElementById("discountCode")) {
    document.getElementById("discountCode").value = savedCode;
    discountApplied = true;

    let discountMsg = document.getElementById("discountMsg");
    if (discountMsg) {
      discountMsg.textContent = "10% discount applied.";
    }
  }

  // -------------------- Contact form and feedback --------------------

  let feedbackForm = document.getElementById("feedbackForm");

  if (feedbackForm) {
    feedbackForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let feedbackList = readStorage("labesniFeedback", []);

      feedbackList.push({
        name: document.getElementById("feedbackName").value.trim(),
        email: document.getElementById("feedbackEmail").value.trim(),
        email: document.getElementById("feedbackEmail").value.trim(), subject: document.getElementById("feedbackSubject").value,
        message: document.getElementById("feedbackText").value.trim(),
        date: new Date().toLocaleDateString()
      });

      localStorage.setItem("labesniFeedback", JSON.stringify(feedbackList));

      feedbackForm.reset();
      document.getElementById("feedbackMsg").textContent =
        "Thank you. Your feedback has been saved.";
    });
  }

  updateCartCount();
  updateLoginPage();
}

// -------------------- Start website --------------------

async function startWebsite() {
  setupPage();

  try {
    let response = await fetch("data/products.json");

    if (!response.ok) {
      throw new Error("Product file could not be loaded.");
    }

    products = await response.json();

    loadSavedStock();
    renderCatalogues();

    if (document.getElementById("productDetails")) {
      let params = new URLSearchParams(window.location.search);

      let productId = Number(
        params.get("id") || localStorage.getItem("labesniSelectedProduct")
      );

      currentProduct = products.find(function (product) {
        return product.id === productId;
      });

      if (currentProduct) {
        selectedColor = currentProduct.colors[0].name;

        selectedSize = currentProduct.sizes.find(function (size) {
          return getStock(currentProduct, selectedColor, size) > 0;
        }) || currentProduct.sizes[0];

        renderProductDetails();
      } else {
        document.getElementById("productDetails").innerHTML =
          `<div class="emptyState">
            <h2>Product not found.</h2>
            <a class="darkBtn" href="men.html">BACK TO SHOP</a>
          </div>`;
      }
    }

    renderCart();

    if (document.getElementById("checkoutSummary")) {
      renderSummary("checkoutSummary", true);
    }

    renderAccount();

    if (window.location.search.includes("ordered=1")) {
      showMessage("Order placed successfully. Thank you!");
    }

  } catch (error) {
    console.error(error);

    let featured = document.getElementById("featuredList");

    if (featured) {
      featured.innerHTML =
        `<p>Could not load products. Please open the project using VS Code Live Server.</p>`;
    }
  }
}

startWebsite();
