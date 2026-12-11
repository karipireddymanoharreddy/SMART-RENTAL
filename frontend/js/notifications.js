


// =========================
// LOAD NOTIFICATIONS
// =========================

async function loadNotifications() {

    const token = localStorage.getItem("token");

    if (!token) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;

    }

    try {

        const response = await fetch(

            BASE_URL + "/notifications",

            {

                headers: {

                    "Authorization": "Bearer " + token

                }

            }

        );

        const result = await response.json();

        const container =
            document.getElementById("notificationContainer");

        container.innerHTML = "";

        if (result.data.length === 0) {

            container.innerHTML = `

                <h3>

                    No notifications found.

                </h3>

            `;

            return;

        }

        result.data.forEach(notification => {

            container.innerHTML += `

                <div class="notification-card ${notification.isRead ? "read" : "unread"}"

                     onclick="markAsRead(${notification.id})">

                    <h3>

                        ${notification.title}

                    </h3>

                    <p>

                        ${notification.message}

                    </p>

                    <small>

                        ${new Date(notification.createdAt).toLocaleString()}

                    </small>

                </div>

            `;

        });

    }

    catch (error) {

        console.error(error);

        alert("Unable to load notifications.");

    }

}

loadNotifications();

// =========================
// MARK NOTIFICATION AS READ
// =========================

async function markAsRead(notificationId) {

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(

            BASE_URL +
            "/notifications/" +
            notificationId +
            "/read",

            {

                method: "PATCH",

                headers: {

                    "Authorization": "Bearer " + token

                }

            }

        );

        const result = await response.json();

        if (result.success) {

            loadNotifications();

            loadNotificationCount();

        }

    }

    catch (error) {

        console.error(error);

    }

}

// =========================
// MARK ALL NOTIFICATIONS AS READ
// =========================

async function markAllAsRead() {

    const token =
        localStorage.getItem("token");

    try {

        const response = await fetch(

            BASE_URL + "/notifications/read-all",

            {

                method: "PATCH",

                headers: {

                    "Authorization": "Bearer " + token

                }

            }

        );

        const result = await response.json();

        if (result.success) {

            loadNotifications();

            loadNotificationCount();

        }

    }

    catch (error) {

        console.error(error);

        alert("Unable to mark all notifications as read.");

    }

}

document
    .getElementById("markAllBtn")
    .addEventListener(
        "click",
        markAllAsRead
    );

// =========================
// CONNECT TO WEBSOCKET
// =========================

function connectWebSocket() {

    const token =
        localStorage.getItem("token");

    if (!token) {

        return;

    }

    // Get logged-in user email from JWT
    const payload =
        JSON.parse(atob(token.split(".")[1]));

    const email =
        payload.sub;

    const socket =
        new SockJS(
            "http://localhost:8080/ws"
        );

    const stompClient =
        Stomp.over(socket);

    stompClient.connect(
        {},
        function () {

            console.log("WebSocket Connected");

            // NOTE:
            // Replace USER_ID with your actual logged-in user's ID.
            // We'll improve this in the next step.
        }
    );

}