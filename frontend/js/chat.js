// =====================================================
// URL PARAMETERS
// =====================================================

const params =
    new URLSearchParams(window.location.search);

const bookingId =
    params.get("bookingId");

console.log("=================================");
console.log("Current URL:", window.location.href);
console.log("Search:", window.location.search);
console.log("Booking ID:", bookingId);
console.log("=================================");


// =====================================================
// VALIDATE BOOKING ID
// =====================================================

if (!bookingId) {

    alert("Booking ID not found.");

    window.location.href =
        "my-bookings.html";

    throw new Error("Booking ID missing.");
}


// =====================================================
// JWT TOKEN
// =====================================================

const token =
    localStorage.getItem("token");


// =====================================================
// HTML ELEMENTS
// =====================================================

const chatTitle =
    document.getElementById("chatTitle");

const chatAvatar =
    document.getElementById("chatAvatar");

const connectionStatus =
    document.getElementById("connectionStatus");

const chatMessages =
    document.getElementById("chatMessages");

const loadingMessages =
    document.getElementById("loadingMessages");

const chatError =
    document.getElementById("chatError");

const messageForm =
    document.getElementById("messageForm");

const messageInput =
    document.getElementById("messageInput");

const sendMessageBtn =
    document.getElementById("sendMessageBtn");

const backBtn =
    document.getElementById("backBtn");

const emojiBtn =
    document.getElementById("emojiBtn");


// =====================================================
// STOMP CLIENT
// =====================================================

let stompClient = null;


// =====================================================
// CURRENT USER (NAME)
// =====================================================

function getCurrentUserName() {

    return (

        localStorage.getItem("name") ||

        localStorage.getItem("userName") ||

        localStorage.getItem("username") ||

        localStorage.getItem("currentUserName") ||

        ""

    ).trim();

}


const currentUserName =
    getCurrentUserName();

console.log(
    "Current logged-in user:",
    currentUserName
);


// =====================================================
// CURRENT USER ID
// =====================================================

const currentUserId =
    Number(localStorage.getItem("userId"));

console.log("Current User ID:", currentUserId);

console.log("CURRENT USER ID =", currentUserId);


// =====================================================
// BACK BUTTON
// =====================================================

backBtn.addEventListener(
    "click",
    () => {

        window.history.back();

    }
);


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHtml(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;

}


// =====================================================
// FORMAT TIME
// =====================================================

function formatTime(dateValue) {

    if (!dateValue) {

        return "";

    }

    const date =
        new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return "";

    }

    return date.toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


// =====================================================
// FORMAT MESSAGE TIME
// =====================================================

function formatMessageTime(sentAt) {

    if (!sentAt) {

        return "";

    }

    return new Date(sentAt).toLocaleString(
        [],
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


// =====================================================
// FORMAT DATE
// =====================================================

function formatDate(dateValue) {

    const date =
        new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return "";

    }

    return date.toLocaleDateString(
        [],
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

}


// =====================================================
// ADD DATE SEPARATOR
// =====================================================

let lastDisplayedDate = null;


function addDateSeparator(dateValue) {

    const dateText =
        formatDate(dateValue);

    if (!dateText) {

        return;

    }

    if (lastDisplayedDate === dateText) {

        return;

    }

    lastDisplayedDate =
        dateText;

    const separator =
        document.createElement("div");

    separator.className =
        "date-separator";

    separator.innerHTML = `

        <span>

            ${escapeHtml(dateText)}

        </span>

    `;

    chatMessages.appendChild(
        separator
    );

}


// =====================================================
// DISPLAY MESSAGE
// =====================================================

function displayMessage(message) {

    const messageRow =
        document.createElement("div");

    const messageBubble =
        document.createElement("div");

    // =========================
    // CHECK WHO SENT MESSAGE
    // =========================

    const senderId = Number(message.senderId);

    const isMine = senderId === currentUserId;

    console.log(
        "MESSAGE:",
        message.senderName,
        "senderId:",
        senderId,
        "currentUserId:",
        currentUserId,
        "isMine:",
        isMine
    );

    // =========================
    // ADD CSS CLASSES
    // =========================

    messageRow.classList.add("message-row");

    messageBubble.classList.add("message-bubble");

    if (isMine) {

        messageRow.classList.add("sent");

    } else {

        messageRow.classList.add("received");

    }

    // =========================
    // MESSAGE CONTENT
    // =========================

    messageBubble.innerHTML = `

        <div class="message-sender">

            ${escapeHtml(message.senderName)}

        </div>

        <div class="message-text">

            ${escapeHtml(message.message)}

        </div>

        <div class="message-time">

            ${formatMessageTime(message.sentAt)}

        </div>

    `;

    messageRow.appendChild(messageBubble);

    chatMessages.appendChild(messageRow);

    // =========================
    // SCROLL TO BOTTOM
    // =========================

    chatMessages.scrollTop =
        chatMessages.scrollHeight;
}


// =====================================================
// LOAD CHAT HISTORY
// =====================================================

async function loadMessages() {

    console.log(
        "Loading messages for booking:",
        bookingId
    );


    try {

        const response =
            await fetch(

                BASE_URL +
                "/bookings/" +
                bookingId +
                "/messages",

                {

                    method: "GET",

                    headers: {

                        "Authorization":
                            "Bearer " + token,

                        "Content-Type":
                            "application/json"

                    }

                }

            );


        // ---------------------------------------------
        // Check HTTP response
        // ---------------------------------------------

        if (!response.ok) {

            throw new Error(
                "HTTP " + response.status
            );

        }


        const result =
            await response.json();


        console.log(
            "Chat history:",
            result
        );


        if (!result.success) {

            showError(
                result.message ||
                "Unable to load messages."
            );

            return;

        }


        // ---------------------------------------------
        // Remove loading
        // ---------------------------------------------

        if (loadingMessages) {

            loadingMessages.remove();

        }


        // ---------------------------------------------
        // Clear old messages
        // ---------------------------------------------

        lastDisplayedDate =
            null;


        // ---------------------------------------------
        // Display messages
        // ---------------------------------------------

        if (
            result.data &&
            result.data.length > 0
        ) {

            result.data.forEach(
                displayMessage
            );

        } else {

            showEmptyChat();

        }


    }
    catch (error) {

        console.error(
            "Chat history error:",
            error
        );


        showError(
            "Unable to load chat history."
        );

    }

}


// =====================================================
// EMPTY CHAT
// =====================================================

function showEmptyChat() {

    if (loadingMessages) {

        loadingMessages.remove();

    }


    const empty =
        document.createElement("div");

    empty.className =
        "loading-messages";

    empty.textContent =
        "No messages yet. Start the conversation!";


    chatMessages.appendChild(
        empty
    );

}


// =====================================================
// SHOW ERROR
// =====================================================

function showError(message) {

    if (!chatError) {

        return;

    }


    chatError.hidden =
        false;

    chatError.textContent =
        message;

}


// =====================================================
// CONNECT WEBSOCKET
// =====================================================

function connectWebSocket() {

    if (!token) {

        showError(
            "You are not logged in. Please login again."
        );

        return;

    }


    console.log(
        "Connecting WebSocket..."
    );


    const wsBaseUrl = (typeof SERVER_URL !== "undefined" && SERVER_URL) ? SERVER_URL : "http://localhost:8080";
    const brokerEndpoint = wsBaseUrl.replace(/^http/, "ws") + "/ws";

    stompClient =
        new StompJs.Client({

            brokerURL:
                brokerEndpoint,

            connectHeaders: {

                Authorization:
                    "Bearer " + token

            },


            reconnectDelay:
                5000,


            debug:
                (message) => {

                    console.log(
                        "STOMP:",
                        message
                    );

                },


            onConnect:
                () => {

                    console.log(
                        "✅ WebSocket Connected"
                    );


                    connectionStatus.textContent =
                        "Connected";


                    sendMessageBtn.disabled =
                        false;


                    // ---------------------------------
                    // Subscribe
                    // ---------------------------------

                    stompClient.subscribe(

                        "/topic/bookings/" +
                        bookingId,

                        (message) => {

                            console.log(
                                "📩 New message:",
                                message.body
                            );


                            try {

                                const chatMessage =
                                    JSON.parse(
                                        message.body
                                    );


                                displayMessage(
                                    chatMessage
                                );

                            }
                            catch (error) {

                                console.error(
                                    "Message parsing error:",
                                    error
                                );

                            }

                        }

                    );


                    console.log(
                        "Subscribed to booking:",
                        bookingId
                    );

                },


            onStompError:
                (frame) => {

                    console.error(
                        "STOMP error:",
                        frame
                    );


                    connectionStatus.textContent =
                        "Connection Error";


                    sendMessageBtn.disabled =
                        true;

                },


            onWebSocketError:
                (error) => {

                    console.error(
                        "WebSocket error:",
                        error
                    );


                    connectionStatus.textContent =
                        "Connection Failed";


                    sendMessageBtn.disabled =
                        true;

                },


            onWebSocketClose:
                () => {

                    console.log(
                        "WebSocket closed"
                    );


                    connectionStatus.textContent =
                        "Disconnected";


                    sendMessageBtn.disabled =
                        true;

                }

        });


    stompClient.activate();

}


// =====================================================
// SEND MESSAGE
// =====================================================

messageForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const message =
            messageInput.value.trim();


        if (!message) {

            return;

        }


        // ---------------------------------------------
        // Check WebSocket
        // ---------------------------------------------

        if (
            !stompClient ||
            !stompClient.connected
        ) {

            alert(
                "Chat is not connected. Please wait a moment."
            );

            return;

        }


        // ---------------------------------------------
        // Send
        // ---------------------------------------------

        stompClient.publish({

            destination:
                "/app/chat.send",

            body:
                JSON.stringify({

                    bookingId:
                        Number(bookingId),

                    message:
                        message

                })

        });


        // ---------------------------------------------
        // Clear input
        // ---------------------------------------------

        messageInput.value =
            "";

        messageInput.focus();

    }
);


// =====================================================
// EMOJI BUTTON
// =====================================================

emojiBtn.addEventListener(
    "click",
    () => {

        const emojis = [
            "😊",
            "😂",
            "❤️",
            "👍",
            "🙏",
            "😄",
            "😎",
            "🎉"
        ];


        const emoji =
            emojis[
                Math.floor(
                    Math.random() *
                    emojis.length
                )
            ];


        messageInput.value +=
            emoji;


        messageInput.focus();

    }
);


// =====================================================
// ENTER KEY
// =====================================================

messageInput.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            messageForm.requestSubmit();

        }

    }
);


// =====================================================
// INITIAL LOAD
// =====================================================

loadMessages();

connectWebSocket();