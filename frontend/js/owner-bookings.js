// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    loadOwnerBookings();

});

// =========================
// LOAD OWNER BOOKINGS
// =========================

async function loadOwnerBookings() {

    const container =
        document.getElementById("bookingContainer");

    const result =
        await apiGet("/bookings/owner-bookings");

    container.innerHTML = "";

    if (!result.success) {

        container.innerHTML =
            "<h2>Unable to load booking requests.</h2>";

        return;

    }

    if (result.data.length === 0) {

        container.innerHTML =
            "<h2>No booking requests found.</h2>";

        return;

    }

    result.data.forEach(booking => {

        let statusClass = "";

        switch (booking.status) {

            case "PENDING":
                statusClass = "pending";
                break;

            case "APPROVED":
                statusClass = "approved";
                break;

            case "REJECTED":
                statusClass = "rejected";
                break;

            case "CANCELLED":
                statusClass = "cancelled";
                break;

        }

        container.innerHTML += `

        <div class="booking-card">

            <img
                src="${booking.imageUrl}"
                alt="${booking.rentalItemTitle}">

            <div class="booking-info">

                <h3>${booking.rentalItemTitle}</h3>

                <p>

                    <strong>Requested By :</strong>

                    ${booking.renterName}

                </p>

                <p>

                    <strong>Start Date :</strong>

                    ${booking.startDate}

                </p>

                <p>

                    <strong>End Date :</strong>

                    ${booking.endDate}

                </p>

                <p>

                    <strong>Status :</strong>

                    <span class="status ${statusClass}">

                        ${booking.status}

                    </span>

                </p>

                ${booking.totalPrice != null ? `

                    <p>

                        <strong>Total Price :</strong>

                        ₹${booking.totalPrice}

                    </p>

                ` : ""}

                ${booking.status === "PENDING" ? `

                <div class="button-group">

                    <button
                        class="approve-btn"
                        onclick="approveBooking(${booking.id})">

                        Approve

                    </button>

                    <button
                        class="reject-btn"
                        onclick="rejectBooking(${booking.id})">

                        Reject

                    </button>

                </div>

                ` : booking.status === "APPROVED" ? `

                <div class="button-group">

                    <button
                        class="approve-btn"
                        onclick="openChat(${booking.id})">

                        Open Chat

                    </button>

                </div>

                ` : ""}

            </div>

        </div>

        `;

    });

}

// =========================
// APPROVE BOOKING
// =========================

async function approveBooking(bookingId) {

    if (!confirm("Approve this booking?")) {

        return;

    }

    const result =
        await apiPut(
            "/bookings/" +
            bookingId +
            "/approve",
            {}
        );

    if (result.success) {

        alert("Booking Approved Successfully.");

        loadOwnerBookings();

    }

    else {

        alert(result.message);

    }

}

// =========================
// REJECT BOOKING
// =========================

async function rejectBooking(bookingId) {

    if (!confirm("Reject this booking?")) {

        return;

    }

    const result =
        await apiPut(
            "/bookings/" +
            bookingId +
            "/reject",
            {}
        );

    if (result.success) {

        alert("Booking Rejected Successfully.");

        loadOwnerBookings();

    }

    else {

        alert(result.message);

    }

}

// =========================
// OPEN CHAT
// =========================

function openChat(bookingId) {

    window.location.href =
        "chat.html?bookingId=" + bookingId;

}