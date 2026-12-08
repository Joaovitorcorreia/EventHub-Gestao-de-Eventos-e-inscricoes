import { api } from "./api.js";
import { showFeedback } from "./feedback.js";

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
                showFeedback(divResultado, 'Senhas diferentes', 'Confira os campos e informe a mesma senha.', 'error');
                return;
            }

            // 2. Pega o e-mail e o token que vieram na URL
            const urlParams = new URLSearchParams(window.location.search);
            const email = urlParams.get('email');
            const token = urlParams.get('token');

            if (!email || !token) {
                showFeedback(divResultado, 'Link indisponível', 'Solicite um novo link de redefinição de senha.', 'error');
                return;
            }

            showFeedback(divResultado, 'Atualizando senha', 'Aguarde enquanto protegemos sua conta.', 'loading');

            try {
                await api.resetarSenha(email, token, novaSenha);
                
                showFeedback(divResultado, 'Senha alterada', 'Sua senha foi atualizada. Você será redirecionado para entrar novamente.');
                formResetarSenha.reset();

                // Opcional: Redirecionar para o login após 3 segundos
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 3000);

            } catch {
                console.error('Falha ao redefinir senha.');
                showFeedback(divResultado, 'Não foi possível alterar a senha', 'O link pode ter expirado. Solicite uma nova redefinição.', 'error');
            }
        });
    }
});