// =========================
// ADD RENTAL
// =========================

document
    .getElementById("addRentalForm")
    .addEventListener("submit", addRental);

async function addRental(event) {

    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;

    }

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
        "image",
        document.getElementById("image").files[0]
    );

    try {

        const response = await fetch(

            BASE_URL + "/rental-items",

            {

                method: "POST",

                headers: {

                    "Authorization":
                        "Bearer " + token

                },

                body: formData

            }

        );

        const result = await response.json();

        if (result.success) {

            alert("Rental created successfully.");

            window.location.href =
                "my-rentals.html";

        }

        else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(error);

        alert("Unable to create rental.");

    }

}