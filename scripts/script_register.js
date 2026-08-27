const REGISTER_URL = `/auth/register`;

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    registerMessage.textContent = "";
    registerMessage.classList.remove("success-message");

    const nome = document.getElementById("nome").value.trim();
    const username = document.getElementById("usuario").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("senha").value;
    const aceitePrivacidade = document.getElementById("aceitePrivacidade").checked;

    if (!aceitePrivacidade) {
        registerMessage.textContent = "É necessário aceitar a Política de Privacidade.";
        return;
    }

    const payload = { nome, username, email, password, aceitePrivacidade };

    try {
        const response = await apiFetch(REGISTER_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            if (response.status === 400 || response.status === 409) {
                registerMessage.textContent = "Dados inválidos, consentimento ausente ou usuário já cadastrado.";
                return;
            }
            registerMessage.textContent = "Não foi possível concluir o cadastro agora.";
            return;
        }

        window.location.href = "login.html?registered=true";
    } catch (error) {
        registerMessage.textContent = "Backend indisponível. Inicie a API e tente novamente.";
    }
});
