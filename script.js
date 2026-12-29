"use strict";

// 1. VARIABLES
const canteenName = "ఘుమఘుమ";
const gstRate = 5;
const discountRate = 10;

let cart = [];
let selectedCategory = "All";
let customerName = "";

// 2. FOOD MENU
const foods = [
    {
        id: 1,
        name: "Chicken Biryani",
        price: 150,
        category: "Rice",
        image: "images/biryani.jpg",
        description: "Aromatic biryani, rich spices and unforgettable flavour."
    },
    {
        id: 2,
        name: "Masala Dosa",
        price: 60,
        category: "South Indian",
        image: "images/dosa.jpg",
        description: "Crispy golden dosa served with chutneys and sambar."
    },
    {
        id: 3,
        name: "Fried Rice",
        price: 80,
        category: "Rice",
        image: "images/chickenrice.jpg",
        description: "Delicious rice tossed with vegetables and spices."
    },
    {
        id: 4,
        name: "Cheese Burger",
        price: 100,
        category: "Snacks",
        image: "images/burger.jpg",
        description: "A tasty burger with fresh vegetables and cheese."
    },
    {
        id: 5,
        name: "Fresh Juice",
        price: 40,
        category: "Drinks",
        image: "images/juices.jpg",
        description: "A refreshing fruity drink for your day."
    },
    {
        id: 6,
        name: "South Indian Meals",
        price: 100,
        category: "South Indian",
        image: "images/meals.jpg",
        description: "A satisfying traditional meal served with love."
    }
];

// 3. HELPER FUNCTION
function getElement(id) {
    return document.getElementById(id);
}

function formatPrice(amount) {
    return "₹" + amount.toFixed(2);
}

// 4. DISPLAY FOOD MENU
function renderMenu() {
    const menuContainer = getElement("foodMenu");
    const searchText = getElement("searchInput").value.toLowerCase().trim();

    const filteredFoods = foods.filter(function (food) {
        const matchesSearch =
            food.name.toLowerCase().includes(searchText) ||
            food.category.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            food.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredFoods.length === 0) {
        menuContainer.innerHTML =
            '<p class="empty-cart">No food items found. Try another search!</p>';
        return;
    }

    menuContainer.innerHTML = filteredFoods.map(function (food) {
        return `
            <article class="food-card">
                <img
                    src="${food.image}"
                    alt="${food.name}"
                    loading="lazy"
                    onerror="this.onerror=null; this.src='https://placehold.co/600x400/f5ecdf/641f2c?text=Food+Image';"
                >
                <div class="food-info">
                    <span class="food-category">${food.category}</span>
                    <h3>${food.name}</h3>
                    <p>${food.description}</p>
                    <div class="food-bottom">
                        <span class="food-price">${formatPrice(food.price)}</span>
                        <button class="add-btn" data-add="${food.id}">
                            + Add to Cart
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
        // Initialize Vanilla Tilt on newly rendered cards
    VanillaTilt.init(
        document.querySelectorAll(".food-card"),
        {
            max: 12,
            speed: 400,
            glare: true,
            "max-glare": 0.25,
            scale: 1.02
        }
    );
}

// 5. ADD FOOD TO CART
function addToCart(foodId) {
    const food = foods.find(function (item) {
        return item.id === foodId;
    });

    if (!food) return;

    const existingItem = cart.find(function (item) {
        return item.id === foodId;
    });

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...food, quantity: 1 });
    }

    renderCart();
    getElement("cart").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// 6. CHANGE QUANTITY
function changeQuantity(foodId, change) {
    const item = cart.find(function (food) {
        return food.id === foodId;
    });

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(function (food) {
            return food.id !== foodId;
        });
    }

    renderCart();
}

// 7. REMOVE FOOD
function removeFromCart(foodId) {
    cart = cart.filter(function (food) {
        return food.id !== foodId;
    });

    renderCart();
}

// 8. CALCULATE BILL
function calculateSubtotal() {
    return cart.reduce(function (total, item) {
        return total + item.price * item.quantity;
    }, 0);
}

// Arrow function
const calculateDiscount = (subtotal) =>
    subtotal >= 200 ? subtotal * discountRate / 100 : 0;

// Function expression
const calculateGST = (amount) =>
    amount * gstRate / 100;

// 9. DISPLAY CART AND BILL
function renderCart() {
    const cartContainer = getElement("cartItems");

    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <p class="empty-cart">
                Your cart is waiting for something delicious! 🍽️
            </p>
        `;
    } else {
        cartContainer.innerHTML = cart.map(function (item) {
            return `
                <div class="cart-row">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-row-info">
                        <h4>${item.name}</h4>
                        <p>${formatPrice(item.price)} each</p>
                        <div class="quantity-controls">
                            <button data-decrease="${item.id}"
                                aria-label="Decrease quantity">−</button>
                            <strong>${item.quantity}</strong>
                            <button data-increase="${item.id}"
                                aria-label="Increase quantity">+</button>
                            <button class="remove-btn"
                                data-remove="${item.id}">Remove</button>
                        </div>
                    </div>
                    <strong>${formatPrice(item.price * item.quantity)}</strong>
                </div>
            `;
        }).join("");
    }

    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    const taxableAmount = subtotal - discount;
    const gst = calculateGST(taxableAmount);
    const grandTotal = taxableAmount + gst;

    getElement("subtotal").textContent = formatPrice(subtotal);
    getElement("discount").textContent = formatPrice(discount);
    getElement("gst").textContent = formatPrice(gst);
    getElement("grandTotal").textContent = formatPrice(grandTotal);

    document.dispatchEvent(new CustomEvent("cartUpdated", {
        detail: {
            itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
            grandTotal: grandTotal
        }
    }));
}

// 10. EVENT DELEGATION FOR MENU AND CART
getElement("foodMenu").addEventListener("click", function (event) {
    const button = event.target.closest("[data-add]");
    if (button) {
        addToCart(Number(button.dataset.add));
    }
});

getElement("cartItems").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.increase) {
        changeQuantity(Number(button.dataset.increase), 1);
    } else if (button.dataset.decrease) {
        changeQuantity(Number(button.dataset.decrease), -1);
    } else if (button.dataset.remove) {
        removeFromCart(Number(button.dataset.remove));
    }
});

// 11. SEARCH AND CATEGORY FILTER
getElement("searchInput").addEventListener("input", renderMenu);

document.querySelectorAll(".filter-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        selectedCategory = button.dataset.category;

        document.querySelectorAll(".filter-btn").forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        renderMenu();
    });
});

// 12. WELCOME BUTTON AND PROMPT
getElement("welcomeBtn").addEventListener("click", function () {
    const name = prompt("Welcome to GhumaGhuma! What is your name?");

    if (name && name.trim()) {
        customerName = name.trim();
        alert("Welcome, " + customerName + "! Enjoy your food journey ❤️");
    } else if (name !== null) {
        alert("Please enter your name next time!");
    }
});

// 13. VARIABLES AND SCOPE DEMO
getElement("scopeBtn").addEventListener("click", function () {
    let functionMessage = "let is available inside its function.";

    if (true) {
        const blockMessage = "const is available inside this block.";
        getElement("scopeOutput").textContent =
            functionMessage + " " + blockMessage;
    }

    // blockMessage is not accessible here.
});

// 14. FUNCTION DECLARATION
function showDeclarationMessage() {
    return "Function declaration: named function created using function.";
}

getElement("declarationBtn").addEventListener("click", function () {
    getElement("functionOutput").textContent =
        showDeclarationMessage();
});

// 15. FUNCTION EXPRESSION
const showExpressionMessage = function () {
    return "Function expression: a function stored in a variable.";
};

getElement("expressionBtn").addEventListener("click", function () {
    getElement("functionOutput").textContent =
        showExpressionMessage();
});

// 16. ARROW FUNCTION
const showArrowMessage = () =>
    "Arrow function: a shorter way to write a function.";

getElement("arrowBtn").addEventListener("click", function () {
    getElement("functionOutput").textContent = showArrowMessage();
});

// 17. ANONYMOUS FUNCTION
getElement("anonymousBtn").addEventListener("click", function () {
    getElement("functionOutput").textContent =
        "Anonymous function: a function without its own name.";
});

// 18. IIFE
getElement("iifeBtn").addEventListener("click", function () {
    (function () {
        getElement("functionOutput").textContent =
            "IIFE: an Immediately Invoked Function Expression.";
    })();
});

// 19. MOUSE EVENTS
getElement("eventBtn").addEventListener("click", function () {
    getElement("mouseOutput").textContent =
        "Click event triggered successfully!";
});

getElement("doubleClickBtn").addEventListener("dblclick", function () {
    getElement("mouseOutput").textContent =
        "Double-click event triggered!";
});

getElement("mouseBox").addEventListener("mouseover", function () {
    this.style.background = "#ead4a8";
    getElement("mouseOutput").textContent = "Mouse entered the box!";
});

getElement("mouseBox").addEventListener("mouseout", function () {
    this.style.background = "#f5ecdf";
    getElement("mouseOutput").textContent = "Mouse left the box!";
});

// 20. KEYBOARD EVENTS
getElement("keyboardInput").addEventListener("keydown", function (event) {
    getElement("keyboardOutput").textContent =
        "Key pressed: " + event.key;
});

getElement("keyboardInput").addEventListener("keyup", function () {
    getElement("keyboardOutput").textContent =
        "Current text: " + this.value;
});

// 21. FORM EVENTS
getElement("demoName").addEventListener("focus", function () {
    getElement("formOutput").textContent = "Name field is focused.";
});

getElement("demoName").addEventListener("blur", function () {
    getElement("formOutput").textContent = "Name field lost focus.";
});

getElement("demoForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = getElement("demoName").value.trim();

    getElement("formOutput").textContent =
        "Form submitted successfully. Hello, " + name + "!";
});

// 22. EVENT TRIGGERS
function handleTriggerEvent() {
    getElement("triggerOutput").textContent =
        "Event listener executed successfully!";
}

getElement("triggerBtn").addEventListener("click", handleTriggerEvent);

getElement("removeListenerBtn").addEventListener("click", function () {
    getElement("triggerBtn").removeEventListener(
        "click",
        handleTriggerEvent
    );

    getElement("triggerOutput").textContent =
        "Click listener removed. Refresh the page to restore it.";
});

// 23. POPUP BOXES
getElement("alertBtn").addEventListener("click", function () {
    alert("Welcome to " + canteenName + "!");
    getElement("popupOutput").textContent = "Alert box demonstrated.";
});

getElement("confirmBtn").addEventListener("click", function () {
    const answer = confirm("Would you like to explore our food menu?");

    getElement("popupOutput").textContent = answer
        ? "You clicked OK!"
        : "You clicked Cancel!";
});

getElement("promptBtn").addEventListener("click", function () {
    const answer = prompt("What is your favourite food?");

    getElement("popupOutput").textContent =
        answer === null
            ? "You cancelled the prompt."
            : "Your favourite food: " + (answer.trim() || "Not entered");
});

// 24. PLACE ORDER
getElement("placeOrderBtn").addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Your cart is empty! Please add some food first.");
        return;
    }

    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    const gst = calculateGST(subtotal - discount);
    const total = subtotal - discount + gst;

    const confirmed = confirm(
        "Confirm your order?\n\n" +
        "Items: " + cart.reduce((sum, item) => sum + item.quantity, 0) +
        "\nTotal: " + formatPrice(total)
    );

    if (!confirmed) return;

    const enteredName = prompt("Please enter your name for the order:");

    if (enteredName === null || !enteredName.trim()) {
        alert("Order cancelled. Please enter your name to continue.");
        return;
    }

    customerName = enteredName.trim();

    alert(
        "Thank you, " + customerName + "! ❤️\n\n" +
        "Your demo order has been placed successfully.\n" +
        "Total: " + formatPrice(total) +
        "\n\nEnjoy your meal at GhumaGhuma!"
    );

    document.dispatchEvent(new CustomEvent("orderPlaced", {
        detail: { customer: customerName, total: total }
    }));

    cart = [];
    renderCart();
});

// 25. OTHER EVENT DEMONSTRATIONS
window.addEventListener("load", function () {
    console.log(canteenName + " page loaded successfully!");
});

window.addEventListener("resize", function () {
    console.log("Window resized.");
});

window.addEventListener("scroll", function () {
    // Scroll event demonstration.
});

// 26. INITIALIZE PAGE
renderMenu();
renderCart();

console.log("Welcome to " + canteenName + "!");
// 27. LIBRARY 1 - TYPEWRITER.JS

const typewriter = new Typewriter(
    getElement("typing-text"),
    {
        loop: true,
        delay: 75,
        deleteSpeed: 40
    }
);

typewriter
    .typeString("Welcome to GhumaGhuma!")
    .pauseFor(1500)
    .deleteAll()
    .typeString("Order Your Favourite Food!")
    .pauseFor(1500)
    .deleteAll()
    .typeString("Fresh Food, Happy Campus!")
    .pauseFor(1500)
    .deleteAll()
    .typeString("Good Food. Great Mood.")
    .pauseFor(1500)
    .deleteAll()
    .start();
    /* ===== PARTICLES.JS INITIALIZATION ===== */

window.addEventListener("load", function () {
    if (typeof particlesJS === "undefined") {
        console.error("Particles.js library failed to load!");
        return;
    }

    particlesJS("particles-js", {
        particles: {
            number: {
                value: 60,
                density: {
                    enable: true,
                    value_area: 800
                }
            },
            color: {
                value: "#e7c47c"
            },
            shape: {
                type: "circle"
            },
            opacity: {
                value: 0.5
            },
            size: {
                value: 3,
                random: true
            },
            line_linked: {
                enable: true,
                distance: 150,
                color: "#e7c47c",
                opacity: 0.3,
                width: 1
            },
            move: {
                enable: true,
                speed: 2,
                direction: "none",
                random: false,
                straight: false,
                out_mode: "out"
            }
        },
        interactivity: {
            detect_on: "canvas",
            events: {
                onhover: {
                    enable: true,
                    mode: "grab"
                },
                onclick: {
                    enable: true,
                    mode: "push"
                },
                resize: true
            },
            modes: {
                grab: {
                    distance: 140,
                    line_linked: {
                        opacity: 0.6
                    }
                },
                push: {
                    particles_nb: 4
                }
            }
        },
        retina_detect: true
    });
});
