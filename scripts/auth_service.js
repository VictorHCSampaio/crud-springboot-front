const AUTH_KEY = "auth";
const AUTH_2FA_KEY = "auth_2fa";
const AUTH_ROLE_KEY = "auth_role";

async function get2FASetup() {
    return apiFetch(`/auth/2fa/setup`, {
        method: "POST"
    });
}

async function verify2FA(code) {
    return apiFetch(`/auth/2fa/verify`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ code: Number(code) })
    });
}

async function signout() {
    return apiFetch(`/auth/signout`, {
        method: "POST"
    });
}

async function fetchMe() {
    const response = await apiFetch(`/auth/me`, {
        method: "GET"
    });
    if (!response.ok) {
        return null;
    }
    return response.json();
}

async function refreshAuthProfile() {
    const me = await fetchMe();
    if (me && me.role) {
        localStorage.setItem(AUTH_ROLE_KEY, me.role);
    }
    return me;
}

function hasPrimaryAuth() {
    return localStorage.getItem(AUTH_KEY) === "true";
}

function hasFullAuth() {
    return localStorage.getItem(AUTH_2FA_KEY) === "true";
}

function isAdmin() {
    return localStorage.getItem(AUTH_ROLE_KEY) === "ADMIN";
}

function markFullAuth() {
    localStorage.setItem(AUTH_2FA_KEY, "true");
}

function clearAuthState() {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(AUTH_2FA_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
}

function getPostAuthRedirect(defaultPath = "loja.html") {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    if (redirect && !redirect.startsWith("http") && !redirect.includes("://")) {
        return redirect;
    }
    return defaultPath;
}

function requireFullAuth(redirectBack) {
    if (!hasPrimaryAuth()) {
        const target = redirectBack || window.location.pathname.split("/").pop() || "loja.html";
        window.location.href = `login.html?redirect=${encodeURIComponent(target)}`;
        return false;
    }

    if (!hasFullAuth()) {
        const target = redirectBack || window.location.pathname.split("/").pop() || "loja.html";
        window.location.href = `2fa.html?redirect=${encodeURIComponent(target)}`;
        return false;
    }

    return true;
}

async function requireAdmin() {
    if (!requireFullAuth("index.html")) {
        return false;
    }

    const me = await refreshAuthProfile();
    if (!me || me.role !== "ADMIN") {
        window.location.href = "loja.html";
        return false;
    }
    return true;
}

async function deleteOwnAccount() {
    return apiFetch(`/auth/me`, {
        method: "DELETE"
    });
}
