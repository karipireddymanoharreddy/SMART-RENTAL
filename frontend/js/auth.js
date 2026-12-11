// =========================
// LOGIN FORM
// =========================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch(

                BASE_URL + "/auth/login",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        email,

                        password

                    })

                }

            );

            const result = await response.json();

            console.log("Login response:", result);

            if (result.success) {

                // Detect response shape and extract token accordingly
                let token = null;

                if (typeof result.data === "string") {

                    // Option 1: data is the token string directly
                    token = result.data;
                    console.log("Detected Option 1 shape (data is token string)");

                } else if (result.data && typeof result.data === "object" && result.data.token) {

                    // Option 2: data is an object containing token
                    token = result.data.token;
                    console.log("Detected Option 2 shape (data.token)");

                } else {

                    console.error("Unexpected response shape for token:", result.data);

                }

                if (token) {

                    // Save JWT
                    localStorage.setItem("token", token);

                    console.log("Token stored in localStorage:", localStorage.getItem("token"));

                    alert("Login Successful!");

                    window.location.href = "../index.html";

                } else {

                    alert("Login succeeded but no token was found in the response.");

                }

            } else {

                alert(result.message);

            }

        } catch (error) {

            console.error(error);

            alert("Unable to connect to server.");

        }

    });

}


// =========================
// REGISTER FORM
// =========================
//
// NOTE: Doc 2's instructions for this section were missing their
// opening lines (form lookup, event listener, field reads, and the
// start of the fetch call). Reconstructed below based on the field
// list and success flow that WERE given. Verify the getElementById
// ids match your actual register.html form fields.

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name =
            document.getElementById("name").value;

        const email =
            document.getElementById("registerEmail").value;

        const phone =
            document.getElementById("phone").value;

        const password =
            document.getElementById("registerPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const dateOfBirth =
            document.getElementById("dateOfBirth").value;

        const city =
            document.getElementById("city").value;

        const termsAccepted =
            document.getElementById("termsAccepted").checked;

        const privacyPolicyAccepted =
            document.getElementById("privacyPolicyAccepted").checked;

        try {

            const response = await fetch(

                BASE_URL + "/auth/register",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        name,
                        email,
                        phone,
                        password,
                        confirmPassword,
                        dateOfBirth,
                        city,
                        termsAccepted,
                        privacyPolicyAccepted

                    })

                }

            );

            const result =
                await response.json();

            console.log(
                "Registration response:",
                result
            );

            // =========================
            // SUCCESS
            // =========================

            if (response.ok && result.success) {

                // Save email temporarily
                // for the verification page.

                sessionStorage.setItem(
                    "verificationEmail",
                    email
                );

                alert(
                    "Registration successful. " +
                    "A verification OTP has been sent to your email."
                );

                // Go to verification page

                window.location.href =
                    "verify-account.html";

                return;
            }

            // =========================
            // ERROR
            // =========================

            alert(
                result.message ||
                "Registration failed."
            );

        } catch (error) {

            console.error(
                "Registration error:",
                error
            );

            alert(
                "Unable to connect to server."
            );
        }

    });

}


// =========================
// EMAIL VERIFICATION (OTP)
// =========================
//
// ASSUMPTIONS (verify against your actual verify-account.html / backend):
//   - form id:              verifyAccountForm
//   - OTP input id:         otp
//   - email input id:       verificationEmailInput  (per Step 7.4)
//   - resend button id:     resendEmailOtpButton
//   - verify endpoint:      /auth/verify-email
//   - resend endpoint:      /auth/resend-otp
//   - resend cooldown:      30 seconds
// If any of these differ from your real markup/API, send them over
// and this section can be corrected to match exactly.

const verificationEmailInput =
    document.getElementById("verificationEmailInput");

// Pre-fill the email field from what register.html saved,
// so the user doesn't have to retype it.
const savedVerificationEmail =
    sessionStorage.getItem(
        "verificationEmail"
    );

if (savedVerificationEmail) {

    verificationEmailInput.value =
        savedVerificationEmail;

}

const verifyAccountForm =
    document.getElementById("verifyAccountForm");

if (verifyAccountForm) {

    verifyAccountForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Step 7.4: read the (possibly edited) email from the input
        // instead of trusting sessionStorage directly.
        const verificationEmail =
            verificationEmailInput.value.trim();

        const otp =
            document.getElementById("otp").value.trim();

        try {

            const response = await fetch(

                BASE_URL + "/auth/verify-email",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        email: verificationEmail,
                        otp: otp

                    })

                }

            );

            const result = await response.json();

            console.log("Verification response:", result);

            if (response.ok && result.success) {

                sessionStorage.removeItem("verificationEmail");

                alert(
                    result.message ||
                    "Account verified successfully."
                );

                window.location.href = "login.html";

            } else {

                alert(
                    result.message ||
                    "Verification failed. Please check the code and try again."
                );

            }

        } catch (error) {

            console.error("Verification error:", error);

            alert("Unable to connect to server.");

        }

    });

}


// =========================
// RESEND OTP
// =========================

const resendEmailOtpButton =
    document.getElementById("resendEmailOtpButton");

let resendCooldownActive = false;

if (resendEmailOtpButton) {

    resendEmailOtpButton.addEventListener("click", async function () {

        if (resendCooldownActive) {

            return;

        }

        // Step 7.5: use the (possibly edited) email from the input
        const verificationEmail =
            verificationEmailInput.value.trim();

        if (!verificationEmail) {

            alert("Please enter your email before requesting a new code.");

            return;

        }

        try {

            const response = await fetch(

                BASE_URL + "/auth/resend-otp",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        email: verificationEmail

                    })

                }

            );

            const result = await response.json();

            console.log("Resend OTP response:", result);

            if (response.ok && result.success) {

                alert(
                    result.message ||
                    "A new verification code has been sent."
                );

                startResendCooldown(30);

            } else {

                alert(
                    result.message ||
                    "Unable to resend the verification code."
                );

            }

        } catch (error) {

            console.error("Resend OTP error:", error);

            alert("Unable to connect to server.");

        }

    });

}

function startResendCooldown(seconds) {

    resendCooldownActive = true;

    let remaining = seconds;

    resendEmailOtpButton.disabled = true;

    const originalText = "Resend Code";

    resendEmailOtpButton.textContent =
        `Resend Code (${remaining}s)`;

    const intervalId = setInterval(function () {

        remaining -= 1;

        if (remaining <= 0) {

            clearInterval(intervalId);

            resendCooldownActive = false;

            resendEmailOtpButton.disabled = false;

            resendEmailOtpButton.textContent = originalText;

        } else {

            resendEmailOtpButton.textContent =
                `Resend Code (${remaining}s)`;

        }

    }, 1000);

}


// =========================
// FORGOT PASSWORD
// =========================

const forgotPasswordForm =
    document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("forgotEmail").value;

        try {

            const response = await fetch(

                BASE_URL + "/auth/forgot-password",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        email

                    })

                }

            );

            const result = await response.json();

            if (result.success) {

                alert(result.message);

            } else {

                alert(result.message);

            }

        } catch (error) {

            console.error(error);

            alert("Unable to connect to server.");

        }

    });

}


// =========================
// RESET PASSWORD
// =========================

const resetPasswordForm =
    document.getElementById("resetPasswordForm");

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const token =
            document.getElementById("resetToken").value;

        const newPassword =
            document.getElementById("newPassword").value;

        try {

            const response = await fetch(

                BASE_URL + "/auth/reset-password",

                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json"

                    },

                    body: JSON.stringify({

                        token,
                        newPassword

                    })

                }

            );

            const result = await response.json();

            if (result.success) {

                alert(result.message);

                window.location.href = "login.html";

            } else {

                alert(result.message);

            }

        } catch (error) {

            console.error(error);

            alert("Unable to connect to server.");

        }

    });

}