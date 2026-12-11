
// =========================
// LOAD WISHLIST
// =========================

async function loadWishlist() {

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(

            BASE_URL + "/wishlist",

            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }

        );

        const result = await response.json();

        if (!result.success) {

            alert(result.message);

            return;
        }

        displayWishlist(result.data);

    }

    catch (error) {

        console.error(error);

    }

}

// =========================
// DISPLAY WISHLIST
// =========================

function displayWishlist(items) {

    const container =
        document.getElementById("wishlistContainer");

    container.innerHTML = "";

    if (items.length === 0) {

        container.innerHTML = "<h2>Your wishlist is empty.</h2>";

        return;
    }

    items.forEach(item => {

        container.innerHTML += `

        <div class="wishlist-card">

            <img
                src="${item.imageUrl}"
                alt="${item.rentalItemTitle}">

            <h3>${item.rentalItemTitle}</h3>

            <p>

                📍 ${item.location}

            </p>

            <h2>

                ₹${item.pricePerDay}/Day

            </h2>

            <div class="wishlist-actions">

                <button
                    onclick="viewRental(${item.rentalItemId})">

                    View Details

                </button>

                <button
                    class="remove-btn"
                    onclick="removeWishlist(${item.rentalItemId})">

                    Remove

                </button>

            </div>

        </div>

        `;

    });

}

// =========================
// VIEW RENTAL
// =========================

function viewRental(id){

    window.location.href =
        "rental-details.html?id=" + id;

}

// =========================
// REMOVE FROM WISHLIST
// =========================

async function removeWishlist(rentalItemId) {

    if (!confirm("Remove this item from your wishlist?")) {
        return;
    }

    try {

        const token = localStorage.getItem("token");

        const response = await fetch(

            BASE_URL + "/wishlist/" + rentalItemId,

            {
                method: "DELETE",

                headers: {
                    "Authorization": "Bearer " + token
                }

            }

        );

        const result = await response.json();

        if (result.success) {

            alert("Removed successfully.");

            loadWishlist();

        } else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(error);

        alert("Unable to remove wishlist item.");

    }

}

loadWishlist();