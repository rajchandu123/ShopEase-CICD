
const products = [
    { id: 1, name: "Wireless Headphones", price: 1499, icon: "🎧" },
    { id: 2, name: "Smart Watch", price: 2499, icon: "⌚" },
    { id: 3, name: "Running Shoes", price: 1999, icon: "👟" },
    { id: 4, name: "Travel Backpack", price: 1299, icon: "🎒" },
    { id: 5, name: "Digital Camera", price: 8999, icon: "📷" },
    { id: 6, name: "Smartphone", price: 12999, icon: "📱" }
];

let cart = [];

const productList = document.getElementById("product-list");

function displayProducts() {
    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.icon}</div>
            <h3>${product.name}</h3>
            <p class="product-price">₹${product.price.toLocaleString("en-IN")}</p>
            <button class="add-button" onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        </div>
    `).join("");
}

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    cart.push(product);

    document.getElementById("cart-count").textContent = cart.length;

    alert(product.name + " added to cart!");
}

function showCart() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    const items = cart.map(item =>
        `${item.name} - ₹${item.price}`
    ).join("\n");

    alert(
        "YOUR SHOPPING CART\n\n" +
        items +
        "\n\nTotal: ₹" + total.toLocaleString("en-IN")
    );
}

displayProducts();
