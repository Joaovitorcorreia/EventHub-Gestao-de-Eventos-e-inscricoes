import { api } from "./api.js";
import { mostrarFeedback } from "./feedback.js";

document.addEventListener('DOMContentLoaded', () => {
    // 1. Pega o formulário pelo ID que está no seu HTML
    const formularioRedefinirSenha = document.getElementById('formularioRedefinirSenha');

    if (formularioRedefinirSenha) {
        formularioRedefinirSenha.addEventListener('submit', async (event) => {
            event.preventDefault(); // Impede a página de recarregar

            const novaSenha = document.getElementById('nova-senha').value;
            const confirmarSenha = document.getElementById('confirmar-senha').value;
            const divResultado = document.getElementById('resultadoRedefinirSenha');

            // Validação básica
            if (novaSenha !== confirmarSenha) {
                mostrarFeedback(divResultado, 'Senhas diferentes', 'Confira os campos e informe a mesma senha.', 'erro');
                return;
            }

            // 2. Pega o e-mail e o token que vieram na URL
            const urlParams = new URLSearchParams(window.location.search);
            const email = urlParams.get('email');
            const token = urlParams.get('token');

            if (!email || !token) {
                mostrarFeedback(divResultado, 'Link indisponível', 'Solicite um novo link de redefinição de senha.', 'erro');
                return;
            }

            mostrarFeedback(divResultado, 'Atualizando senha', 'Aguarde enquanto protegemos sua conta.', 'carregamento');

            try {
                await api.resetarSenha(email, token, novaSenha);
                
                mostrarFeedback(divResultado, 'Senha alterada', 'Sua senha foi atualizada. Você será redirecionado para entrar novamente.');
                formularioRedefinirSenha.reset();

                // Opcional: redirecionar para o acesso após 3 segundos
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 3000);

            } catch {
                console.error('Falha ao redefinir senha.');
                mostrarFeedback(divResultado, 'Não foi possível alterar a senha', 'O link pode ter expirado. Solicite uma nova redefinição.', 'erro');
            }
        });
    }
});