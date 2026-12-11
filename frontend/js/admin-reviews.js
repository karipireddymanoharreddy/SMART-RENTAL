window.onload = loadReviews;

// =========================
// LOAD ALL REVIEWS
// =========================
async function loadReviews() {

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/reviews",

            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }

        );

        const result = await response.json();

        const tbody =
            document.getElementById("reviewTableBody");

        tbody.innerHTML = "";

        result.data.forEach(review => {

            tbody.innerHTML += `

            <tr>

                <td>${review.id}</td>

                <td>${review.rentalTitle}</td>

                <td>${review.reviewerName}</td>

                <td>${review.rating} ⭐</td>

                <td>${review.comment}</td>

                <td>${review.createdAt}</td>

                <td>

                    <button
                        class="delete-btn"
                        onclick="deleteReview(${review.id})">

                        Delete

                    </button>

                </td>

            </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load reviews.");

    }

}

// =========================
// DELETE REVIEW
// =========================
async function deleteReview(id) {

    if (!confirm("Delete this review?")) {

        return;

    }

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/reviews/" + id,

            {
                method: "DELETE",

                headers: {
                    Authorization: "Bearer " + token
                }
            }

        );

        const result = await response.json();

        alert(result.message);

        loadReviews();

    }

    catch (error) {

        console.error(error);

        alert("Delete failed.");

    }

}