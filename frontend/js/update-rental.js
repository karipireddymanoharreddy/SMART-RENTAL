// =========================
// GET RENTAL ID
// =========================

const params =
    new URLSearchParams(window.location.search);

const rentalId =
    params.get("id");

// =========================
// PAGE LOAD
// =========================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (!rentalId) {

            alert("Rental ID is missing.");

            window.location.href =
                "my-rentals.html";

            return;

        }

        loadRental();

    }
);

// =========================
// LOAD RENTAL DETAILS
// =========================

async function loadRental() {

    try {

        const result =
            await apiGet(
                "/rental-items/" + rentalId
            );

        if (!result.success) {

            alert(result.message);

            return;

        }

        const rental =
            result.data;

        document
            .getElementById("title")
            .value = rental.title || "";

        document
            .getElementById("description")
            .value = rental.description || "";

        document
            .getElementById("category")
            .value = rental.category || "";

        document
            .getElementById("pricePerDay")
            .value = rental.pricePerDay || "";

        document
            .getElementById("location")
            .value = rental.location || "";

        document
            .getElementById("available")
            .value = String(rental.available);

        // =========================
        // EXISTING IMAGE
        // =========================

        if (rental.imageUrl) {

            const preview =
                document.getElementById(
                    "imagePreview"
                );

            preview.src =
                rental.imageUrl;

            preview.style.display =
                "block";

        }

    }

    catch (error) {

        console.error(
            "Unable to load rental:",
            error
        );

        alert(
            "Unable to load rental details."
        );

    }

}

// =========================
// IMAGE PREVIEW
// =========================

document
    .getElementById("image")
    .addEventListener(
        "change",
        function () {

            const file =
                this.files[0];

            if (!file) {

                return;

            }

            const reader =
                new FileReader();

            reader.onload =
                function (event) {

                    const preview =
                        document.getElementById(
                            "imagePreview"
                        );

                    preview.src =
                        event.target.result;

                    preview.style.display =
                        "block";

                };

            reader.readAsDataURL(file);

        }
    );

// =========================
// UPDATE RENTAL FORM
// =========================

document
    .getElementById("updateRentalForm")
    .addEventListener(
        "submit",
        updateRental
    );

// =========================
// UPDATE RENTAL
// =========================

async function updateRental(event) {

    event.preventDefault();

    const token =
        localStorage.getItem("token");

    if (!token) {

        alert(
            "Please login first."
        );

        window.location.href =
            "login.html";

        return;

    }

    // =========================
    // CREATE FORM DATA
    // =========================

    const formData =
        new FormData();

    formData.append(
        "title",
        document
            .getElementById("title")
            .value
            .trim()
    );

    formData.append(
        "description",
        document
            .getElementById("description")
            .value
            .trim()
    );

    formData.append(
        "category",
        document
            .getElementById("category")
            .value
    );

    formData.append(
        "pricePerDay",
        document
            .getElementById("pricePerDay")
            .value
    );

    formData.append(
        "location",
        document
            .getElementById("location")
            .value
            .trim()
    );

    formData.append(
        "available",
        document
            .getElementById("available")
            .value
    );

    // =========================
    // NEW IMAGE OPTIONAL
    // =========================

    const image =
        document
            .getElementById("image")
            .files[0];

    if (image) {

        formData.append(
            "image",
            image
        );

    }

    try {

        showLoading();

        const response =
            await fetch(

                API_BASE_URL +
                "/rental-items/" +
                rentalId,

                {

                    method: "PUT",

                    headers: {

                        "Authorization":
                            "Bearer " + token

                    },

                    body: formData

                }

            );

        const result =
            await response.json();

        if (!response.ok) {

            alert(
                result.message ||
                "Unable to update rental."
            );

            return;

        }

        if (result.success) {

            alert(
                "Rental Updated Successfully."
            );

            window.location.href =
                "my-rentals.html";

            return;

        }

        alert(
            result.message ||
            "Unable to update rental."
        );

    }

    catch (error) {

        console.error(
            "Unable to update rental:",
            error
        );

        alert(
            "Unable to update rental."
        );

    }

    finally {

        hideLoading();

    }

}