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

// Writes a line like "Posting as <strong>Maya</strong>" into an element.
// The name goes in <strong> so CSS can colour it like the product name.
// textContent is used (not innerHTML) so a name can never inject HTML.
function showUserLine(element, label, name, extra) {
  element.textContent = label + " ";

  let strong = document.createElement("strong");
  strong.textContent = name;
  element.appendChild(strong);

  if (extra) {
    element.appendChild(document.createTextNode(" " + extra));
  }

  element.hidden = false;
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
    document.getElementById(countId).textContent = list.length + (list.length === 1 ? " piece" : " pieces");}
}

function sortProducts(category, sortValue, searchText) {
  let search = (searchText || "").trim().toLowerCase();

  let list = products.filter(function (product) {
    if (product.category !== category) return false;
    if (!search) return true;

    // Match the search against the name, description and colour names
    let colours = (product.colors || []).map(function (c) { return c.name; }).join(" ");
    let text = (product.name + " " + product.description + " " + colours).toLowerCase();
    return text.includes(search);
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

// Re-draws the Men or Women page using the current sort and search
function refreshCategory(category) {
  let key = category.toLowerCase(); // "men" or "women"
  let sortBox = document.getElementById(key + "Sort");
  if (!sortBox) return;

  let searchBox = document.getElementById(key + "Search");
  let searchText = searchBox ? searchBox.value : "";
  let list = sortProducts(category, sortBox.value, searchText);

  renderProductList(list, key + "List", key + "Count");

  if (!list.length) {
    document.getElementById(key + "List").innerHTML =
      '<div class="noResults"><p>No pieces match your search.</p>' +
      '<button type="button" class="lineBtn" data-clear-search="' + key + '">CLEAR SEARCH</button></div>';
  }
}

function renderCatalogues() {
  refreshCategory("Men");
  refreshCategory("Women");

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
  let historyContainer = document.getElementById("orderHistory");

  if (!container) return;

  let user = getCurrentUser();

  if (!user) {
    container.innerHTML = `<div class="emptyState">
      <h2>Please log in first.</h2>
      <a class="darkBtn" href="login.html">GO TO LOGIN</a>
    </div>`;

    if (historyContainer) historyContainer.innerHTML = "";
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

  // Account information
  container.innerHTML = `<div class="accountTop">
    <div>
      <p class="eyebrow">SIGNED IN AS</p>
      <h2>${user.name}</h2>
      <p>${user.email}</p>
    </div>
    <button class="lineBtn" id="logoutBtn">LOG OUT</button>
  </div>`;

  // Order history
  if (historyContainer) {
    historyContainer.innerHTML = `
      <h2>Order history</h2>
      ${orderHTML}
    `;
  }

  document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("labesniCurrentUser");
    updateLoginPage();
    window.location.href = "index.html";
  });
}


// -------------------- Payment interface --------------------

// Keep only digits, at most 16, with a space after every 4.
function formatCardNumber(value) {
  let digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

// Keep only 4 digits and put "/" between the month and the year.
function formatExpiry(value) {
  let digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
}

// Reformat an input while typing, without making the cursor jump to the end.
function formatWhileTyping(input, format) {
  input.addEventListener("input", function () {
    let digitsBeforeCursor = input.value
      .slice(0, input.selectionStart)
      .replace(/\D/g, "").length;

    input.value = format(input.value);

    let position = 0;
    let count = 0;
    while (position < input.value.length && count < digitsBeforeCursor) {
      if (/\d/.test(input.value[position])) count++;
      position++;
    }
    input.setSelectionRange(position, position);
  });
}

// Connect the payment fields written in checkout.html.
function setupPayment() {
  formatWhileTyping(document.getElementById("demoCardNumber"), formatCardNumber);
  formatWhileTyping(document.getElementById("demoCardExpiry"), formatExpiry);
  formatWhileTyping(document.getElementById("demoCardCVV"), function (value) {
    return value.replace(/\D/g, "").slice(0, 4);
  });

  // Show the fields belonging to the selected payment method.
  document.querySelectorAll("input[name='paymentMethod']").forEach(function (radio) {
    radio.addEventListener("change", function () {
      document.getElementById("cardPaymentFields").hidden = this.value !== "card";
      document.getElementById("walletPaymentFields").hidden = this.value !== "wallet";
      document.getElementById("cashPaymentFields").hidden = this.value !== "cod";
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

  // -------------------- Men / Women: sort and search --------------------
  ["Men", "Women"].forEach(function (category) {
    let key = category.toLowerCase();
    let sortBox = document.getElementById(key + "Sort");
    let searchBox = document.getElementById(key + "Search");

    if (sortBox) sortBox.addEventListener("change", function () { refreshCategory(category); });
    if (searchBox) searchBox.addEventListener("input", function () { refreshCategory(category); });
  });

  // "Clear search" button shown when nothing matches
  document.addEventListener("click", function (event) {
    let clearBtn = event.target.closest("[data-clear-search]");
    if (!clearBtn) return;
    let key = clearBtn.dataset.clearSearch;
    document.getElementById(key + "Search").value = "";
    refreshCategory(key === "men" ? "Men" : "Women");
  });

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
    // Add card formatting and payment method switching.
    setupPayment();

    // Logged in: hide the name field and use the account name instead
    let checkoutUserNow = getCurrentUser();

    if (checkoutUserNow) {
      let checkoutUserLine = document.getElementById("checkoutUser");
      showUserLine(checkoutUserLine, "Ordering as", checkoutUserNow.name);

      document.getElementById("checkoutNameField").hidden = true;

      // Hidden fields must not be "required", or the browser blocks ordering
      document.getElementById("customerName").required = false;
    }

    checkoutForm.addEventListener("submit", function (event) {
      event.preventDefault();

      let user = getCurrentUser();
      let checkoutMsg = document.getElementById("checkoutMsg");

      if (!cart.length) {
        checkoutMsg.textContent = "Your bag is empty.";
        return;
      }

      // Name: from the account if logged in, otherwise from the form
      let name = user
        ? user.name
        : document.getElementById("customerName").value.trim();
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

// -------------------- Contact form --------------------

let contactForm = document.getElementById("feedbackForm");

if (contactForm && document.getElementById("feedbackName")) {
  let contactUserNow = getCurrentUser();

  // Logged in: hide the name and email fields and use the account instead
  if (contactUserNow) {
    let contactUserLine = document.getElementById("contactUser");
    showUserLine(contactUserLine, "Sending as", contactUserNow.name,
      "(" + contactUserNow.email + ")");

    document.getElementById("contactGuestFields").hidden = true;

    // Hidden fields must not be "required", or the browser blocks sending
    document.getElementById("feedbackName").required = false;
    document.getElementById("feedbackEmail").required = false;
  }

  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Name and email: from the account if logged in, otherwise from the form
    let contactUser = getCurrentUser();
    let name = contactUser
      ? contactUser.name
      : document.getElementById("feedbackName").value.trim();
    let email = contactUser
      ? contactUser.email
      : document.getElementById("feedbackEmail").value.trim();
    let subject = document.getElementById("feedbackSubject").value;
    let message = document.getElementById("feedbackText").value.trim();
    let feedbackMsg = document.getElementById("feedbackMsg");

    // "required" accepts spaces only, so check the trimmed values too
    if (!name || !email || !subject || !message) {
      feedbackMsg.textContent = "Please fill in all fields.";
      return;
    }

    let feedbackList = readStorage("labesniFeedback", []);

    feedbackList.push({
      name: name,
      email: email,
      subject: subject,
      message: message,
      date: new Date().toLocaleDateString()
    });

    localStorage.setItem("labesniFeedback", JSON.stringify(feedbackList));

    contactForm.reset();
    document.getElementById("feedbackMsg").textContent =
      "Thank you. Your feedback has been saved.";
  });
}

// Product reviews form
setupProductFeedback();
}

// -------------------- Start website --------------------

async function startWebsite() {
  setupPage();

  // Header link: "Login" when logged out, "My account" when logged in
  updateLoginPage();

  // Header bag counter: show how many items are in the bag on every page
  updateCartCount();

  try {
    let response = await fetch("data/products.json");

    if (!response.ok) {
      throw new Error("Product file could not be loaded.");
    }

    products = await response.json();

    loadSavedStock();
    renderCatalogues();
    displayProductFeedbacks();
    displayCategoryFeedbacks();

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
        displayProductReviews(currentProduct);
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


// ============================================================
// LABESNI - Product Feedback System
// ============================================================


const dummyFeedbacks = [
    {
        name: "Karim",
        product: "Essential Cotton Tee",
        productId: 101,
        category: "Men",
        feedback: "Excellent quality! The cotton is soft and comfortable, perfect for everyday wear.",
        date: "2026-11-20T10:00:00"
    },
    {
        name: "Mohammad",
        product: "Relaxed Fit Hoodie",
        productId: 102,
        category: "Men",
        feedback: "Really warm and comfortable. The quality is excellent for the price!",
        date: "2026-11-22T14:30:00"
    },
    {
        name: "Omar",
        product: "Everyday Straight Jeans",
        productId: 104,
        category: "Men",
        feedback: "I love the fit and the color. They look great and are very comfortable!",
        date: "2026-11-25T11:15:00"
    },
    {
        name: "Ahmad",
        product: "Classic Overshirt",
        productId: 103,
        category: "Men",
        feedback: "Great overshirt! The material feels durable, and the design is very stylish.",
        date: "2026-11-28T16:45:00"
    },
    {
        name: "Maya",
        product: "Soft Knit Cardigan",
        productId: 201,
        category: "Women",
        feedback: "So soft and elegant! It goes perfectly with almost everything in my wardrobe.",
        date: "2026-12-01T09:20:00"
    },
    {
        name: "Rita",
        product: "Minimal Linen Shirt",
        productId: 202,
        category: "Women",
        feedback: "Beautiful shirt! Lightweight, comfortable, and perfect for everyday outfits.",
        date: "2026-12-03T13:10:00"
    },
    {
        name: "Nour",
        product: "Wide Leg Trousers",
        productId: 203,
        category: "Women",
        feedback: "Amazing fit! The fabric feels great, and the trousers look very elegant.",
        date: "2026-12-05T15:40:00"
    },
    {
        name: "Jana",
        product: "Everyday Shoulder Bag",
        productId: 204,
        category: "Women",
        feedback: "Simple, beautiful, and practical. Exactly what I was looking for!",
        date: "2026-12-07T12:25:00"
    }
];

// -------------------- Last Purchased Item --------------------

// Returns the last item the customer bought, or null if they have no orders.
// Orders are saved oldest first, so the customer's last order is the newest.
// The order number is added to the item so we know which purchase it was.
function getLastPurchasedItem(user) {
    let userOrders = getOrders().filter(function (order) {
        return order.email === user.email;
    });

    if (userOrders.length === 0) return null;

    let lastOrder = userOrders[userOrders.length - 1];
    let lastItem = lastOrder.items[lastOrder.items.length - 1];

    return {
        orderNumber: lastOrder.orderNumber,
        productId: Number(lastItem.productId),
        name: lastItem.name
    };
}

// One purchase = one review.
// True if this customer already reviewed this item from this order.
function hasReviewedItem(user, item) {
    let savedFeedbacks = readStorage("feedbackList", []);

    return savedFeedbacks.some(function (review) {
        return review.email === user.email &&
            review.orderNumber === item.orderNumber &&
            Number(review.productId) === item.productId;
    });
}

// -------------------- Setup Feedback Form --------------------

function setupProductFeedback() {
    let feedbackForm = document.getElementById("productFeedbackForm");

    if (!feedbackForm) return;

    showFeedbackState();

    feedbackForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendProductFeedback();
    });
}

// Shows the part of the feedback box that fits this customer:
//  - logged out           -> the whole feedback section is hidden
//  - no purchase yet      -> "You can share feedback after your first purchase"
//  - last item reviewed   -> big thank-you (buy again to review again)
//  - last item not reviewed yet -> the form for that item
function showFeedbackState(justSent) {
    let user = getCurrentUser();
    let feedbackSection = document.getElementById("feedbackSection");
    let feedbackForm = document.getElementById("productFeedbackForm");
    let userLine = document.getElementById("feedbackUser");
    let productLine = document.getElementById("feedbackProductLine");
    let noOrderPrompt = document.getElementById("feedbackNoOrder");
    let thanksBox = document.getElementById("feedbackThanks");
    let thanksText = document.getElementById("feedbackThanksText");

    if (!user) {
        feedbackSection.hidden = true;
        return;
    }

    feedbackSection.hidden = false;

    // Hide everything first, then show only what fits this customer
    feedbackForm.hidden = true;
    userLine.hidden = true;
    noOrderPrompt.hidden = true;
    thanksBox.hidden = true;

    let lastItem = getLastPurchasedItem(user);

    if (!lastItem) {
        noOrderPrompt.hidden = false;
        return;
    }

    if (hasReviewedItem(user, lastItem)) {
        // Already reviewed: the product is "used up" until the next purchase
        thanksText.textContent = justSent
            ? "Your review of " + lastItem.name + " now appears under Recent reviews. Buy something new to share more feedback."
            : "You already reviewed " + lastItem.name + ". Buy something new to share more feedback.";
        thanksBox.hidden = false;
        return;
    }

    // Not reviewed yet: show the form for the last item bought
    showUserLine(userLine, "Posting as", user.name);
    productLine.textContent = lastItem.name;
    userLine.hidden = false;
    feedbackForm.hidden = false;
}

// -------------------- Send Feedback --------------------

function sendProductFeedback() {
    let feedbackText = document.getElementById("feedback");
    let note = document.getElementById("note");

    // The name comes from the signed-in account, not from the form
    let user = getCurrentUser();

    if (!user) {
        note.textContent = "Please log in to leave feedback.";
        return;
    }

    // The product is the last item the customer bought
    let lastItem = getLastPurchasedItem(user);

    if (!lastItem) {
        note.textContent = "You can share feedback after your first purchase.";
        return;
    }

    if (hasReviewedItem(user, lastItem)) {
        showFeedbackState();
        return;
    }

    if (!feedbackText.value.trim()) {
        note.textContent = "Please write your feedback.";
        return;
    }

    // Find the product to get its category (Men / Women)
    let product = products.find(function (item) {
        return item.id === lastItem.productId;
    });

    let category = product ? product.category : "";

    let feedbackData = {
        name: user.name,
        email: user.email,
        orderNumber: lastItem.orderNumber,
        product: lastItem.name,
        productId: lastItem.productId,
        category: category,
        feedback: feedbackText.value.trim(),
        date: new Date().toISOString()
    };

    saveProductFeedback(feedbackData);

    // Reset the form and swap it for the big thank-you message
    feedbackText.value = "";
    note.textContent = "";

    showFeedbackState(true);
    displayProductFeedbacks();
}

// -------------------- Save Feedback --------------------

function saveProductFeedback(newFeedback) {
    let savedFeedbacks = readStorage("feedbackList", []);

    savedFeedbacks.push(newFeedback);

    localStorage.setItem("feedbackList", JSON.stringify(savedFeedbacks));
}

// -------------------- Display Reviews --------------------

// Sample reviews + reviews saved in this browser, newest first
function getAllFeedbacks() {
    let savedFeedbacks = readStorage("feedbackList", []);

    let allFeedbacks = [
        ...dummyFeedbacks,
        ...savedFeedbacks
    ];

    allFeedbacks.sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    return allFeedbacks;
}

// Only the newest reviews are shown in each section
const MAX_VISIBLE_REVIEWS = 3;

// Builds the review cards inside a container
// (the list is already sorted newest first, so slice keeps the 3 newest)
function renderFeedbackCards(container, feedbacks, emptyText) {
    container.innerHTML = "";

    feedbacks = feedbacks.slice(0, MAX_VISIBLE_REVIEWS);

    if (feedbacks.length === 0) {
        let empty = document.createElement("p");
        empty.classList.add("feedbackEmpty");
        empty.textContent = emptyText;
        container.appendChild(empty);
        return;
    }

    feedbacks.forEach(function (item) {
        // Class names match .feedbackCard / .feedbackProduct in style.css
        let card = document.createElement("article");
        card.classList.add("feedbackCard");

        // Product name from products.json (by id), so it is always clean,
        // even for older reviews that were saved with "(Men)" / "(Women)"
        let productRecord = products.find(function (record) {
            return record.id === Number(item.productId);
        });

        let productName = document.createElement("p");
        productName.classList.add("feedbackProduct");
        productName.textContent = productRecord ? productRecord.name : item.product;

        let name = document.createElement("h3");
        name.textContent = item.name;

        let message = document.createElement("p");
        message.textContent = item.feedback;

        let date = document.createElement("p");
        date.textContent = new Date(item.date).toLocaleDateString();

        card.append(productName, name, message, date);
        container.appendChild(card);
    });
}

// Account page: the most recent reviews of all products
function displayProductFeedbacks() {
    let container = document.getElementById("feedbackList");

    if (!container) return;

    renderFeedbackCards(container, getAllFeedbacks(), "No reviews yet.");
}

// Men / Women pages: only reviews of that category
// The category comes from data-category on the container ("Men" or "Women")
function displayCategoryFeedbacks() {
    let container = document.getElementById("categoryFeedbackList");

    if (!container) return;

    let category = container.dataset.category;

    let categoryFeedbacks = getAllFeedbacks().filter(function (item) {
        return item.category === category;
    });

    renderFeedbackCards(
        container,
        categoryFeedbacks,
        "No reviews yet for this collection."
    );
}

// Product page: only reviews of the product that is open
function displayProductReviews(product) {
    let section = document.getElementById("productReviews");
    let container = document.getElementById("productFeedbackList");

    if (!section || !container) return;

    let productFeedbacks = getAllFeedbacks().filter(function (item) {
        return Number(item.productId) === product.id;
    });

    document.getElementById("productReviewCount").textContent =
        "(" + productFeedbacks.length + ")";

    renderFeedbackCards(
        container,
        productFeedbacks,
        "No reviews yet for this product. Be the first to share your thoughts from My account."
    );

    section.hidden = false;
}
