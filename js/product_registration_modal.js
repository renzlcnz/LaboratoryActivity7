// ✅ Load existing inventory data (if available)
let inventory = JSON.parse(localStorage.getItem("inventoryData")) || [];

// ✅ Save inventory data back to localStorage
function saveInventory() {
    localStorage.setItem("inventoryData", JSON.stringify(inventory));
    renderInventoryTable();
}

// ✅ When a new product is saved (Registration/Add Modal)
document.getElementById("product-registration-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("product-name").value.trim();
    const price = parseFloat(document.getElementById("unit-price").value);
    const stock = parseInt(document.getElementById("initial-stock").value);
    const expiration = document.getElementById("expiration-date").value;
    const supplier = document.getElementById("supplier").value;

    if (!name || !price || !stock || !expiration || !supplier) {
        alert("⚠️ Please complete all fields.");
        return;
    }

    // --- NEW ENTRY MODE ---
    // Check for duplicate product name
    const isDuplicate = inventory.some(item => item.name.toLowerCase() === name.toLowerCase());
    
    if (isDuplicate) {
        alert(`⚠️ The product "${name}" already exists in the inventory.`);
        return;
    }

    inventory.push({ name, price, stock, expiration, supplier });

    saveInventory();
    hideRegistrationModal();
    this.reset();
});


// ✅ When an existing product is saved (Edit Modal)
document.getElementById("product-edit-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const index = parseInt(document.getElementById("edit-item-index").value);
    const name = document.getElementById("edit-product-name").value.trim();
    const price = parseFloat(document.getElementById("edit-unit-price").value);
    const stock = parseInt(document.getElementById("edit-initial-stock").value);
    const expiration = document.getElementById("edit-expiration-date").value;
    const supplier = document.getElementById("edit-supplier").value;

    if (!name || !price || !stock || !expiration || !supplier) {
        alert("⚠️ Please complete all fields.");
        return;
    }

    // Update the item in the inventory array
    if (index >= 0 && index < inventory.length) {
        inventory[index] = { name, price, stock, expiration, supplier };
    }

    saveInventory();
    hideEditModal();
});


// ✅ Render inventory table 
function renderInventoryTable() {
    const tbody = document.getElementById("inventory-table-body");
    tbody.innerHTML = "";
    
    // Get filter values from the DOM
    const searchTerm = document.getElementById("inventory-search")?.value.toLowerCase().trim() || "";
    const statusFilter = document.getElementById("status-filter")?.value || "all";
    
    let filteredInventory = inventory;
    
    // 1. Apply Search Filter
    if (searchTerm) {
        filteredInventory = filteredInventory.filter(item => 
            item.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // 2. Apply Status Filter
    if (statusFilter !== "all") {
        filteredInventory = filteredInventory.filter(item => {
            const status = item.stock == 0 ? "out-of-stock" :
                           item.stock <= 2 ? "low-stock" : "in-stock";
            return status === statusFilter;
        });
    }


    if (filteredInventory.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="6" style="text-align:center; color:#777;">No products found.</td></tr>
        `;
        return;
    }

    filteredInventory.forEach((item) => {
        const statusText = item.stock == 0 ? "Out of Stock" :
                       item.stock <= 2 ? "Low Stock" : "In Stock";

        const row = document.createElement("tr");
        // Use the actual index of the item in the full inventory list
        const actualIndex = inventory.indexOf(item); 
        
        row.innerHTML = `
            <td>${item.name}</td>
            <td>₱${item.price.toFixed(2)}</td>
            <td>${item.stock}</td>
            <td>${item.expiration}</td>
            <td>${statusText}</td>
            <td>
                <button onclick="editProduct(${actualIndex})"><i class="fas fa-edit"></i></button>
                <button onclick="deleteProduct(${actualIndex})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ✅ Edit product (MODIFIED to show the dedicated Edit Modal)
function editProduct(index) {
    const product = inventory[index];
    
    // Populate form fields in the dedicated Edit Modal
    document.getElementById("edit-product-name").value = product.name;
    document.getElementById("edit-unit-price").value = product.price;
    document.getElementById("edit-initial-stock").value = product.stock;
    document.getElementById("edit-expiration-date").value = product.expiration;
    document.getElementById("edit-supplier").value = product.supplier;

    // Set the index for saving/deleting
    document.getElementById("edit-item-index").value = index;

    showEditModal();
}

// ✅ Delete product from table row
function deleteProduct(index) {
    if (confirm(`Delete ${inventory[index].name}?`)) {
        inventory.splice(index, 1);
        saveInventory();
    }
}

// ✅ Delete product from Edit Modal screen (NEW function)
function deleteProductFromEditScreen() {
    const index = parseInt(document.getElementById("edit-item-index").value);
    if (confirm(`Are you sure you want to permanently delete ${inventory[index].name}?`)) {
        inventory.splice(index, 1);
        saveInventory();
        hideEditModal();
    }
}

// ✅ Apply search filter
function applySearchFilter() {
    renderInventoryTable();
}

// ✅ Apply filter (Status dropdown)
function applyFilter() {
    renderInventoryTable();
}

// ✅ On page load
window.addEventListener("DOMContentLoaded", () => {
    renderInventoryTable();
    // Add event listener for search input
    document.getElementById("inventory-search").addEventListener("input", applySearchFilter);
});

// ✅ Show the Add Product modal (Registration)
function showRegistrationModal() {
    const modal = document.getElementById("registration-modal");
    document.getElementById("product-registration-form").reset(); // Ensure reset for new entry
    document.getElementById("exp-date-error").style.display = "none";
    modal.style.display = "flex";
}

// ✅ Hide registration modal
function hideRegistrationModal() {
    document.getElementById("registration-modal").style.display = "none";
}

// ✅ Show the Edit Modal (NEW function)
function showEditModal() {
    document.getElementById("edit-modal").style.display = "flex";
}

// ✅ Hide the Edit Modal (NEW function)
function hideEditModal() {
    document.getElementById("edit-modal").style.display = "none";
}

// ✅ Close modal when clicking outside (MODIFIED to check which modal to close)
function closeModalOutside(event, modalType) {
    if (modalType === 'registration') {
        const modal = document.getElementById("registration-modal");
        if (event.target === modal) {
            hideRegistrationModal();
        }
    } else if (modalType === 'edit') {
        const modal = document.getElementById("edit-modal");
        if (event.target === modal) {
            hideEditModal();
        }
    }
}