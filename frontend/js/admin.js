// =========================
// LOAD DASHBOARD
// =========================
window.onload = loadDashboard;

// =========================
// LOAD DASHBOARD DATA
// =========================
async function loadDashboard() {

    const token = localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;

    }

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/dashboard",

            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }

        );

        const result = await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        const data = result.data;

        document.getElementById("totalUsers").textContent =
            data.totalUsers;

        document.getElementById("totalRentals").textContent =
            data.totalRentalItems;

        document.getElementById("totalBookings").textContent =
            data.totalBookings;

        document.getElementById("totalReviews").textContent =
            data.totalReviews;

    }

    catch (error) {

        console.error(error);

        alert("Unable to load dashboard.");

    }

}