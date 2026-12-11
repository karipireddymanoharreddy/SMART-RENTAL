// =========================
// LOAD USERS
// =========================

window.onload = loadUsers;

async function loadUsers() {

    const token = localStorage.getItem("token");

    if (!token) {

        window.location.href = "login.html";
        return;

    }

    const tbody =
        document.getElementById("userTableBody");

    tbody.innerHTML =
        "<tr><td colspan='4'>Loading...</td></tr>";

    try {

        const response = await fetch(

            API_BASE_URL + "/admin/users",

            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }

        );

        // =========================
        // UNAUTHORIZED
        // =========================

        if (response.status === 401) {

            alert("Session expired. Please login again.");

            localStorage.removeItem("token");

            window.location.href = "login.html";

            return;

        }

        // =========================
        // FORBIDDEN
        // =========================

        if (response.status === 403) {

            alert("Access denied.");

            return;

        }

        if (!response.ok) {

            throw new Error("Unable to load users.");

        }

        const result = await response.json();

        tbody.innerHTML = "";

        const userList = result.data && Array.isArray(result.data.content)
            ? result.data.content
            : (Array.isArray(result.data) ? result.data : []);

        if (!result.success || userList.length === 0) {

            tbody.innerHTML =
                "<tr><td colspan='5'>No users found.</td></tr>";

            return;

        }

        userList.forEach(user => {

            tbody.innerHTML += `

                <tr>

                    <td>${user.id}</td>

                    <td>${user.name || "—"}</td>

                    <td>${user.email}</td>

                    <td>${user.role}</td>

                    <td>
                        <button class="delete-btn" onclick="deleteUser(${user.id})">
                            Delete
                        </button>
                    </td>

                </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        tbody.innerHTML =
            "<tr><td colspan='5'>Failed to load users.</td></tr>";

        alert(error.message);

    }

}

// =========================
// DELETE USER
// =========================
async function deleteUser(id) {

    if (!confirm("Are you sure you want to delete this user? All their rentals, bookings and data will also be deleted.")) {
        return;
    }

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(
            API_BASE_URL + "/admin/users/" + id,
            {
                method: "DELETE",
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        const result = await response.json();

        alert(result.message || "User deleted.");

        loadUsers();

    } catch (error) {

        console.error("Delete user error:", error);

        alert("Failed to delete user.");

    }

}