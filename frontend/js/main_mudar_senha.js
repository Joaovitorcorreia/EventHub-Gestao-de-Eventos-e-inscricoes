import { api } from "./api.js";

document.addEventListener('DOMContentLoaded', () => {
    const formEsqueciSenha = document.getElementById('formEsqueciSenha');
    if (formEsqueciSenha) {
        formEsqueciSenha.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('email-recuperacao').value;
            const divRes = document.getElementById('resultadoEsqueciSenha');

            try {
                const data = await api.esqueciSenha(email);
                divRes.textContent = data.message;
                divRes.style.color = "green";
            } catch (error) {
                divRes.textContent = `Erro: ${error.message || "Erro ao processar solicitação."}`;
                divRes.style.color = "red";
            }
        });
    };
});
