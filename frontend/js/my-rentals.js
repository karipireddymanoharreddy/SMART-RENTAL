// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    loadMyRentals();

});

// =========================
// LOAD MY RENTALS
// =========================

async function loadMyRentals() {

    const container =
        document.getElementById("rentalContainer");

    try {

        const result =
            await apiGet("/rental-items/my-items");

        container.innerHTML = "";

        if (!result.success) {

            container.innerHTML =
                "<h2>Unable to load rentals.</h2>";

            return;

        }

        // =========================
        // UPDATE DASHBOARD
        // =========================

        updateDashboard(result.data);

        if (result.data.length === 0) {

            container.innerHTML =
                "<h2>No rentals found.</h2>";

            return;

        }

        result.data.forEach(rental => {

            const availableClass =
                rental.available
                    ? "available"
                    : "unavailable";

            const availableText =
                rental.available
                    ? "Available"
                    : "Unavailable";

            container.innerHTML += `

                <div class="rental-card">

                    <img
                        src="${rental.imageUrl}"
                        alt="${rental.title}">

                    <div class="rental-info">

                        <h3>${rental.title}</h3>

                        <p>

                            <strong>Category :</strong>

                            ${rental.category}

                        </p>

                        <p>

                            <strong>Price :</strong>

                            ₹${rental.pricePerDay}/Day

                        </p>

                        <p>

                            <strong>Location :</strong>

                            ${rental.location}

                        </p>

                        <p>

                            <strong>Status :</strong>

                            <span class="${availableClass}">

                                ${availableText}

                            </span>

                        </p>

                        <div class="button-group">

                            <button
                                class="edit-btn"
                                onclick="editRental(${rental.id})">

                                Edit

                            </button>

                            <button
                                class="delete-btn"
                                onclick="deleteRental(${rental.id})">

                                Delete

                            </button>

                        </div>

                    </div>

                </div>

            `;

        });

    }

    catch (error) {

        console.error(
            "Unable to load rentals:",
            error
        );

        container.innerHTML =
            "<h2>Unable to load rentals.</h2>";

    }

}

// =========================
// UPDATE DASHBOARD
// =========================

function updateDashboard(rentals) {

    const totalRentals =
        rentals.length;

    const availableRentals =
        rentals.filter(
            rental => rental.available === true
        ).length;

    const unavailableRentals =
        rentals.filter(
            rental => rental.available === false
        ).length;

    document
        .getElementById("totalRentals")
        .textContent = totalRentals;

    document
        .getElementById("availableRentals")
        .textContent = availableRentals;

    document
        .getElementById("unavailableRentals")
        .textContent = unavailableRentals;

}

// =========================
// EDIT RENTAL
// =========================

function editRental(id) {

    window.location.href =
        "update-rental.html?id=" + id;

}

// =========================
// DELETE RENTAL
// =========================

async function deleteRental(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this rental?"
        );

    if (!confirmDelete) {

        return;

    }

    try {

        const result =
            await apiDelete(
                "/rental-items/" + id
            );

        if (result.success) {

            alert(
                "Rental deleted successfully."
            );

            loadMyRentals();

        }

        else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(
            "Unable to delete rental:",
            error
        );

        alert(
            "Unable to delete rental."
        );

    }

}