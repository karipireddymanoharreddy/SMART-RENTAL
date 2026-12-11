// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    loadProfile();

});

// =========================
// LOAD PROFILE
// =========================

async function loadProfile() {

    const result =
        await apiGet("/users/profile");

    if (!result.success) {

        alert(result.message);

        return;

    }

    const profile = result.data;

    document.getElementById("name").value =
        profile.name;

    document.getElementById("email").value =
        profile.email;

    document.getElementById("phone").value =
        profile.phone;

}

// =========================
// UPDATE PROFILE
// =========================

document
    .getElementById("profileForm")
    .addEventListener("submit", updateProfile);

async function updateProfile(event) {

    event.preventDefault();

    const request = {

        name:
            document.getElementById("name").value,

        phone:
            document.getElementById("phone").value

    };

    const result =
        await apiPut(
            "/users/profile",
            request
        );

    if (result.success) {

        alert("Profile Updated Successfully.");

        loadProfile();

    }

    else {

        alert(result.message);

    }

}

// =========================
// CHANGE PASSWORD
// =========================

document
    .getElementById("passwordForm")
    .addEventListener("submit", changePassword);

async function changePassword(event) {

    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const request = {

        currentPassword,

        newPassword

    };

    const result =
        await apiPut(
            "/users/change-password",
            request
        );

    if (result.success) {

        alert("Password Changed Successfully.");

        document.getElementById("passwordForm").reset();

    }

    else {

        alert(result.message);

    }

}