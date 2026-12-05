let Cname = document.getElementById("name");
let product = document.getElementById("product");
let feedback = document.getElementById("feedback");
let submitBtn = document.getElementById("send-btn");
let note = document.getElementById("note");


const dummyFeedbacks = [
    {
        name: "Sara",
        product: "Dress (women)",
        productId: 7,
        category: "women",
        feedback: "Beautiful dress! The fabric is lightweight and comfortable, perfect for sunny days.",
        date: "2026-11-20T10:00:00"
    },
    {
        name: "Mohammad",
        product: "Hoodie (men)",
        productId: 3,
        category: "men",
        feedback: "Really warm and comfortable. The quality is excellent for the price!",
        date: "2026-11-22T14:30:00"
    },
    {
        name: "Lina",
        product: "Jeans (women)",
        productId: 9,
        category: "women",
        feedback: "I love the high-waist design. They fit perfectly and look amazing!",
        date: "2026-11-25T11:15:00"
    },
    {
        name: "Ahmad",
        product: "Jacket (men)",
        productId: 2,
        category: "men",
        feedback: "Great jacket! The material feels strong and durable, and it looks stylish.",
        date: "2026-11-28T16:45:00"
    },
    {
        name: "Maya",
        product: "Cardigan (women)",
        productId: 8,
        category: "women",
        feedback: "So soft and elegant! It goes perfectly with almost everything in my wardrobe.",
        date: "2026-12-01T09:20:00"
    }
];

fetch("products.json")
    .then(response => response.json())
    .then(products => {

        let productSelect = document.getElementById("product");
        if (productSelect) {

            products.forEach(item => {
                let option = document.createElement("option");

                option.value = item.id
                option.textContent = item.name + " (" + item.category + ")"
                option.dataset.category = item.category

                productSelect.appendChild(option);
            });
        }
    });

function sendFeedback() {
    if (Cname.value === "" || product.value === "" || feedback.value === "") {
        note.textContent = "Please fill in all fields";
        return;
    }

    let selectedProduct = product.options[product.selectedIndex]

    let feedbackData = {
        name: Cname.value,
        product: selectedProduct.textContent,
        productId: product.value,
        category: selectedProduct.dataset.category,
        feedback: feedback.value,
        date: new Date().toISOString()
    };

    addFeedback(feedbackData);

    Cname.value = "";
    product.value = "";
    feedback.value = "";
    note.textContent = "Thank you for your feedback!";

    displayFeedbacks();
}

if (submitBtn) {
    submitBtn.addEventListener("click", sendFeedback);
}

function addFeedback(newFeedback) {
    let feedbackList = JSON.parse(localStorage.getItem("feedbackList") || "[]");

    feedbackList.push(newFeedback);
    while (feedbackList.length > 5) {
        feedbackList.shift();
    }
    localStorage.setItem("feedbackList", JSON.stringify(feedbackList));
}

function displayFeedbacks() {
    let feedbackContainer = document.querySelector(".feedback-container");
    if (!feedbackContainer) {
        return;
    }

    let feedbackList = JSON.parse(localStorage.getItem("feedbackList") || "[]");

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    let category = feedbackContainer.dataset.category;
    feedbackContainer.innerHTML = "";

    const allFeedbacks = [...dummyFeedbacks, ...feedbackList];
    let filteredFeedbacks

    if (id) {
        filteredFeedbacks = allFeedbacks.filter(item =>
            String(item.productId) === String(id)
        )
    } else {
        filteredFeedbacks = allFeedbacks.filter(item =>
            item.category === category
        )
        filteredFeedbacks = filteredFeedbacks.slice(-5);
    }

    if (filteredFeedbacks.length !== 0) {
        const heading = document.createElement("h2");
        heading.textContent = "Customer Feedbacks";
        feedbackContainer.appendChild(heading);
    }


    filteredFeedbacks.forEach(feedback => {
        const card = document.createElement("div");
        card.classList.add("feedback-card");

        card.innerHTML = `
            <span class="customer-name">Customer: ${feedback.name}</span>
            <h3 class="feedback-product">Product: ${feedback.product}</h3>
            <p class="customer-feedback">Feedback: ${feedback.feedback}</p>
            <p class="date">Date: ${new Date(feedback.date).toLocaleDateString()}</p>
        `;

        feedbackContainer.appendChild(card);
    })
}

displayFeedbacks();