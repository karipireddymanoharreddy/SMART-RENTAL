// =========================
// CONSTANTS
// =========================

const WISHLIST_ADDED_TEXT = "❤️ Added";

// =========================
// HELPER: IS LOGGED IN
// =========================

function isLoggedIn() {

    return !!localStorage.getItem("token");

}

// =========================
// LOAD USER
// =========================

document.addEventListener("DOMContentLoaded", () => {

    const welcomeUser = document.getElementById("welcomeUser");

    const logoutBtn = document.getElementById("logoutBtn");
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const notificationLink = document.getElementById("notificationLink");

    const token = localStorage.getItem("token");

    // Hide logout button by default until we confirm login state
    if (logoutBtn) {
        logoutBtn.style.display = "none";
    }

    // No token → Guest
    if (!token) {

        if (welcomeUser) {
            welcomeUser.textContent = "Welcome, Guest";
        }

        if (logoutBtn) {
            logoutBtn.style.display = "none";
        }

        if (loginLink) {
            loginLink.style.display = "inline-block";
        }

        if (registerLink) {
            registerLink.style.display = "inline-block";
        }

        if (notificationLink) {
            notificationLink.style.display = "none";
        }

        return;
    }

    // Decode JWT Payload
    try {

        const payload = JSON.parse(atob(token.split(".")[1]));

        // Store userId and name in localStorage so other scripts can use them
        if (payload.userId) {
            localStorage.setItem("userId", payload.userId);
        }
        if (payload.name) {
            localStorage.setItem("name", payload.name);
        }

        const displayName = payload.name || payload.sub;

        if (welcomeUser) {
            welcomeUser.textContent = "Welcome, " + displayName;
        }

        if (logoutBtn) {
            logoutBtn.style.display = "inline-block";
        }

        if (loginLink) {
            loginLink.style.display = "none";
        }

        if (registerLink) {
            registerLink.style.display = "none";
        }

        if (notificationLink) {
            notificationLink.style.display = "inline-flex";
        }

        // Show Chat nav link for logged-in users
        const chatNavLink = document.getElementById("chatNavLink");
        if (chatNavLink) {
            chatNavLink.style.display = "inline-block";
        }

        // =========================
        // SHOW ADMIN MENU
        // =========================

        const adminLink =
            document.getElementById("adminLink");

        if (
            adminLink &&
            payload.role === "ADMIN"
        ) {

            adminLink.style.display = "inline-block";

        }

    } catch (error) {

        console.error("Token Decode Error", error);

        if (welcomeUser) {
            welcomeUser.textContent = "Welcome, Guest";
        }

        if (logoutBtn) {
            logoutBtn.style.display = "none";
        }

    }

    // Logout
    if (logoutBtn) {

        logoutBtn.addEventListener("click", () => {

            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("name");

            alert("Logged out successfully.");

            window.location.href = "pages/login.html";

        });

    }

});


// =========================
// LOAD RATING SUMMARY
// =========================

async function getRatingSummary(rentalItemId) {

    try {

        const result = await apiGet(
            "/reviews/rental-item/" +
            rentalItemId +
            "/summary"
        );

        if (result && result.success) {

            return result.data;

        }

    }

    catch (error) {

        console.error("Rating Summary Error", error);

    }

    return {

        averageRating: 0,

        totalReviews: 0

    };

}

// =========================
// SEARCH FUNCTIONALITY
// =========================

let allRentalItems = []; // cache all loaded items

async function loadRentalItems() {
    const rentalContainer = document.getElementById("rentalContainer");

    if (!rentalContainer) return;

    try {

        const result = await apiGet("/rental-items");

        if (!result || !result.success) {

            console.error("Failed to load rental items");

            return;

        }

        // Cache items for search filtering
        allRentalItems = result.data;

        // =========================
        // LOAD ALL RATINGS IN PARALLEL (AVOIDS N+1 REQUESTS)
        // =========================

        const ratings = await Promise.all(
            result.data.map(item =>
                getRatingSummary(item.id))
        );

        // Attach ratings to items so we can filter and re-render easily
        allRentalItems = result.data.map((item, index) => ({
            ...item,
            _rating: ratings[index]
        }));

        renderRentalItems(allRentalItems);

    }

    catch (error) {

        console.error("Load Rental Items Error", error);

    }

}

loadRentalItems();

function renderRentalItems(items) {

    const rentalContainer = document.getElementById("rentalContainer");

    if (!rentalContainer) return;

    if (items.length === 0) {

        rentalContainer.innerHTML = `
            <div style="text-align:center;padding:40px;color:#6b7280;font-size:16px;grid-column:1/-1;">
                😕 No rentals found matching your search.
            </div>
        `;

        return;

    }

    let html = "";

    items.forEach((item) => {

        const rating = item._rating || { averageRating: 0, totalReviews: 0 };

        html += `

            <div class="rental-card">

                <img
                    src="${item.imageUrl}"
                    alt="${item.title}"
                    loading="lazy"
                    decoding="async">

                <div class="rental-info">

                    <h3>${item.title}</h3>

                    <p>${item.category}</p>

                    <p>${item.location}</p>

                    <div class="price">

                        ₹${item.pricePerDay}/Day

                    </div>

                    <div class="rating">

                        ⭐ ${rating.averageRating} (${rating.totalReviews})

                    </div>

                    <button
                        class="view-btn"
                        onclick="viewRental(${item.id})">

                        View Details

                    </button>

                    <button
                        class="wishlistBtn"
                        onclick="toggleWishlist(${item.id}, this)">

                        🤍 Add to Wishlist

                    </button>

                </div>

            </div>

        `;

    });

    rentalContainer.innerHTML = html;

}

// Wire up search
document.addEventListener("DOMContentLoaded", () => {

    const searchBtn = document.getElementById("searchBtn");
    const searchInput = document.getElementById("searchInput");

    // Debounce helper — prevents hammering the filter on every keypress
    function debounce(fn, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function performSearch() {

        const query = (searchInput ? searchInput.value : "").trim().toLowerCase();

        if (!query) {

            renderRentalItems(allRentalItems);

            return;

        }

        const filtered = allRentalItems.filter(item =>
            (item.title && item.title.toLowerCase().includes(query)) ||
            (item.category && item.category.toLowerCase().includes(query)) ||
            (item.location && item.location.toLowerCase().includes(query)) ||
            (item.description && item.description.toLowerCase().includes(query))
        );

        renderRentalItems(filtered);

        // Scroll to rental grid
        const rentalSection = document.querySelector(".featured-rentals");
        if (rentalSection) {
            rentalSection.scrollIntoView({ behavior: "smooth" });
        }

    }

    if (searchBtn) {
        searchBtn.addEventListener("click", performSearch);
    }

    if (searchInput) {
        // Instant on Enter, debounced 350ms on typing
        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                performSearch();
            }
        });
        searchInput.addEventListener("input", debounce(performSearch, 350));
    }

});

// =========================
// VIEW RENTAL DETAILS
// =========================

function viewRental(id) {

    window.location.href =
        `pages/rental-details.html?id=${id}`;

}

// =========================
// LOAD WISHLIST COUNT
// =========================

async function loadWishlistCount() {

    // User not logged in
    if (!isLoggedIn()) {

        return;

    }

    try {

        const result = await apiGet("/wishlist/count");

        if (result && result.success) {

            document.getElementById("wishlistCount").textContent =
                result.data;

        }

    }

    catch (error) {

        console.error("Wishlist Count Error", error);

    }

}

loadWishlistCount();

// =========================
// TOGGLE WISHLIST
// =========================

async function toggleWishlist(rentalId, button) {

    if (!isLoggedIn()) {

        alert("Please login first.");

        return;

    }

    try {

        const result = await apiPost("/wishlist/" + rentalId);

        if (result && result.success) {

            button.innerHTML = WISHLIST_ADDED_TEXT;

            alert("Added to Wishlist");

            loadWishlistCount();

        }

        else {

            alert(result ? result.message : "Something went wrong. Please try again.");

        }

    }

    catch (error) {

        console.error("Wishlist Toggle Error", error);

    }

}

// =========================
// LOAD UNREAD NOTIFICATION COUNT
// =========================

async function loadNotificationCount() {

    // User not logged in
    if (!isLoggedIn()) {

        return;

    }

    try {

        const result = await apiGet("/notifications/unread-count");

        if (result && result.success) {

            const badge =
                document.getElementById("notificationCount");

            if (result.data > 0) {

                badge.style.display = "flex";

                badge.textContent = result.data;

            }

            else {

                badge.style.display = "none";

            }

        }

    }

    catch (error) {

        console.error("Notification Count Error", error);

    }

}

loadNotificationCount();