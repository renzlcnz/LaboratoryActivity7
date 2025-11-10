let inventory = [];
let cart = [];

// ✅ Load inventory data from localStorage
function loadInventory() {
    const storedInventory = localStorage.getItem("inventoryData");
    if (storedInventory) {
        inventory = JSON.parse(storedInventory);
    } else {
        inventory = [];
    }
}

// ✅ Render inventory table on POS (modified to read search term from DOM)
function renderInventoryTable() {
    const tbody = document.querySelector(".product-table tbody");
    tbody.innerHTML = "";
    
    // Read search term from DOM
    const searchTerm = document.getElementById("medicine-search")?.value.toLowerCase().trim() || "";
    
    // Filter inventory based on search term
    const filteredInventory = inventory.filter(product => 
        product.name.toLowerCase().includes(searchTerm)
    );

    if (filteredInventory.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center; color:#777;">
                    No products found matching your search.
                </td>
            </tr>
        `;
        return;
    }

    filteredInventory.forEach((product) => {
        // Find the original index in the unfiltered inventory for the addToCart function
        // This is crucial for correct stock deduction after filtering.
        const originalIndex = inventory.findIndex(item => item.name === product.name);
        
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${product.name}</td>
            <td>₱${parseFloat(product.price).toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="add-btn" onclick="addToCart(${originalIndex})">
                    <i class="fas fa-cart-plus"></i> Add
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ✅ Apply POS search filter (new function)
function applyPosSearchFilter() {
    renderInventoryTable(); // Re-render table using current search input
}

// ✅ Add to Cart
function addToCart(index) {
    const product = inventory[index];

    if (product.stock <= 0) {
        alert(`⚠️ ${product.name} is out of stock.`);
        return;
    }

    if (product.stock <= 2) {
        alert(`⚠️ ${product.name} is low on stock! (${product.stock} left)`);
    }

    const existingItem = cart.find(item => item.name === product.name);
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            alert(`⚠️ Only ${product.stock} ${product.name} in stock.`);
        }
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartDisplay();
}

// ✅ Update Cart Display
function updateCartDisplay() {
    const ordersList = document.getElementById("orders-list");
    ordersList.innerHTML = "";

    if (cart.length === 0) {
        ordersList.innerHTML = `<p style="text-align:center; color:#777;">Order is empty</p>`;
        updateSummary();
        return;
    }

    cart.forEach((item, index) => {
        const div = document.createElement("div");
        div.classList.add("order-item");
        div.innerHTML = `
            <span>${item.name} (x${item.quantity})</span>
            <span>₱${(item.price * item.quantity).toFixed(2)}</span>
            <button class="remove-btn" onclick="removeItem(${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        ordersList.appendChild(div);
    });

    updateSummary();
}

// ✅ Remove Item
function removeItem(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

// ✅ Summary
function updateSummary() {
    let subtotal = 0;
    cart.forEach(item => subtotal += item.price * item.quantity);
    document.getElementById("subtotal").textContent = `₱${subtotal.toFixed(2)}`;
    document.getElementById("discount-display").textContent = "₱0.00";
    document.getElementById("final-total").textContent = `₱${subtotal.toFixed(2)}`;
}

// ✅ Checkout
function handleCheckoutSubmission() {
    if (cart.length === 0) {
        alert("No items in cart.");
        return;
    }

    let finalTotal = 0;
    cart.forEach(item => finalTotal += item.price * item.quantity);
    const finalTotalFormatted = `₱${finalTotal.toFixed(2)}`;

    // Deduct purchased stock
    cart.forEach(item => {
        const invItem = inventory.find(p => p.name === item.name);
        if (invItem) invItem.stock -= item.quantity;
    });

    // Save updated inventory
    localStorage.setItem("inventoryData", JSON.stringify(inventory));

    // Clear cart
    cart = [];
    updateCartDisplay();
    renderInventoryTable();

    // Pass the calculated total to the success popup
    showCheckoutSuccess(finalTotalFormatted);
}

// ✅ Initialize POS on load
window.addEventListener("DOMContentLoaded", () => {
    loadInventory();
    renderInventoryTable();
    // Add event listener for search input on load
    document.getElementById("medicine-search").addEventListener("input", applyPosSearchFilter);
});