// Default product catalog for StyleFeed
const defaultProducts = [
    {
        id: 1,
        name: "Denim Jacket",
        category: "Outerwear",
        price: 45,
        image: "images/denim jacket.webp",
        description: "Classic denim jacket.",
        sizes: ["S", "M", "L"],
        colors: ["Blue", "Black"],
        stock: 5
    },
    {
        id: 2,
        name: "White Sneakers",
        category: "Shoes",
        price: 60,
        image: "images/sneakers.jpeg",
        description: "Clean everyday sneakers.",
        sizes: ["7", "8", "9", "10"],
        colors: ["White"],
        stock: 8
    },
    {
        id: 3,
        name: "Floral Dress",
        category: "Dresses",
        price: 38,
        image: "images/floral dress.jpeg",
        description: "Light summer dress.",
        sizes: ["XS", "S", "M"],
        colors: ["Pink", "Yellow"],
        stock: 3
    },
    {
        id: 4,
        name: "Graphic Tee",
        category: "Tops",
        price: 20,
        image: "images/tee.jpeg",
        description: "Soft cotton tee.",
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "Gray"],
        stock: 10
    },
    {
        id: 5,
        name: "Cargo Pants",
        category: "Bottoms",
        price: 42,
        image: "images/cargo.jpeg",
        description: "Relaxed fit cargo pants.",
        sizes: ["M", "L"],
        colors: ["Green", "Tan"],
        stock: 4
    },
    {
        id: 6,
        name: "Knit Sweater",
        category: "Tops",
        price: 35,
        image: "images/sweater.jpeg",
        description: "Warm knit sweater.",
        sizes: ["S", "M", "L"],
        colors: ["Cream", "Navy"],
        stock: 6
    }
];

// Load products from browser storage
function loadProducts() {
    if (typeof window !== "undefined") {
        try {
            const stored = JSON.parse(
                localStorage.getItem("stylefeedProducts")
            );

            if (Array.isArray(stored)) {
                return stored;
            }
        } catch (error) {
            console.error("Unable to load products", error);
        }
    }

    return JSON.parse(JSON.stringify(defaultProducts));
}

const products = loadProducts();

// Save product changes
function saveProducts() {
    if (typeof window !== "undefined") {
        localStorage.setItem(
            "stylefeedProducts",
            JSON.stringify(products)
        );
    }
}

// Keep compatibility with existing automated tests
if (typeof module !== "undefined") {
    module.exports = {
        products,
        loadProducts
    };
}