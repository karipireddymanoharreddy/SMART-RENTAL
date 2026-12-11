
// =========================
// GET RENTAL ID
// =========================

const params = new URLSearchParams(window.location.search);

const rentalId = params.get("id");

// =========================
// LOAD RENTAL DETAILS
// =========================

async function loadRental() {

    try {

        const response = await fetch(

            BASE_URL + "/rental-items/" + rentalId

        );

        const result = await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        const rental = result.data;

        document.getElementById("title").value =
            rental.title;

        document.getElementById("description").value =
            rental.description;

        document.getElementById("category").value =
            rental.category;

        document.getElementById("pricePerDay").value =
            rental.pricePerDay;

        document.getElementById("location").value =
            rental.location;

        document.getElementById("available").checked =
            rental.available;

    }

    catch (error) {

        console.error(error);

        alert("Unable to load rental.");

    }

}

loadRental();

// =========================
// UPDATE RENTAL
// =========================

document
    .getElementById("editRentalForm")
    .addEventListener("submit", updateRental);

async function updateRental(event) {

    event.preventDefault();

    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append(
        "title",
        document.getElementById("title").value
    );

    formData.append(
        "description",
        document.getElementById("description").value
    );

    formData.append(
        "category",
        document.getElementById("category").value
    );

    formData.append(
        "pricePerDay",
        document.getElementById("pricePerDay").value
    );

    formData.append(
        "location",
        document.getElementById("location").value
    );

    formData.append(
        "available",
        document.getElementById("available").checked
    );

    const image =
        document.getElementById("image").files[0];

    if (image) {

        formData.append("image", image);

    }

    try {

        const response = await fetch(

            BASE_URL + "/rental-items/" + rentalId,

            {

                method: "PUT",

                headers: {

                    "Authorization":
                        "Bearer " + token

                },

                body: formData

            }

        );

        const result = await response.json();

        if (result.success) {

            alert("Rental updated successfully.");

            window.location.href =
                "my-rentals.html";

        }

        else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(error);

        alert("Unable to update rental.");

    }

}