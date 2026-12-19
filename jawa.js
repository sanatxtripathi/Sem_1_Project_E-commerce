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
const addressText = locationControl.querySelector(".address");
const locationModal = document.getElementById("location-modal");
const locationForm = document.getElementById("location-form");
const locationInput = document.getElementById("location-input");
const locationCancel = document.getElementById("location-cancel");
const locationStatus = document.getElementById("location-status");
const locationChoice = document.getElementById("location-choice");
const locationChoiceLabel = document.getElementById("location-choice-label");
const returnControl = document.querySelector(".nav-return");
let pinLookupTimer;
let pinLookupController;
let resolvedLocation = "";
let resolvedPin = "";
let pinPostOffices = [];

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
    locationInput.value = localStorage.getItem("amazonCloneLocation") || "Delhi 110001";
    locationStatus.textContent = "";
    locationStatus.className = "location-status";
    locationChoice.hidden = true;
    locationChoiceLabel.hidden = true;
    locationChoice.innerHTML = "";
    resolvedLocation = "";
    resolvedPin = "";
    pinPostOffices = [];
    locationModal.hidden = false;
    locationInput.focus();
    locationInput.select();
});

async function fetchPinLocation(pin) {
    if (!/^\d{6}$/.test(pin)) {
        resolvedLocation = "";
        resolvedPin = "";
        locationStatus.textContent = "";
        return null;
    }

    locationStatus.textContent = "Finding location...";
    locationStatus.className = "location-status loading";

    if (pinLookupController) {
        pinLookupController.abort();
    }
    pinLookupController = new AbortController();

    try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
            signal: pinLookupController.signal
        });

        if (!response.ok) {
            throw new Error("Lookup request failed");
        }

        const data = await response.json();
        const postOffices = data[0]?.PostOffice;

        if (data[0]?.Status !== "Success" || !postOffices?.length) {
            locationStatus.textContent = "PIN code not found. Enter the address manually.";
            locationStatus.className = "location-status error";
            locationChoice.hidden = true;
            locationChoiceLabel.hidden = true;
            resolvedLocation = "";
            resolvedPin = "";
            pinPostOffices = [];
            return null;
        }

        pinPostOffices = [...postOffices].sort((first, second) => {
            if (first.DeliveryStatus === "Delivery" && second.DeliveryStatus !== "Delivery") {
                return -1;
            }
            if (first.DeliveryStatus !== "Delivery" && second.DeliveryStatus === "Delivery") {
                return 1;
            }
            return first.Name.localeCompare(second.Name);
        });

        locationChoice.innerHTML = "";
        pinPostOffices.forEach((postOffice, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = `${postOffice.Name} - ${postOffice.District}, ${postOffice.State} (${postOffice.Pincode})`;
            locationChoice.appendChild(option);
        });

        locationChoice.hidden = pinPostOffices.length < 2;
        locationChoiceLabel.hidden = pinPostOffices.length < 2;
        resolvedPin = pin;
        setResolvedLocation(pinPostOffices[0], pin);
        locationStatus.textContent = pinPostOffices.length > 1
            ? "Multiple areas found. Choose the most accurate match."
            : "Location found.";
        locationStatus.className = "location-status success";
        return resolvedLocation;
    } catch (error) {
        if (error.name === "AbortError") {
            return null;
        }

        locationStatus.textContent = "Could not fetch location. Check your connection or enter it manually.";
        locationStatus.className = "location-status error";
        resolvedLocation = "";
        return null;
    }
}

function setResolvedLocation(postOffice, pin) {
    const area = [postOffice.Name, postOffice.Block]
        .filter((value, index, values) => value && value.trim() && values.indexOf(value) === index)
        .join(", ");
    resolvedLocation = `${area}, ${postOffice.District}, ${postOffice.State} ${pin}`;
    locationInput.value = resolvedLocation;
}

locationChoice.addEventListener("change", () => {
    const postOffice = pinPostOffices[Number(locationChoice.value)];
    if (postOffice) {
        setResolvedLocation(postOffice, resolvedPin);
        locationStatus.textContent = `Selected: ${resolvedLocation}`;
        locationStatus.className = "location-status success";
    }
});

locationInput.addEventListener("input", () => {
    const value = locationInput.value.trim();
    clearTimeout(pinLookupTimer);

    if (/^\d{6}$/.test(value)) {
        pinLookupTimer = setTimeout(() => fetchPinLocation(value), 450);
    } else {
        resolvedLocation = "";
        resolvedPin = "";
        pinPostOffices = [];
        locationChoice.hidden = true;
        locationChoiceLabel.hidden = true;
        locationChoice.innerHTML = "";
        locationStatus.textContent = "";
        locationStatus.className = "location-status";
    }
});

locationCancel.addEventListener("click", () => {
    locationModal.hidden = true;
});

locationModal.addEventListener("click", (event) => {
    if (event.target === locationModal) {
        locationModal.hidden = true;
    }
});

locationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    let location = locationInput.value.trim();

    if (!location) {
        locationInput.focus();
        return;
    }

    if (/^\d{6}$/.test(location)) {
        if (resolvedPin === location && resolvedLocation) {
            location = resolvedLocation;
        } else {
            location = await fetchPinLocation(location);
            if (!location) {
                return;
            }
        }
    }

    localStorage.setItem("amazonCloneLocation", location);
    addressText.textContent = `Delivering to ${location}`;
    locationModal.hidden = true;
    showMessage(`Delivery location updated to ${location}.`);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !locationModal.hidden) {
        locationModal.hidden = true;
    }
});

const savedLocation = localStorage.getItem("amazonCloneLocation");
if (savedLocation) {
    addressText.textContent = `Delivering to ${savedLocation}`;
}

returnControl.addEventListener("click", () => {
    showMessage("Orders demo: no recent orders found.");
});

updateSignedInUser();
updateCartDisplay();
