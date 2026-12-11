
// =========================
// LOAD DASHBOARD
// =========================

document.addEventListener("DOMContentLoaded", loadDashboard);

async function loadDashboard() {

    const token = localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;

    }

    try {

        const response = await fetch(

            BASE_URL + "/dashboard",

            {

                headers: {

                    "Authorization": "Bearer " + token

                }

            }

        );

        const result = await response.json();

        console.log(result);

        if (!result.success) {

            alert(result.message);

            return;

        }

        const dashboard = result.data;

        document.getElementById("totalRentals").textContent =
            dashboard.totalRentals;

        document.getElementById("activeRentals").textContent =
            dashboard.activeRentals;

        document.getElementById("pendingBookings").textContent =
            dashboard.pendingBookings;

        document.getElementById("completedBookings").textContent =
            dashboard.completedBookings;

    }

    catch (error) {

        console.error(error);

        alert("Unable to load dashboard.");

    }

}

// =========================
// ADD RENTAL BUTTON
// =========================

const addRentalBtn =
    document.getElementById("addRentalBtn");

if (addRentalBtn) {

    addRentalBtn.addEventListener("click", () => {

        window.location.href =
            "add-rental.html";

    });

}