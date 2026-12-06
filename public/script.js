
/* =========================================
   ShopEase Premium E-commerce Application
========================================= */

// PRODUCT DATA
// Existing ShopEase products and prices are preserved.

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1499,
        icon: "🎧",
        category: "Electronics",
        description: "Enjoy your favourite music with comfortable wireless headphones."
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 2499,
        icon: "⌚",
        category: "Electronics",
        description: "A smart companion for your everyday activities and notifications."
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 1999,
        icon: "👟",
        category: "Fashion",
        description: "Comfortable running shoes designed for daily movement."
    },
    {
        id: 4,
        name: "Travel Backpack",
        price: 1299,
        icon: "🎒",
        category: "Accessories",
        description: "A practical backpack for travel, college and everyday use."
    },
    {
        id: 5,
        name: "Digital Camera",
        price: 8999,
        icon: "📷",
        category: "Electronics",
        description: "Capture your favourite moments with a digital camera."
    },
    {
        id: 6,
        name: "Smartphone",
        price: 12999,
        icon: "📱",
        category: "Electronics",
        description: "A modern smartphone for communication and entertainment."
    }
];

// APPLICATION STATE

let cart = JSON.parse(localStorage.getItem("shopease-cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("shopease-wishlist")) || [];

let selectedCategory = "All";
let searchText = "";

// DOM ELEMENTS

const productList = document.getElementById("product-list");
const searchInput = document.getElementById("product-search");
const categoryList = document.getElementById("category-list");

const cartCount = document.getElementById("cart-count");
const wishlistCount = document.getElementById("wishlist-count");

const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const wishlistItems = document.getElementById("wishlist-items");

const emptyProducts = document.getElementById("empty-products");
const toast = document.getElementById("toast");

// SAVE DATA

function saveData() {
    localStorage.setItem("shopease-cart", JSON.stringify(cart));
    localStorage.setItem("shopease-wishlist", JSON.stringify(wishlist));
}

// FORMAT PRICE

function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
}

// NOTIFICATION

let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// PRODUCT DISPLAY

function displayProducts() {

    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    productList.innerHTML = filteredProducts.map(product => {

        const isWishlisted = wishlist.includes(product.id);

        return `
            <div class="product-card">

                <button
                    class="wishlist-heart ${isWishlisted ? "active" : ""}"
                    onclick="toggleWishlist(${product.id})"
                    aria-label="Toggle wishlist for ${product.name}"
                    aria-pressed="${isWishlisted}"
                >
                    ${isWishlisted ? "♥" : "♡"}
                </button>

                <div class="product-image">
                    ${product.icon}
                </div>

                <p class="product-category">
                    ${product.category}
                </p>

                <h3>${product.name}</h3>

                <p class="product-price">
                    ${formatPrice(product.price)}
                </p>

                <div class="product-actions">

                    <button
                        class="add-button"
                        onclick="addToCart(${product.id})"
                    >
                        Add to Cart
                    </button>

                    <button
                        class="details-button"
                        onclick="showProductDetails(${product.id})"
                    >
                        Details
                    </button>

                </div>

            </div>
        `;

    }).join("");

    emptyProducts.hidden = filteredProducts.length !== 0;
}

// SEARCH

searchInput.addEventListener("input", function () {

    searchText = this.value.trim();

    displayProducts();

});

// CATEGORY FILTER

categoryList.addEventListener("click", function (event) {

    const button = event.target.closest(".category-button");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".category-button").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");

    displayProducts();

});

// ADD TO CART

function addToCart(productId) {

    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            quantity: 1
        });
    }

    saveData();
    updateCartCount();

    showToast(product.name + " added to cart!");
}

// CART COUNT

function updateCartCount() {

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}

// OPEN CART

function showCart() {

    renderCart();

    document.getElementById("cart-modal").hidden = false;
}

// RENDER CART

function renderCart() {

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-state">
                <span>🛒</span>
                <h3>Your cart is empty</h3>
                <p>Explore our products and add your favourites.</p>
            </div>
        `;

        cartTotal.textContent = formatPrice(0);

        return;
    }

    cartItems.innerHTML = cart.map(item => {

        const product = products.find(p => p.id === item.id);

        if (!product) return "";

        return `
            <div class="cart-item">

                <div class="cart-item-icon">
                    ${product.icon}
                </div>

                <div class="cart-item-info">

                    <strong>${product.name}</strong>

                    <small>${formatPrice(product.price)}</small>

                    <div class="quantity-controls">

                        <button onclick="changeQuantity(${product.id}, -1)">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${product.id}, 1)">
                            +
                        </button>

                    </div>

                </div>

                <button
                    class="remove-item"
                    onclick="removeFromCart(${product.id})"
                >
                    Remove
                </button>

            </div>
        `;

    }).join("");

    const total = cart.reduce((sum, item) => {

        const product = products.find(p => p.id === item.id);

        return sum + (product ? product.price * item.quantity : 0);

    }, 0);

    cartTotal.textContent = formatPrice(total);
}

// CHANGE QUANTITY

function changeQuantity(productId, change) {

    const item = cart.find(p => p.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== productId);
    }

    saveData();
    updateCartCount();
    renderCart();
}

// REMOVE PRODUCT FROM CART

function removeFromCart(productId) {

    cart = cart.filter(item => item.id !== productId);

    saveData();
    updateCartCount();
    renderCart();

    showToast("Product removed from cart.");
}

// CLEAR CART

document.getElementById("clear-cart").addEventListener("click", function () {

    cart = [];

    saveData();
    updateCartCount();
    renderCart();

    showToast("Cart cleared.");

});

// WISHLIST

function toggleWishlist(productId) {

    if (wishlist.includes(productId)) {

        wishlist = wishlist.filter(id => id !== productId);

        showToast("Removed from wishlist.");

    } else {

        wishlist.push(productId);

        showToast("Added to wishlist!");

    }

    saveData();

    updateWishlistCount();
    displayProducts();
    renderWishlist();
}

// WISHLIST COUNT

function updateWishlistCount() {

    wishlistCount.textContent = wishlist.length;

}

// RENDER WISHLIST

function renderWishlist() {

    if (wishlist.length === 0) {

        wishlistItems.innerHTML = `
            <div class="empty-state">
                <span>♡</span>
                <h3>Your wishlist is empty</h3>
                <p>Save products you love here.</p>
            </div>
        `;

        return;
    }

    wishlistItems.innerHTML = wishlist.map(id => {

        const product = products.find(p => p.id === id);

        if (!product) return "";

        return `
            <div class="wishlist-item">

                <div class="wishlist-item-icon">
                    ${product.icon}
                </div>

                <div class="wishlist-item-info">
                    <strong>${product.name}</strong>
                    <small>${formatPrice(product.price)}</small>
                </div>

                <button
                    class="remove-item"
                    onclick="toggleWishlist(${product.id})"
                >
                    Remove
                </button>

            </div>
        `;

    }).join("");

}

// PRODUCT DETAILS

function showProductDetails(productId) {

    const product = products.find(item => item.id === productId);

    if (!product) return;

    document.getElementById("product-details").innerHTML = `

        <div class="details-content">

            <div class="details-image">
                ${product.icon}
            </div>

            <p class="product-category">${product.category}</p>

            <h2>${product.name}</h2>

            <h3 class="product-price">
                ${formatPrice(product.price)}
            </h3>

            <p>${product.description}</p>

            <button
                class="add-button"
                onclick="addToCart(${product.id}); closeModal('details-modal')"
            >
                Add to Cart
            </button>

        </div>

    `;

    document.getElementById("details-modal").hidden = false;

}

// MODAL CONTROLS

function closeModal(modalId) {

    document.getElementById(modalId).hidden = true;

}

document.querySelectorAll("[data-close]").forEach(button => {

    button.addEventListener("click", function () {

        closeModal(this.dataset.close);

    });

});

// OPEN CART AND WISHLIST BUTTONS

document.getElementById("cart-toggle").addEventListener("click", showCart);

document.getElementById("wishlist-toggle").addEventListener("click", function () {

    renderWishlist();

    document.getElementById("wishlist-modal").hidden = false;

});

// CLOSE MODALS WHEN CLICKING OUTSIDE

document.querySelectorAll(".modal-overlay").forEach(modal => {

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {
            modal.hidden = true;
        }

    });

});

// ESCAPE KEY CLOSES MODALS

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        document.querySelectorAll(".modal-overlay").forEach(modal => {
            modal.hidden = true;
        });

    }

});

// RESET FILTER

document.getElementById("show-all-products").addEventListener("click", function () {

    selectedCategory = "All";
    searchText = "";

    searchInput.value = "";

    document.querySelectorAll(".category-button").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );

    });

    displayProducts();

});

// INITIALIZE APPLICATION

updateCartCount();
updateWishlistCount();

displayProducts();
renderCart();
renderWishlist();

console.log("ShopEase Premium Application Loaded Successfully!");
