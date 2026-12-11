// =========================
// GET JWT TOKEN
// =========================
function getToken() {
    return localStorage.getItem("token");
}

// =========================
// COMMON HEADERS
// =========================
function getHeaders(body = null) {

    const headers = {};

    // Don't set Content-Type for FormData
    if (!(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const token = getToken();

    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }

    return headers;
}

// =========================
// SHOW LOADING
// =========================
function showLoading() {

    const overlay = document.getElementById("loadingOverlay");

    if (overlay) {
        overlay.style.display = "flex";
    }
}

// =========================
// HIDE LOADING
// =========================
function hideLoading() {

    const overlay = document.getElementById("loadingOverlay");

    if (overlay) {
        overlay.style.display = "none";
    }
}

// =========================
// PARSE RESPONSE
// =========================
async function parseResponse(response) {

    // Auto logout if JWT expired
    if (response.status === 401) {

        localStorage.removeItem("token");

        alert("Your session has expired. Please login again.");

        const isInsidePages = window.location.pathname.includes("/pages/");
        window.location.href = isInsidePages ? "login.html" : "pages/login.html";

        return null;
    }

    const text = await response.text();

    if (!text) {
        return {};
    }

    try {
        return JSON.parse(text);
    } catch (error) {

        console.error("Invalid JSON Response");

        return {
            success: false,
            message: "Invalid server response."
        };
    }
}

// =========================
// COMMON REQUEST
// =========================
async function request(url, options = {}) {

    showLoading();

    try {

        const response = await fetch(
            API_BASE_URL + url,
            options
        );

        return await parseResponse(response);

    } catch (error) {

        console.error("Network Error:", error);

        return {
            success: false,
            message: "Unable to connect to server."
        };

    } finally {

        hideLoading();

    }
}

// =========================
// GET
// =========================
async function apiGet(url) {

    return request(url, {
        method: "GET",
        headers: getHeaders()
    });

}

// =========================
// POST
// =========================
async function apiPost(url, body) {

    return request(url, {
        method: "POST",
        headers: getHeaders(body),
        body: body instanceof FormData
                ? body
                : JSON.stringify(body)
    });

}

// =========================
// PUT
// =========================
async function apiPut(url, body) {

    return request(url, {
        method: "PUT",
        headers: getHeaders(body),
        body: body instanceof FormData
                ? body
                : JSON.stringify(body)
    });

}

// =========================
// PATCH
// =========================
async function apiPatch(url, body) {

    return request(url, {
        method: "PATCH",
        headers: getHeaders(body),
        body: body instanceof FormData
                ? body
                : JSON.stringify(body)
    });

}

// =========================
// DELETE
// =========================
async function apiDelete(url) {

    return request(url, {
        method: "DELETE",
        headers: getHeaders()
    });

}