const AUTH_KEY = "auth";
const LOGIN_URL = `/auth/login`;

const urlParams = new URLSearchParams(window.location.search);
const redirectTarget = urlParams.get("redirect");

function postLoginPath() {
    if (redirectTarget && !redirectTarget.startsWith("http")) {
        return `2fa.html?redirect=${encodeURIComponent(redirectTarget)}`;
    }
    return "2fa.html";
}

function afterFullAuthPath() {
    if (redirectTarget && !redirectTarget.startsWith("http")) {
        return redirectTarget;
    }
    return "loja.html";
}

if (localStorage.getItem("auth_2fa") === "true") {
    window.location.href = afterFullAuthPath();
} else if (localStorage.getItem(AUTH_KEY) === "true") {
    window.location.href = postLoginPath();
}

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

if (urlParams.get("registered") === "true") {
    loginMessage.textContent = "Conta criada com sucesso. Faça login para continuar.";
    loginMessage.classList.add("success-message");
} else if (urlParams.get("reset") === "true") {
    loginMessage.textContent = "Senha resetada com sucesso. Faça login com sua nova senha.";
    loginMessage.classList.add("success-message");
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    loginMessage.textContent = "";
    loginMessage.classList.remove("success-message");

    const username = document.getElementById("usuario").value.trim();
    const password = document.getElementById("senha").value;
    const payload = { username, password };

    try {
        const response = await apiFetch(LOGIN_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                loginMessage.textContent = "Usuário ou senha inválidos.";
                return;
            }
            loginMessage.textContent = "Não foi possível autenticar no momento. Tente novamente.";
            return;
        }

        localStorage.setItem(AUTH_KEY, "true");
        localStorage.removeItem("auth_2fa");
        localStorage.removeItem("auth_role");
        window.location.href = postLoginPath();
    } catch (error) {
        loginMessage.textContent = "Backend indisponível. Inicie a API e tente novamente.";
    }
});
