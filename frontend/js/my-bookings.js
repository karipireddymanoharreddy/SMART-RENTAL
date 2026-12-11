// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    loadMyBookings();

});

// =========================
// LOAD MY BOOKINGS
// =========================

async function loadMyBookings() {

    const container =
        document.getElementById("bookingContainer");

    const result =
        await apiGet("/bookings/my-bookings");

    container.innerHTML = "";

    if (!result.success) {

        container.innerHTML =

            "<h2>Unable to load bookings.</h2>";

        return;

    }

    if (result.data.length === 0) {

        container.innerHTML =

            "<h2>No Bookings Found.</h2>";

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

            default:
                statusClass = "";
        }

        container.innerHTML += `

        <div class="booking-card">

            <img src="${booking.imageUrl}"
                 alt="${booking.rentalItemTitle}">

            <div class="booking-info">

                <h3>${booking.rentalItemTitle}</h3>

                <p>

                    <strong>Owner :</strong>

                    ${booking.ownerName}

                </p>

                <p>

                    <strong>Start :</strong>

                    ${booking.startDate}

                </p>

                <p>

                    <strong>End :</strong>

                    ${booking.endDate}

                </p>

                <p>

                    <strong>Status :</strong>

                    <span class="status ${statusClass}">

                        ${booking.status}

                    </span>

                </p>

                ${
                    booking.totalPrice != null
                    ?

                    `<p>

                        <strong>Total Price :</strong>

                        ₹${booking.totalPrice}

                    </p>`

                    :

                    ""

                }

                ${
                    booking.status === "PENDING"

                    ?

                    `<button
                        class="cancel-btn"
                        onclick="cancelBooking(${booking.id})">

                        Cancel Booking

                    </button>`

                    :

                    ""

                }

                ${
                    booking.status === "APPROVED"
                    ?

                    `<button
                        class="chat-btn"
                        onclick="openChat(${booking.id})">

                        Open Chat

                    </button>`

                    :

                    ""

                }

            </div>

        </div>

        `;

    });

}

// =========================
// CANCEL BOOKING
// =========================

async function cancelBooking(bookingId) {

    if (!confirm("Cancel this booking?")) {

        return;

    }

    const result =
        await apiPut(
            "/bookings/" +
            bookingId +
            "/cancel",
            {}
        );

    if (result.success) {

        alert("Booking Cancelled.");

        loadMyBookings();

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