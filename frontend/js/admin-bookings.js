window.onload = loadBookings;

// =========================
// LOAD ALL BOOKINGS
// =========================
async function loadBookings() {

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/bookings",

            {

                headers: {

                    Authorization: "Bearer " + token

                }

            }

        );

        const result = await response.json();

        const tbody =
            document.getElementById(
                "bookingTableBody"
            );

        tbody.innerHTML = "";

        result.data.forEach(booking => {

            tbody.innerHTML += `

            <tr>

                <td>${booking.id}</td>

                <td>${booking.rentalTitle}</td>

                <td>${booking.renterName}</td>

                <td>${booking.startDate}</td>

                <td>${booking.endDate}</td>

                <td>₹${booking.totalPrice}</td>

                <td>${booking.status}</td>

            </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load bookings.");

    }

}