window.onload = loadRentals;

// =========================
// LOAD ALL RENTALS
// =========================
async function loadRentals() {

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(
            API_BASE_URL + "/admin/rentals",
            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        const result = await response.json();

        const tbody =
            document.getElementById("rentalTableBody");

        tbody.innerHTML = "";

        result.data.forEach(rental => {

            tbody.innerHTML += `

            <tr>

                <td>${rental.id}</td>

                <td>${rental.title}</td>

                <td>${rental.category}</td>

                <td>₹${rental.pricePerDay}</td>

                <td>${rental.ownerName}</td>

                <td>${rental.available ? "Yes" : "No"}</td>

                <td>

                    <button
                        class="delete-btn"
                        onclick="deleteRental(${rental.id})">

                        Delete

                    </button>

                </td>

            </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load rentals.");

    }

}

// =========================
// DELETE RENTAL
// =========================
async function deleteRental(id) {

    if (!confirm("Delete this rental?")) {

        return;

    }

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/rentals/" + id,

            {

                method: "DELETE",

                headers: {

                    Authorization: "Bearer " + token

                }

            }

        );

        const result = await response.json();

        alert(result.message);

        loadRentals();

    }

    catch (error) {

        console.error(error);

        alert("Delete failed.");

    }

}