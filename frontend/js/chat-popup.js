// ================================================================
// CHAT POPUP — js/chat-popup.js
// WhatsApp-style floating chat: people list → conversation view
// Requires: config.js (BASE_URL, SERVER_URL), StompJs (global)
// ================================================================

(function () {

    // ============================
    // STATE
    // ============================

    let popupOpen = false;
    let currentBookingId = null;
    let currentOtherName = null;
    let stompClient = null;
    let stompSubscription = null;
    let currentUserId = null;
    let lastDateShown = null;

    // ============================
    // AUTH HELPERS
    // ============================

    function getToken() {
        return localStorage.getItem("token");
    }

    function isLoggedIn() {
        return !!getToken();
    }

    function decodePayload() {
        const t = getToken();
        if (!t) return null;
        try { return JSON.parse(atob(t.split(".")[1])); }
        catch { return null; }
    }

    // ============================
    // ELEMENTS
    // ============================

    const fab = document.getElementById("chatFab");
    const fabBadge = document.getElementById("chatFabBadge");
    const popup = document.getElementById("chatPopup");
    const peopleView = document.getElementById("chatPeopleView");
    const convView = document.getElementById("chatConvView");
    const peopleList = document.getElementById("chatPeopleList");
    const convTitle = document.getElementById("chatConvTitle");
    const convMessages = document.getElementById("chatConvMessages");
    const convForm = document.getElementById("chatConvForm");
    const convInput = document.getElementById("chatConvInput");
    const closeBtn = document.getElementById("chatPopupClose");
    const convCloseBtn = document.getElementById("chatConvClose");
    const backBtn = document.getElementById("chatBackBtn");

    // ============================
    // INIT ON DOM READY
    // ============================

    document.addEventListener("DOMContentLoaded", function () {
        if (!isLoggedIn()) return;

        const payload = decodePayload();
        if (!payload) return;

        // Get stored userId, or resolve from /api/users/me later
        currentUserId = Number(localStorage.getItem("userId")) || null;

        // Show FAB
        fab.style.display = "flex";

        // Load total unread for badge
        loadTotalUnread();

        // FAB click → open popup
        fab.addEventListener("click", openPopup);
        closeBtn.addEventListener("click", closePopup);
        convCloseBtn.addEventListener("click", closePopup);
        backBtn.addEventListener("click", showPeopleView);
        convForm.addEventListener("submit", handleSendMessage);
    });

    // ============================
    // OPEN / CLOSE POPUP
    // ============================

    function openPopup() {
        popupOpen = true;
        popup.style.display = "flex";
        showPeopleView();
    }

    function closePopup() {
        popupOpen = false;
        popup.style.display = "none";
        disconnectStomp();
        currentBookingId = null;
    }

    // ============================
    // PEOPLE VIEW
    // ============================

    function showPeopleView() {
        disconnectStomp();
        convView.style.display = "none";
        peopleView.style.display = "block";
        currentBookingId = null;
        loadPeopleList();
    }

    async function loadPeopleList() {
        peopleList.innerHTML = "<div class='chat-people-loading'>Loading chats…</div>";

        if (!isLoggedIn()) {
            peopleList.innerHTML = "<div class='chat-empty'>Please login to chat.</div>";
            return;
        }

        try {
            const res = await fetch(BASE_URL + "/chat/people", {
                headers: { Authorization: "Bearer " + getToken() }
            });
            const json = await res.json();

            if (!json.success || !json.data || json.data.length === 0) {
                peopleList.innerHTML = "<div class='chat-empty'>No chats yet.<br>Book a rental to start chatting!</div>";
                updateFabBadge(0);
                return;
            }

            let totalUnread = 0;
            let html = "";

            json.data.forEach(person => {
                totalUnread += person.unreadCount || 0;
                const initial = (person.name || "?")[0].toUpperCase();
                const timeStr = person.lastMessageTime
                    ? formatShortTime(person.lastMessageTime)
                    : "";
                const lastMsg = escapeHtml(truncate(person.lastMessage || "", 38));
                const unreadBadge = person.unreadCount > 0
                    ? `<span class='chat-person-unread'>${person.unreadCount}</span>`
                    : "";

                html += `
                    <div class="chat-person-item"
                         data-booking="${person.bookingId}"
                         data-name="${escapeAttr(person.name)}"
                         data-otherid="${person.userId}">
                        <div class="chat-person-avatar">${initial}</div>
                        <div class="chat-person-info">
                            <div class="chat-person-name">${escapeHtml(person.name)}</div>
                            <div class="chat-person-last">${lastMsg}</div>
                        </div>
                        <div class="chat-person-meta">
                            <span class="chat-person-time">${timeStr}</span>
                            ${unreadBadge}
                        </div>
                    </div>`;
            });

            peopleList.innerHTML = html;
            updateFabBadge(totalUnread);

            // Attach click handlers
            peopleList.querySelectorAll(".chat-person-item").forEach(item => {
                item.addEventListener("click", () => {
                    const bookingId = Number(item.dataset.booking);
                    const name = item.dataset.name;
                    openConversation(bookingId, name);
                });
            });

        } catch (err) {
            console.error("Chat people error:", err);
            peopleList.innerHTML = "<div class='chat-empty'>Failed to load chats.</div>";
        }
    }

    // ============================
    // CONVERSATION VIEW
    // ============================

    async function openConversation(bookingId, personName) {
        currentBookingId = bookingId;
        currentOtherName = personName;
        lastDateShown = null;

        convTitle.textContent = personName;
        convMessages.innerHTML = "<div class='chat-people-loading'>Loading…</div>";

        peopleView.style.display = "none";
        convView.style.display = "flex";

        await loadConversationHistory(bookingId);
        connectStomp(bookingId);
    }

    async function loadConversationHistory(bookingId) {
        try {
            const res = await fetch(BASE_URL + "/bookings/" + bookingId + "/messages", {
                headers: { Authorization: "Bearer " + getToken() }
            });
            const json = await res.json();

            convMessages.innerHTML = "";
            lastDateShown = null;

            if (!json.success || !json.data || json.data.length === 0) {
                convMessages.innerHTML = "<div class='chat-empty'>No messages yet. Say hi! 👋</div>";
                return;
            }

            json.data.forEach(msg => appendMessage(msg, false));
            scrollToBottom();

        } catch (err) {
            console.error("Conversation load error:", err);
            convMessages.innerHTML = "<div class='chat-empty'>Failed to load messages.</div>";
        }
    }

    function appendMessage(msg, scroll) {
        // Resolve current user id lazily from msg
        if (!currentUserId && msg.senderId) {
            // We can't reliably set it from msg; use localStorage only
        }

        const isMine = Number(msg.senderId) === Number(currentUserId);
        const dateLabel = formatDateLabel(msg.sentAt);

        // Date separator
        if (dateLabel && dateLabel !== lastDateShown) {
            lastDateShown = dateLabel;
            const sep = document.createElement("div");
            sep.className = "chat-date-sep";
            sep.textContent = dateLabel;
            convMessages.appendChild(sep);
        }

        const row = document.createElement("div");
        row.className = "chat-bubble-row " + (isMine ? "mine" : "theirs");

        const timeStr = msg.sentAt
            ? new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";

        row.innerHTML = `
            <div class="chat-bubble">${escapeHtml(msg.message)}</div>
            <span class="chat-bubble-time">${timeStr}</span>
        `;
        convMessages.appendChild(row);

        if (scroll) scrollToBottom();
    }

    function scrollToBottom() {
        convMessages.scrollTop = convMessages.scrollHeight;
    }

    // ============================
    // SEND MESSAGE
    // ============================

    function handleSendMessage(e) {
        e.preventDefault();
        const text = convInput.value.trim();
        if (!text || !currentBookingId) return;

        if (!stompClient || !stompClient.connected) {
            alert("Chat not connected. Please wait a moment.");
            return;
        }

        stompClient.publish({
            destination: "/app/chat.send",
            body: JSON.stringify({
                bookingId: currentBookingId,
                message: text
            })
        });

        convInput.value = "";
    }

    // ============================
    // WEBSOCKET (STOMP)
    // ============================

    function connectStomp(bookingId) {
        if (stompClient && stompClient.connected) {
            subscribeToBooking(bookingId);
            return;
        }

        const wsUrl = (typeof SERVER_URL !== "undefined" ? SERVER_URL : "http://localhost:8080");

        stompClient = new StompJs.Client({
            brokerURL: wsUrl.replace(/^http/, "ws") + "/ws",
            connectHeaders: { Authorization: "Bearer " + getToken() },
            reconnectDelay: 5000,
            debug: () => { },

            onConnect: () => {
                subscribeToBooking(bookingId);
            },

            onStompError: (frame) => {
                console.error("STOMP error:", frame);
            }
        });

        stompClient.activate();
    }

    function subscribeToBooking(bookingId) {
        if (stompSubscription) {
            stompSubscription.unsubscribe();
        }
        stompSubscription = stompClient.subscribe(
            "/topic/bookings/" + bookingId,
            (frame) => {
                try {
                    const msg = JSON.parse(frame.body);
                    // Avoid duplicating the message the sender just appended optimistically
                    // (server broadcasts to everyone including sender)
                    appendMessage(msg, true);
                    // Update badge count in people list
                    loadTotalUnread();
                } catch (err) {
                    console.error("WS message parse error:", err);
                }
            }
        );
    }

    function disconnectStomp() {
        if (stompSubscription) {
            try { stompSubscription.unsubscribe(); } catch (_) { }
            stompSubscription = null;
        }
        if (stompClient) {
            try { stompClient.deactivate(); } catch (_) { }
            stompClient = null;
        }
    }

    // ============================
    // UNREAD BADGE
    // ============================

    async function loadTotalUnread() {
        if (!isLoggedIn()) return;
        try {
            const res = await fetch(BASE_URL + "/chat/people", {
                headers: { Authorization: "Bearer " + getToken() }
            });
            const json = await res.json();
            if (json.success && json.data) {
                const total = json.data.reduce((sum, p) => sum + (p.unreadCount || 0), 0);
                updateFabBadge(total);
            }
        } catch (_) { }
    }

    function updateFabBadge(count) {
        if (count > 0) {
            fabBadge.textContent = count > 99 ? "99+" : count;
            fabBadge.style.display = "flex";
        } else {
            fabBadge.style.display = "none";
        }
    }

    // ============================
    // HELPERS
    // ============================

    function escapeHtml(str) {
        const d = document.createElement("div");
        d.textContent = str ?? "";
        return d.innerHTML;
    }

    function escapeAttr(str) {
        return (str || "").replace(/"/g, "&quot;");
    }

    function truncate(str, max) {
        return str.length > max ? str.slice(0, max) + "…" : str;
    }

    function formatShortTime(iso) {
        if (!iso) return "";
        const d = new Date(iso);
        const now = new Date();
        const todayStr = now.toDateString();
        if (d.toDateString() === todayStr) {
            return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }
        // Yesterday
        const yest = new Date(now);
        yest.setDate(yest.getDate() - 1);
        if (d.toDateString() === yest.toDateString()) return "Yesterday";
        // Older
        return d.toLocaleDateString([], { day: "2-digit", month: "short" });
    }

    function formatDateLabel(iso) {
        if (!iso) return null;
        const d = new Date(iso);
        const now = new Date();
        if (d.toDateString() === now.toDateString()) return "Today";
        const yest = new Date(now);
        yest.setDate(yest.getDate() - 1);
        if (d.toDateString() === yest.toDateString()) return "Yesterday";
        return d.toLocaleDateString([], { day: "2-digit", month: "long", year: "numeric" });
    }

})();
