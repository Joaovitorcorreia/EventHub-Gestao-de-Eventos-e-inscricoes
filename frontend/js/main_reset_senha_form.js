import { api } from "./api.js";

document.addEventListener('DOMContentLoaded', () => {
    // 1. Pega o formulário pelo ID que está no seu HTML
    const formResetarSenha = document.getElementById('formResetarSenha');

    if (formResetarSenha) {
        formResetarSenha.addEventListener('submit', async (event) => {
            event.preventDefault(); // Impede a página de recarregar

            const novaSenha = document.getElementById('nova-senha').value;
            const confirmarSenha = document.getElementById('confirmar-senha').value;
            const divResultado = document.getElementById('resultadoReset');

            // Validação básica
            if (novaSenha !== confirmarSenha) {
                divResultado.textContent = "As senhas não coincidem.";
                divResultado.style.color = "red";
                return;
            }

            // 2. Pega o e-mail e o token que vieram na URL
            const urlParams = new URLSearchParams(window.location.search);
            const email = urlParams.get('email');
            const token = urlParams.get('token');

            if (!email || !token) {
                divResultado.textContent = "Link inválido ou expirado.";
                divResultado.style.color = "red";
                return;
            }

            divResultado.textContent = "Alterando senha...";
            divResultado.style.color = "blue";

            try {
                // 3. Chama a função no api.js
                const resposta = await api.resetarSenha(email, token, novaSenha);
                
                divResultado.textContent = resposta.message;
                divResultado.style.color = "green";
                formResetarSenha.reset();

                // Opcional: Redirecionar para o login após 3 segundos
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 3000);

            } catch (error) {
                divResultado.textContent = `Erro: ${error.message}`;
                divResultado.style.color = "red";
            }
        });
    }
});