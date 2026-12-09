import { api } from "./api.js";
import { mostrarFeedback } from "./feedback.js";

document.addEventListener('DOMContentLoaded', () => {
    const formularioRecuperarSenha = document.getElementById('formularioRecuperarSenha');
    if (formularioRecuperarSenha) {
        formularioRecuperarSenha.addEventListener('submit', async (event) => {
            event.preventDefault();
            const email = document.getElementById('email-recuperacao').value;
            const divRes = document.getElementById('resultadoRecuperarSenha');

            mostrarFeedback(divRes, 'Solicitando recuperação', 'Aguarde enquanto processamos sua solicitação.', 'carregamento');
            try {
                await api.esqueciSenha(email);
                mostrarFeedback(divRes, 'Solicitação recebida', 'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.');
            } catch {
                console.error('Falha ao solicitar recuperação de senha.');
                mostrarFeedback(divRes, 'Não foi possível solicitar a recuperação', 'Tente novamente mais tarde.', 'erro');
            }
        });
    };
});
