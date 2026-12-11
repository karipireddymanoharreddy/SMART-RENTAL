// =========================
// GET RENTAL ID
// =========================

const params = new URLSearchParams(window.location.search);
const rentalId = params.get("rentalId");

let pricePerDay = 0;

// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    if (!rentalId) {

        alert("Invalid Rental Item.");

        window.location.href = "../index.html";

        return;

    }

    document.getElementById("rentalItemId").value = rentalId;

    loadRental();

    document
        .getElementById("startDate")
        .addEventListener("change", calculateTotalPrice);

    document
        .getElementById("endDate")
        .addEventListener("change", calculateTotalPrice);

    document
        .getElementById("bookingForm")
        .addEventListener("submit", confirmBooking);

});

// =========================
// LOAD RENTAL
// =========================

async function loadRental() {

    const result = await apiGet("/rental-items/" + rentalId);

    if (!result.success) {

        alert(result.message);

        return;

    }

    const rental = result.data;

    document.getElementById("rentalTitle").value =
        rental.title;

    pricePerDay = rental.pricePerDay;

    document.getElementById("pricePerDay").value =
        "₹" + rental.pricePerDay;

}

// =========================
// CALCULATE PRICE
// =========================

function calculateTotalPrice() {

    const start =
        document.getElementById("startDate").value;

    const end =
        document.getElementById("endDate").value;

    if (!start || !end)
        return;

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (endDate < startDate) {

        alert("End Date cannot be before Start Date.");

        return;

    }

    const totalDays =
        Math.floor(
            (endDate - startDate) /
            (1000 * 60 * 60 * 24)
        ) + 1;

    document.getElementById("totalDays").value =
        totalDays;

    document.getElementById("totalPrice").value =
        "₹" + (totalDays * pricePerDay);

}

// =========================
// CONFIRM BOOKING
// =========================

async function confirmBooking(event) {

    event.preventDefault();

    const request = {

        rentalItemId: Number(rentalId),

        startDate:
            document.getElementById("startDate").value,

        endDate:
            document.getElementById("endDate").value

    };

    const result =
        await apiPost("/bookings", request);

    if (result.success) {

        alert("Booking Created Successfully!");

        window.location.href =
            "my-bookings.html";

    }

    else {

        alert(result.message);

    }

}