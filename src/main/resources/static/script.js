"use strict";

const API = "/api/products";
const PARTNER_API = "/api/external-products";

const get = id => document.getElementById(id);

let products = [];
let partnerProducts = [];

let localError = false;
let partnerOnline = false;
let partnerLoading = true;
let notificationTimer;

const modal = get("modal");
const form = get("productForm");

// HTTP REQUESTS

async function request(url, options = {}) {

    if (options.method && options.method !== "GET") {
        await refreshSession();
        if (!session?.admin) {
            alert("Please sign in as an administrator.");
            location.assign("/login");
            throw new Error("Admin login required");
        }
        options.headers = {...options.headers, [session.header]: session.token};
        options.redirect = "error";
    }
    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// LOCAL PRODUCTS

async function loadProducts() {

    try {

        const data = await request(API);

        if (!Array.isArray(data)) {
            throw new Error("Invalid product data");
        }

        products = data;
        localError = false;

    } catch (error) {

        console.error(error);

        products = [];
        localError = true;
    }

    refreshPage();
}

// EXTERNAL PRODUCTS

async function loadPartnerProducts() {

    partnerLoading = true;

    updateStatistics();
    renderProducts();

    try {

        const data = await request(PARTNER_API, {
            signal: AbortSignal.timeout(10000)
        });

        if (!Array.isArray(data)) {
            throw new Error("Invalid partner response");
        }

        partnerProducts = data;
        partnerOnline = true;

    } catch (error) {

        console.warn("Aslan Tech unavailable", error);

        partnerProducts = [];
        partnerOnline = false;

    } finally {

        partnerLoading = false;

        refreshPage();
    }
}

// UPDATE INTERFACE

function refreshPage() {

    updateStatistics();
    updateCategories();
    renderProducts();
}

// STATISTICS

function updateStatistics() {

    get("localCount").textContent =
        localError ? "—" : products.length;

    get("externalCount").textContent =
        partnerOnline && !partnerLoading
            ? partnerProducts.length
            : "—";

    const stock = products.reduce(
        (sum, product) => sum + Number(product.stock || 0),
        0
    );

    get("stockCount").textContent =
        localError ? "—" : stock;

    const connection = get("connection");

    if (partnerLoading) {

        connection.textContent = "Checking...";
        connection.className = "";

    } else if (partnerOnline) {

        connection.textContent = "● Online";
        connection.className = "online";

    } else {

        connection.textContent = "● Offline";
        connection.className = "offline";
    }
}

// CATEGORY OPTIONS

function updateCategories() {

    const filter = get("categoryFilter");

    const selected = filter.value;

    const categories = [
        ...new Set(
            [...products, ...partnerProducts]
                .map(product => product.category)
                .filter(Boolean)
        )
    ].sort();

    filter.replaceChildren();

    filter.add(new Option("All Categories", "all"));

    categories.forEach(category => {
        filter.add(new Option(category, category));
    });

    if (categories.includes(selected)) {
        filter.value = selected;
    }
}

// SEARCH AND FILTER

function filterProducts(list) {

    const search = get("search").value
        .trim()
        .toLowerCase();

    const category = get("categoryFilter").value;

    const sort = get("sort").value;

    const result = list.filter(product => {

        const text = [
            product.name,
            product.category,
            product.description
        ].join(" ").toLowerCase();

        return text.includes(search) &&
            (category === "all" ||
                product.category === category);
    });

    switch (sort) {

        case "low":
            result.sort((a, b) => a.price - b.price);
            break;

        case "high":
            result.sort((a, b) => b.price - a.price);
            break;

        case "name":
            result.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
            break;
    }

    return result;
}

// ELEMENT CREATION

function element(tag, className, text) {

    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

// PRICE FORMAT

function formatPrice(product) {

    try {

        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: product.currency || "USD"
        }).format(product.price);

    } catch {

        return Number(product.price).toFixed(2) + " USD";
    }
}

// PRODUCT IMAGE

function productImage(product, external) {

    const box = element("div", "image-box");

    const fallback = element(
        "div",
        "placeholder",
        external ? "AT" : "PS"
    );

    if (!product.imageUrl) {

        box.append(fallback);

        return box;
    }

    try {

        const url = new URL(product.imageUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Invalid image protocol");
        }

        const image = document.createElement("img");

        image.src = url.href;
        image.alt = product.name;
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";

        image.addEventListener("error", () => {
            box.replaceChildren(fallback);
        });

        box.append(image);

    } catch {

        box.append(fallback);
    }

    return box;
}

// PRODUCT CARD

function createCard(product, external = false) {

    const card = element("article", "card");

    const image = productImage(product, external);

    const body = element("div", "card-body");

    const category = element(
        "span",
        "category",
        product.category
    );

    const name = element(
        "h3",
        "",
        product.name
    );

    const description = element(
        "p",
        "description",
        product.description || "No description available."
    );

    const priceRow = element("div", "price-row");

    const price = element(
        "span",
        "price",
        formatPrice(product)
    );

    const stock = element(
        "span",
        product.stock > 0
            ? "stock"
            : "stock unavailable",
        product.stock > 0
            ? `${product.stock} in stock`
            : "Out of stock"
    );

    priceRow.append(price, stock);

    body.append(
        category,
        name,
        description,
        priceRow
    );

    // External products are read-only

    if (!external && session?.admin) {

        const actions = element("div", "actions");

        const edit = element("button", "edit", "Edit");

        const remove = element(
            "button",
            "delete",
            "Delete"
        );

        edit.addEventListener("click", () => {
            editProduct(product);
        });

        remove.addEventListener("click", () => {
            deleteProduct(product);
        });

        actions.append(edit, remove);

        body.append(actions);
    }

    card.append(image, body);

    return card;
}

// DISPLAY PRODUCTS

function renderProducts() {

    const local = get("localProducts");

    const external = get("externalProducts");

    local.replaceChildren();

    external.replaceChildren();

    const localResults = filterProducts(products);

    const partnerResults = filterProducts(partnerProducts);

    if (localError) {

        showError(
            local,
            "Unable to load Pixel Store products.",
            loadProducts
        );

    } else if (localResults.length === 0) {

        local.append(
            element(
                "div",
                "message",
                products.length === 0
                    ? "No products available yet."
                    : "No matching products found."
            )
        );

    } else {

        localResults.forEach(product => {
            local.append(createCard(product));
        });
    }

    if (partnerLoading) {

        external.append(
            element(
                "div",
                "message",
                "Connecting to Aslan Tech..."
            )
        );

    } else if (!partnerOnline) {

        showError(
            external,
            "Aslan Tech is temporarily unavailable.",
            loadPartnerProducts
        );

    } else if (partnerResults.length === 0) {

        external.append(
            element(
                "div",
                "message",
                partnerProducts.length === 0
                    ? "No partner products available."
                    : "No matching partner products found."
            )
        );

    } else {

        partnerResults.forEach(product => {
            external.append(createCard(product, true));
        });
    }
}

// CONNECTION ERROR

function showError(container, message, retry) {

    const box = element("div", "message error");

    const text = element("p", "", message);

    const button = element(
        "button",
        "secondary",
        "Retry Connection"
    );

    button.addEventListener("click", retry);

    box.append(text, button);

    container.append(box);
}

// ADD PRODUCT

function addProduct() {

    form.reset();

    get("productId").value = "";
    get("modalTitle").textContent = "Add Product";
    get("formError").textContent = "";

    modal.showModal();
}

// EDIT PRODUCT

function editProduct(product) {

    form.reset();

    get("modalTitle").textContent = "Edit Product";

    get("productId").value = product.id;
    get("name").value = product.name;
    get("price").value = product.price;
    get("stock").value = product.stock;

    get("imageUrl").value = product.imageUrl || "";

    get("description").value =
        product.description || "";

    get("formError").textContent = "";

    const category = get("category");

    const exists = Array.from(category.options)
        .some(option => option.value === product.category);

    if (!exists) {

        category.add(
            new Option(
                product.category,
                product.category
            )
        );
    }

    category.value = product.category;

    modal.showModal();
}

// CREATE AND UPDATE

async function saveProduct(event) {

    event.preventDefault();

    const id = get("productId").value;

    const product = {

        name: get("name").value.trim(),

        category: get("category").value,

        price: Number(get("price").value),

        stock: Number(get("stock").value),

        currency: "USD",

        description: get("description").value.trim(),

        imageUrl: get("imageUrl").value.trim()
    };

    if (!product.name || !product.category) {

        get("formError").textContent =
            "Name and category are required.";

        return;
    }

    if (product.price <= 0 ||
        product.stock < 0 ||
        !Number.isInteger(product.stock)) {

        get("formError").textContent =
            "Invalid price or stock.";

        return;
    }

    const url = id ? `${API}/${id}` : API;

    const method = id ? "PUT" : "POST";

    const button = form.querySelector(
        'button[type="submit"]'
    );

    button.disabled = true;

    button.textContent = "Saving...";

    get("formError").textContent = "";

    try {

        await request(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(product)
        });

        modal.close();

        notify(
            id
                ? "Product updated successfully!"
                : "Product created successfully!"
        );

        await loadProducts();

    } catch (error) {

        console.error(error);

        get("formError").textContent =
            "Unable to save product. Check the entered data.";

    } finally {

        button.disabled = false;
        button.textContent = "Save Product";
    }
}

// DELETE PRODUCT

async function deleteProduct(product) {

    const accepted = confirm(
        `Delete "${product.name}"?`
    );

    if (!accepted) {
        return;
    }

    try {

        await request(`${API}/${product.id}`, {
            method: "DELETE"
        });

        notify("Product deleted successfully!");

        await loadProducts();

    } catch (error) {

        console.error(error);

        notify("Unable to delete product.", true);
    }
}

// NOTIFICATIONS

function notify(message, error = false) {

    const toast = get("toast");

    clearTimeout(notificationTimer);

    toast.textContent = message;

    toast.className = error
        ? "visible error"
        : "visible";

    notificationTimer = setTimeout(() => {
        toast.className = "";
    }, 3500);
}

// EVENT LISTENERS

get("addBtn").addEventListener(
    "click",
    addProduct
);

get("closeBtn").addEventListener(
    "click",
    () => modal.close()
);

get("cancelBtn").addEventListener(
    "click",
    () => modal.close()
);

form.addEventListener("submit", saveProduct);

get("search").addEventListener(
    "input",
    renderProducts
);

get("categoryFilter").addEventListener(
    "change",
    renderProducts
);

get("sort").addEventListener(
    "change",
    renderProducts
);

let session = null;
async function refreshSession() {
    try {
        session = await request("/api/auth/status", {cache: "no-store"});
    } catch {
        session = null;
    }
    const admin = session?.admin === true;
    get("addBtn").hidden = !admin;
    get("signin").hidden = admin;
    get("signout").hidden = !admin;
    get("signout").querySelector("input").value = session?.token || "";
    renderProducts();
}
window.addEventListener("pageshow", () => refreshSession());

// INITIALIZATION

loadProducts();
loadPartnerProducts();