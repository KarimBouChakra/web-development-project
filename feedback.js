let Cname = document.getElementById("name");
let product = document.getElementById("product");
let feedback = document.getElementById("feedback");
let submitBtn = document.getElementById("send-btn");
let note = document.getElementById("note");


const dummyFeedbacks = [
    {
        name: "Sara",
        product: "Classic Leather Jacket",
        category: "men",
        feedback: "Great quality, fits perfectly!",
        date: "2026-11-20T10:00:00"
    },
    {
        name: "Omar",
        product: "Slim Fit Jeans",
        category: "men",
        feedback: "Comfortable and the delivery was fast.",
        date: "2026-11-25T14:30:00"
    },
    {
        name: "Lina",
        product: "Cotton Shirt",
        category: "women",
        feedback: "Nice fabric, I'll order again.",
        date: "2026-12-01T09:15:00"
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
    let feedbackList = JSON.parse(localStorage.getItem("feedbackList") || "[]");

    if (!feedbackContainer) {
        return;
    }

    let category = feedbackContainer.dataset.category;
    const allFeedbacks = [...dummyFeedbacks, ...feedbackList];
    feedbackContainer.innerHTML = "";

    const filteredFeedbacks = allFeedbacks.filter(item =>
        item.category === category
    );

    const Feedbacks = filteredFeedbacks.slice(-5);

    Feedbacks.forEach(feedback => {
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