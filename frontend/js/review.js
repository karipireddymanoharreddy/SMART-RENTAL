
// =========================
// GET BOOKING ID
// =========================

const params =
    new URLSearchParams(window.location.search);

const bookingId =
    params.get("bookingId");

document.getElementById("bookingInfo")
    .textContent =
    "Booking ID : " + bookingId;

// =========================
// SUBMIT REVIEW
// =========================

async function submitReview() {

    const token =
        localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        return;

    }

    const rating =
        Number(document.getElementById("rating").value);

    const comment =
        document.getElementById("comment").value.trim();

    if (comment === "") {

        alert("Please enter your review.");

        return;

    }

    try {

        const response = await fetch(

            BASE_URL + "/reviews/" + bookingId,

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json",

                    "Authorization": "Bearer " + token

                },

                body: JSON.stringify({

                    rating,

                    comment

                })

            }

        );

        const result =
            await response.json();

        if (result.success) {

            alert("Review submitted successfully.");

            window.location.href =
                "my-bookings.html";

        }

        else {

            alert(result.message);

        }

    }

    catch (error) {

        console.error(error);

        alert("Unable to submit review.");

    }

}

document
    .getElementById("submitReviewBtn")
    .addEventListener(
        "click",
        submitReview
    );