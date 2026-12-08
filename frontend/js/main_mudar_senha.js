import { api } from "./api.js";
import { showFeedback } from "./feedback.js";

document.addEventListener('DOMContentLoaded', () => {
    const formEsqueciSenha = document.getElementById('formEsqueciSenha');
    if (formEsqueciSenha) {
        formEsqueciSenha.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('email-recuperacao').value;
            const divRes = document.getElementById('resultadoEsqueciSenha');

            showFeedback(divRes, 'Solicitando recuperação', 'Aguarde enquanto processamos sua solicitação.', 'loading');
            try {
                await api.esqueciSenha(email);
                showFeedback(divRes, 'Solicitação recebida', 'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.');
            } catch {
                console.error('Falha ao solicitar recuperação de senha.');
                showFeedback(divRes, 'Não foi possível solicitar a recuperação', 'Tente novamente mais tarde.', 'error');
            }
        });
    };
});
