const searchInput = document.querySelector(".search-input");
const searchButton = document.querySelector(".search-icon");
const categorySelect = document.querySelector(".seacrh-select");
const boxes = [...document.querySelectorAll(".box")];
const cartButton = document.querySelector(".nav-cart");
const cartPanel = document.getElementById("cart-panel");
const cartText = document.getElementById("cart-text");
const checkoutButton = document.getElementById("checkout-btn");
const messageBox = document.getElementById("app-message");
const panelItems = [...document.querySelectorAll(".panel-ops p")];
const panelAll = document.querySelector(".panel-All");
const signinLink = document.getElementById("signin-link");
const accountText = document.querySelector(".nav-signin .nav-acc");
const locationControl = document.getElementById("location-control");
const returnControl = document.querySelector(".nav-return");

let cart = JSON.parse(localStorage.getItem("amazonCloneCart") || "[]");

function showMessage(text) {
    messageBox.textContent = text;
    messageBox.hidden = false;

    clearTimeout(showMessage.timer);
    showMessage.timer = setTimeout(() => {
        messageBox.hidden = true;
    }, 2500);
}

function saveCart() {
    localStorage.setItem("amazonCloneCart", JSON.stringify(cart));
}

function updateCartDisplay() {
    let count = cartButton.querySelector(".cart-count");

    if (!count) {
        count = document.createElement("span");
        count.className = "cart-count";
        cartButton.appendChild(count);
    }

    count.textContent = cart.length;
    cartText.textContent = cart.length
        ? `You have ${cart.length} item${cart.length === 1 ? "" : "s"}: ${cart.join(", ")}.`
        : "Your cart is empty.";
}

function addToCart(productName) {
    cart.push(productName);
    saveCart();
    updateCartDisplay();
    showMessage(`${productName} added to cart.`);
}

function filterProducts(query) {
    const normalizedQuery = query.trim().toLowerCase();
    let visibleCount = 0;

    boxes.forEach((box) => {
        const text = `${box.dataset.title} ${box.dataset.keywords}`.toLowerCase();
        const isVisible = !normalizedQuery || text.includes(normalizedQuery);
        box.classList.toggle("hide-box", !isVisible);

        if (isVisible) {
            visibleCount += 1;
        }
    });

    showMessage(
        visibleCount
            ? `${visibleCount} section${visibleCount === 1 ? "" : "s"} found for "${query || "all"}".`
            : `No products found for "${query}". Try electronics, home, care, or decor.`
    );
}

function updateSignedInUser() {
    const email = localStorage.getItem("amazonCloneUser");

    if (!email) {
        return;
    }

    signinLink.textContent = "Signed in";
    accountText.textContent = email.split("@")[0] || "Account";
}

searchButton.addEventListener("click", () => {
    filterProducts(searchInput.value);
});

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        filterProducts(searchInput.value);
    }
});

categorySelect.addEventListener("change", () => {
    searchInput.value = categorySelect.value === "All" ? "" : categorySelect.value;
    filterProducts(searchInput.value);
});

boxes.forEach((box) => {
    box.addEventListener("click", () => {
        addToCart(box.dataset.title);
    });
});

cartButton.addEventListener("click", () => {
    cartPanel.classList.toggle("show-cart");
});

checkoutButton.addEventListener("click", () => {
    if (!cart.length) {
        showMessage("Your cart is empty. Add a product first.");
        return;
    }

    showMessage("Checkout demo complete. Thanks for shopping!");
    cart = [];
    saveCart();
    updateCartDisplay();
});

panelItems.forEach((item) => {
    item.addEventListener("click", () => {
        panelItems.forEach((menuItem) => menuItem.classList.remove("selected-menu"));
        item.classList.add("selected-menu");
        searchInput.value = item.textContent.trim();
        filterProducts(searchInput.value);
    });
});

panelAll.addEventListener("click", () => {
    panelItems.forEach((menuItem) => menuItem.classList.remove("selected-menu"));
    searchInput.value = "";
    categorySelect.value = "All";
    filterProducts("");
});

locationControl.addEventListener("click", () => {
    showMessage("Delivery location set to Delhi 110001.");
});

returnControl.addEventListener("click", () => {
    showMessage("Orders demo: no recent orders found.");
});

updateSignedInUser();
updateCartDisplay();
