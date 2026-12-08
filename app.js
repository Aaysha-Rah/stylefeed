
const cartStore = createCartStore(window.localStorage);
const savedList = createSavedList(window.localStorage);

// Safely display product information
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Display clothing feed
function renderFeed(feed, list) {
    feed.innerHTML = "";

    list.forEach(function (product) {
        const post = document.createElement("div");
        post.className = "post";

        post.innerHTML =
            '<a href="product.html?id=' + product.id + '">' +
            '<img src="' + escapeHTML(product.image) +
            '" alt="' + escapeHTML(product.name) + '">' +
            '<div class="post-info">' +
            '<h3>' + escapeHTML(product.name) + '</h3>' +
            '<p>$' + product.price.toFixed(2) + '</p>' +
            '</div></a>';

        feed.appendChild(post);
    });
}

// Search, filter, sort and remember preferences
function showFeed() {
    const feed = document.getElementById("feed");
    if (!feed) return;

    const search = document.getElementById("search");
    const category = document.getElementById("category");
    const sort = document.getElementById("sort");
    const message = document.getElementById("feed-message");

    getCategories(products).forEach(function (name) {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        category.appendChild(option);
    });

    let savedOptions = {};

    try {
        savedOptions = JSON.parse(
            localStorage.getItem("feedOptions") || "{}"
        ) || {};
    } catch (error) {
        console.error(error);
    }

    search.value = savedOptions.query || "";

    if (Array.from(category.options).some(
        option => option.value === savedOptions.category
    )) {
        category.value = savedOptions.category;
    }

    if (Array.from(sort.options).some(
        option => option.value === savedOptions.sort
    )) {
        sort.value = savedOptions.sort;
    }

    function update() {
        const options = {
            query: search.value,
            category: category.value,
            sort: sort.value
        };

        localStorage.setItem(
            "feedOptions",
            JSON.stringify(options)
        );

        const results = applyFeedOptions(products, options);

        renderFeed(feed, results);

        message.textContent = results.length === 0
            ? "No products match your search."
            : "";
    }

    search.addEventListener("input", update);
    category.addEventListener("change", update);
    sort.addEventListener("change", update);

    update();
}

// Display product details
function showProduct() {
    const container = document.getElementById("product");
    if (!container) return;

    const id = Number(
        new URLSearchParams(window.location.search).get("id")
    );

    const product = products.find(p => p.id === id);

    if (!product) {
        container.innerHTML = "<p>Product not found.</p>";
        return;
    }

    const sizeOptions = product.sizes.map(function (size) {
        return '<option value="' + escapeHTML(size) + '">' +
            escapeHTML(size) + '</option>';
    }).join("");

    const colorOptions = product.colors.map(function (color) {
        return '<option value="' + escapeHTML(color) + '">' +
            escapeHTML(color) + '</option>';
    }).join("");

    container.innerHTML =
        '<img src="' + escapeHTML(product.image) +
        '" alt="' + escapeHTML(product.name) + '">' +
        '<div class="product-info">' +
        '<h2>' + escapeHTML(product.name) + '</h2>' +
        '<p class="price">$' + product.price.toFixed(2) + '</p>' +
        '<p>' + escapeHTML(product.description) + '</p>' +
        '<p>Available stock: ' + product.stock + '</p>' +
        '<label for="size">Size</label>' +
        '<select id="size">' +
        '<option value="">Choose a size</option>' +
        sizeOptions + '</select>' +
        '<label for="color">Color</label>' +
        '<select id="color">' +
        '<option value="">Choose a color</option>' +
        colorOptions + '</select>' +
        '<p id="message" class="message" role="status"></p>' +
        '<button id="add-btn">Add to Cart</button>' +
        '<button id="save-btn" class="save-btn"></button>' +
        '</div>';
}

// Add products to shopping cart
function setupAddToCart() {
    const button = document.getElementById("add-btn");
    if (!button) return;

    const id = Number(
        new URLSearchParams(window.location.search).get("id")
    );

    const product = products.find(p => p.id === id);

    button.addEventListener("click", function () {
        const size = document.getElementById("size").value;
        const color = document.getElementById("color").value;
        const message = document.getElementById("message");

        const result = addToCart(
            cartStore.load(), product, size, color
        );

        if (result.ok) {
            cartStore.save(result.cart);
        }

        message.style.color = result.ok ? "#080" : "#c00";
        message.textContent = result.message;
    });
}

// Save products for later
function setupSaveButton() {
    const button = document.getElementById("save-btn");
    if (!button) return;

    const id = Number(
        new URLSearchParams(window.location.search).get("id")
    );

    function showState() {
        const saved = savedList.isSaved(id);

        button.textContent = saved
            ? "\u2665 Saved"
            : "\u2661 Save for later";

        button.classList.toggle("is-saved", saved);
    }

    button.addEventListener("click", function () {
        savedList.toggle(id);
        showState();
    });

    showState();
}

// Display saved items
function showSaved() {
    const container = document.getElementById("saved");
    if (!container) return;

    const items = savedList.getProducts(products);

    if (items.length === 0) {
        container.innerHTML =
            "<h2>Saved Items</h2>" +
            "<p>You have no saved items yet.</p>";
        return;
    }

    let html = "<h2>Saved Items</h2>";

    items.forEach(function (product) {
        html +=
            '<div class="cart-item">' +
            '<a href="product.html?id=' + product.id + '">' +
            '<img src="' + escapeHTML(product.image) +
            '" alt="' + escapeHTML(product.name) + '"></a>' +
            '<div class="cart-details">' +
            '<h3><a href="product.html?id=' + product.id + '">' +
            escapeHTML(product.name) + '</a></h3>' +
            '<p>$' + product.price.toFixed(2) + '</p>' +
            '<button class="remove-btn unsave-btn" data-id="' +
            product.id + '">Remove</button>' +
            '</div></div>';
    });

    container.innerHTML = html;

    container.querySelectorAll(".unsave-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            savedList.remove(Number(btn.dataset.id));
            showSaved();
        });
    });
}

// Display cart and quantity controls
function showCart() {
    const container = document.getElementById("cart");
    if (!container) return;

    const cart = cartStore.load();

    if (cart.length === 0) {
        container.innerHTML =
            "<h2>Your Cart</h2><p>Your cart is empty.</p>";
        return;
    }

    let html = "<h2>Your Cart</h2>";

    cart.forEach(function (item, index) {
        const lineTotal = item.price * item.quantity;

        html +=
            '<div class="cart-item">' +
            '<img src="' + escapeHTML(item.image) +
            '" alt="' + escapeHTML(item.name) + '">' +
            '<div class="cart-details">' +
            '<h3>' + escapeHTML(item.name) + '</h3>' +
            '<p>Size: ' + escapeHTML(item.size) +
            ' | Color: ' + escapeHTML(item.color) + '</p>' +
            '<p>$' + item.price.toFixed(2) +
            ' x ' + item.quantity +
            ' = $' + lineTotal.toFixed(2) + '</p>' +
            '<button class="decrease-btn" data-index="' +
            index + '" aria-label="Decrease quantity">−</button> ' +
            '<strong>' + item.quantity + '</strong> ' +
            '<button class="increase-btn" data-index="' +
            index + '" aria-label="Increase quantity">+</button> ' +
            '<button class="remove-btn" data-index="' +
            index + '">Remove</button>' +
            '</div></div>';
    });

    html += '<p id="cart-message" role="status"></p>';

    html += '<h3 class="cart-total">Total: $' +
        getCartTotal(cart).toFixed(2) + '</h3>';

    container.innerHTML = html;

    // Remove an item
    container.querySelectorAll(".remove-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            cartStore.save(
                removeFromCart(
                    cartStore.load(),
                    Number(btn.dataset.index)
                )
            );

            showCart();
        });
    });

    // Decrease quantity
    container.querySelectorAll(".decrease-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const currentCart = cartStore.load();
            const index = Number(btn.dataset.index);

            if (currentCart[index].quantity > 1) {
                currentCart[index].quantity--;
                cartStore.save(currentCart);
            } else {
                cartStore.save(
                    removeFromCart(currentCart, index)
                );
            }

            showCart();
        });
    });

    // Increase quantity using existing stock validation
    container.querySelectorAll(".increase-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const currentCart = cartStore.load();
            const index = Number(btn.dataset.index);
            const item = currentCart[index];

            const product = products.find(function (p) {
                return p.id === (item.productId ?? item.id);
            });

            const message = document.getElementById("cart-message");

            if (!product) {
                message.textContent = "Product is no longer available.";
                return;
            }

            const result = addToCart(
                currentCart,
                product,
                item.size,
                item.color
            );

            if (result.ok) {
                cartStore.save(result.cart);
                showCart();
            } else {
                message.style.color = "#c00";
                message.textContent = result.message;
            }
        });
    });
}

// Product management
function setupProductManagement() {
    const feed = document.getElementById("feed");
    if (!feed) return;

    const section = document.createElement("section");

    section.style.cssText =
        "max-width:800px;margin:30px auto;padding:20px;" +
        "border:1px solid #ccc;border-radius:12px;";

    section.innerHTML = `
        <details>
            <summary style="cursor:pointer;font-weight:bold;">
                Manage Products
            </summary>

            <h2>Add or Edit Products</h2>

            <form id="product-form"
                style="display:grid;gap:10px;">

                <label for="manage-name">Product name</label>
                <input id="manage-name" required>

                <label for="manage-category">Category</label>
                <input id="manage-category" required>

                <label for="manage-price">Price</label>
                <input id="manage-price" type="number"
                    min="0.01" step="0.01" required>

                <label for="manage-image">Image path or URL</label>
                <input id="manage-image" required>

                <label for="manage-description">Description</label>
                <textarea id="manage-description" required></textarea>

                <label for="manage-sizes">Sizes (comma separated)</label>
                <input id="manage-sizes" placeholder="S, M, L" required>

                <label for="manage-colors">Colors (comma separated)</label>
                <input id="manage-colors"
                    placeholder="Black, White" required>

                <label for="manage-stock">Stock</label>
                <input id="manage-stock" type="number"
                    min="0" step="1" required>

                <button type="submit" id="manage-submit">
                    Add Product
                </button>

                <button type="button" id="manage-cancel">
                    Cancel / Clear
                </button>

                <p id="manage-message" role="status"></p>
            </form>

            <h3>Existing Products</h3>
            <div id="manage-list"></div>
        </details>
    `;

    feed.insertAdjacentElement("afterend", section);

    const form = document.getElementById("product-form");
    const message = document.getElementById("manage-message");
    let editingId = null;

    function field(name) {
        return document.getElementById("manage-" + name);
    }

    function renderManagementList() {
        const list = document.getElementById("manage-list");

        list.innerHTML = products.map(function (product) {
            return `
                <div style="padding:12px;border-bottom:1px solid #ddd;">
                    <strong>${escapeHTML(product.name)}</strong>
                    — $${product.price.toFixed(2)}
                    | Stock: ${product.stock}

                    <button class="edit-product"
                        data-id="${product.id}">Edit</button>

                    <button class="delete-product"
                        data-id="${product.id}">Delete</button>
                </div>
            `;
        }).join("");

        list.querySelectorAll(".edit-product").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const product = products.find(
                    p => p.id === Number(btn.dataset.id)
                );

                editingId = product.id;

                field("name").value = product.name;
                field("category").value = product.category;
                field("price").value = product.price;
                field("image").value = product.image;
                field("description").value = product.description;
                field("sizes").value = product.sizes.join(", ");
                field("colors").value = product.colors.join(", ");
                field("stock").value = product.stock;

                field("submit").textContent = "Update Product";

                form.scrollIntoView({ behavior: "smooth" });
            });
        });

        list.querySelectorAll(".delete-product").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const id = Number(btn.dataset.id);

                if (!confirm("Delete this product?")) return;

                const index = products.findIndex(p => p.id === id);

                if (index !== -1) {
                    products.splice(index, 1);

                    savedList.remove(id);

                    cartStore.save(
                        cartStore.load().filter(function (item) {
                            return (item.productId ?? item.id) !== id;
                        })
                    );

                    saveProducts();
                    window.location.reload();
                }
            });
        });
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const product = {
            id: editingId === null
                ? Date.now()
                : editingId,

            name: field("name").value.trim(),
            category: field("category").value.trim(),
            price: Number(field("price").value),
            image: field("image").value.trim(),
            description: field("description").value.trim(),

            sizes: field("sizes").value.split(",")
                .map(s => s.trim()).filter(Boolean),

            colors: field("colors").value.split(",")
                .map(c => c.trim()).filter(Boolean),

            stock: Number(field("stock").value)
        };

        if (
            !product.name ||
            !product.category ||
            !product.image ||
            !product.description ||
            !Number.isFinite(product.price) ||
            product.price <= 0 ||
            !Number.isInteger(product.stock) ||
            product.stock < 0 ||
            product.sizes.length === 0 ||
            product.colors.length === 0
        ) {
            message.textContent = "Please enter valid product information.";
            return;
        }

        if (editingId === null) {
            products.push(product);
            alert("Product added successfully!");
        } else {
            const index = products.findIndex(p => p.id === editingId);

            if (index === -1) return;

            products[index] = product;

            // Remove outdated cart selections after a product edit
            cartStore.save(
                cartStore.load().filter(function (item) {
                    return (item.productId ?? item.id) !== editingId;
                })
            );

            alert("Product updated successfully!");
        }

        saveProducts();
        window.location.reload();
    });

    field("cancel").addEventListener("click", function () {
        editingId = null;
        form.reset();
        field("submit").textContent = "Add Product";
        message.textContent = "";
    });

    renderManagementList();
}

// Initialize application
showFeed();
showProduct();
setupAddToCart();
setupSaveButton();
showSaved();
showCart();
setupProductManagement();
