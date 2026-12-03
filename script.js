
async function loadProducts() {

    const response = await fetch("products.json");
    const products = await response.json();

    // Display men's products
    const menContainer = document.getElementById("men-list");

    if (menContainer) {
        const menProducts = products.filter(
            product => product.category === "men"
        );

        displayProducts(menProducts, menContainer);
    }

    // Display women's products
    const womenContainer = document.getElementById("women-list");

    if (womenContainer) {
        const womenProducts = products.filter(
            product => product.category === "women"
        );

        displayProducts(womenProducts, womenContainer);
    }

    // Display new arrivals on homepage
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
