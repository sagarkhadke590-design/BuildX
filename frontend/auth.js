const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const onboardingForm = document.getElementById("onboarding-form")

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const signupUsername = document.getElementById("signup-username")
        const signupPassword = document.getElementById("signup-password")
        const signupConfirmPassword = document.getElementById("signup-confirm-password")

        if (signupUsername.value.trim().length === 0 ||
            signupPassword.value.trim().length === 0) {
            alert("Please fill all fields");
            return;
        }

        if (signupPassword.value !== signupConfirmPassword.value) {
            alert("Passwords do not match");
            return;
        }

        try {
            const response = await fetch("/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: signupUsername.value.trim(),
                    password: signupPassword.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert("Signup successful");
            window.location.href = "login.html";

        } catch (error) {
            console.log(error);
            alert("Something went wrong");
        }
    });
}


if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;

        if (username.length === 0 || password.length === 0) {
            alert("Please fill all fields");
            return;
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
            )
            const data = await response.json();

            if (!response.ok) {
                alert(data.message)
                return
            }

            if (!data.name) {
                window.location.href = "onboarding.html"
            }
            else {
                window.location.href = "index.html"
            }
        }


        catch (error) {
            console.log(error);
            alert("Something went wrong");
        }
    });
}


if (onboardingForm) {
    onboardingForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const onboardingName = document.getElementById("onboarding-name").value.trim()
        const onboardingUsername = document.getElementById("onboarding-username").value.trim()
        const onboardingBio = document.getElementById("onboarding-bio").value.trim()


        if (onboardingUsername.length === 0 || onboardingName.length === 0) {
            alert("Name and username are required");
            return;
        }


        try {
            const response = await fetch("/api/users/onboarding", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: onboardingUsername,
                    name: onboardingName,
                    bio: onboardingBio
                })
            })

            const data = await response.json();

            if (!response.ok) {
                alert(data.message)
                return
            }

            window.location.href = "index.html"

        } catch (error) {
            console.log(error);
            alert("Something went wrong");
        }
    })
}