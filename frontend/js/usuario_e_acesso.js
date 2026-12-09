
import { auth } from './auth.js';
import { api } from './api.js';
import { mostrarFeedback } from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // LÓGICA DE LOGIN
    // ==========================================
    const formularioAcesso = document.getElementById('formularioAcesso');
    const resultadoAcesso = document.getElementById('resultadoAcesso');
    if (formularioAcesso) {
        formularioAcesso.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const emailDigitado = document.getElementById('emailAcesso').value;
            const senhaDigitada = document.getElementById('senhaAcesso').value;
            
            mostrarFeedback(resultadoAcesso, 'Validando acesso', 'Aguarde enquanto verificamos seus dados.', 'carregamento');
            
            try {
                await auth.entrar(emailDigitado, senhaDigitada);
                localStorage.setItem('emailAcesso', emailDigitado);
                const inputEmailOrganizador = document.getElementById('email-organizador');
                if (inputEmailOrganizador) {
                    inputEmailOrganizador.value = emailDigitado;
                }
                mostrarFeedback(resultadoAcesso, 'Acesso autorizado', 'Você entrou com sucesso.');
            } catch {
                console.error('Falha ao autenticar o usuário.');
                mostrarFeedback(resultadoAcesso, 'Não foi possível entrar', 'Confira seus dados de acesso e tente novamente.', 'erro');
            }
        });
    }

    // ==========================================
    // LÓGICA DE CADASTRO
    // ==========================================

    const formularioCadastro = document.getElementById('formularioCadastro');
    const resultadoCadastro = document.getElementById('resultadoCadastroUsuario');
    if (formularioCadastro) {
        formularioCadastro.addEventListener('submit', async (event) => {
            event.preventDefault(); // Impede a página de recarregar
            
            mostrarFeedback(resultadoCadastro, 'Cadastrando usuário', 'Aguarde enquanto seu cadastro é processado.', 'carregamento');
            
            const dadosUsuario = {
                nome: document.getElementById('nome')?.value || "Sem Nome",
                email: document.getElementById('email').value,
                senha: document.getElementById('senha').value,
                tipo_de_usuario: document.getElementById('tipo_de_usuario').value
            };

            try {
                await api.cadastrarUsuario(dadosUsuario);
                mostrarFeedback(resultadoCadastro, 'Cadastro concluído', 'Seu usuário foi cadastrado com sucesso.');
                formularioCadastro.reset();
            } catch {
                console.error('Falha ao cadastrar usuário.');
                mostrarFeedback(resultadoCadastro, 'Não foi possível cadastrar', 'Confira os dados e tente novamente.', 'erro');
            }
        });
    }
    // ==========================================
    // LÓGICA DE VERIFICAR USUÁRIO
    // ==========================================
    const formularioVerificar = document.getElementById('formularioVerificar');
    const resultadoVerificar = document.getElementById('resultadoVerificarUsuario');
    if (formularioVerificar) {
        formularioVerificar.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            mostrarFeedback(resultadoVerificar, 'Verificando cadastro', 'Aguarde enquanto consultamos seu cadastro.', 'carregamento');
            
            try {
                await api.verificarUsuario();
                mostrarFeedback(resultadoVerificar, 'Cadastro verificado', 'Seu cadastro está ativo.');
            } catch {
                console.error('Falha ao verificar cadastro do usuário.');
                mostrarFeedback(resultadoVerificar, 'Não foi possível verificar', 'Entre novamente e tente consultar seu cadastro.', 'erro');
            }
        });
    }

    // ==========================================
    // LÓGICA DE ATUALIZAR USUÁRIO
    // ==========================================

    const formularioAtualizar = document.getElementById('formularioAtualizar');
    const resultadoAtualizar = document.getElementById('resultadoAtualizarUsuario');
    if (formularioAtualizar) {
        formularioAtualizar.addEventListener('submit', async (event) => {
            event.preventDefault();

            const emailLogado = localStorage.getItem('emailAcesso');

            const valorEmail = document.getElementById('novo-email').value;
            const valorNome = document.getElementById('novo-nome').value;
            const valorSenha = document.getElementById('nova-senha').value;
            const valorTipoUsuario = document.getElementById('novo-tipo-de-usuario').value;

            const novosDados = {}
            
            
            if (valorEmail !== '') {
            if (!valorEmail.includes('@')) {
                mostrarFeedback(resultadoAtualizar, 'E-mail inválido', 'Informe um endereço de e-mail válido.', 'erro');
                return;
            }
            if (valorEmail === emailLogado) {
                mostrarFeedback(resultadoAtualizar, 'E-mail sem alterações', 'Informe um endereço diferente do e-mail atual.', 'aviso');
                return;
            }
            
            if (valorEmail !== emailLogado) {
                try {
                    mostrarFeedback(resultadoAtualizar, 'Verificando e-mail', 'Aguarde enquanto conferimos a disponibilidade.', 'carregamento');
                    
                    const respostaVerificacao = await api.verificarUsuario(valorEmail);
                    
                    if (respostaVerificacao && respostaVerificacao.email === valorEmail) {
                        mostrarFeedback(resultadoAtualizar, 'E-mail indisponível', 'Esse endereço já está associado a outra conta.', 'erro');
                        return;
                    }

                    novosDados.novo_email = valorEmail;
                } catch {
                    console.error('Falha ao verificar disponibilidade do e-mail.');
                    mostrarFeedback(resultadoAtualizar, 'Não foi possível verificar o e-mail', 'Tente novamente antes de salvar as alterações.', 'erro');
                    return;
                }
            }
        }
            if (valorNome !== '') { novosDados.novo_nome = valorNome; }
            if (valorSenha !== '') { novosDados.nova_senha = valorSenha; }
            if (valorSenha !== '' && valorSenha.length < 6) {
                mostrarFeedback(resultadoAtualizar, 'Senha muito curta', 'A nova senha precisa ter pelo menos 6 caracteres.', 'erro');
                return;
            }

            if (valorTipoUsuario !== '') { novosDados.novo_tipo_de_usuario = valorTipoUsuario; }

            if (Object.keys(novosDados).length === 0) {
                mostrarFeedback(resultadoAtualizar, 'Nenhuma alteração', 'Preencha ao menos um campo para atualizar seu perfil.', 'aviso');
                return;
            }

            mostrarFeedback(resultadoAtualizar, 'Atualizando perfil', 'Aguarde enquanto salvamos as alterações.', 'carregamento');

            try {
                await api.atualizarUsuario(valorEmail, novosDados);
                mostrarFeedback(resultadoAtualizar, 'Perfil atualizado', 'Suas alterações foram salvas com sucesso.');
                formularioAtualizar.reset();
            } catch {
                console.error('Falha ao atualizar perfil do usuário.');
                mostrarFeedback(resultadoAtualizar, 'Não foi possível atualizar', 'Confira os dados e tente novamente.', 'erro');
            }
        });
    }
    
    // ==========================================
    // LÓGICA DE DELETAR USUÁRIO
    // ==========================================
    const formularioExcluir = document.getElementById('formularioExcluir');
    const resultadoExcluir = document.getElementById('resultadoExcluirUsuario');
    if (formularioExcluir) {
        formularioExcluir.addEventListener('submit', async (event) => {
            event.preventDefault();
            mostrarFeedback(resultadoExcluir, 'Excluindo conta', 'Aguarde enquanto processamos sua solicitação.', 'carregamento');
            try {
                await api.deletarUsuario();
                mostrarFeedback(resultadoExcluir, 'Conta excluída', 'Seu cadastro foi removido com sucesso.');
            } catch {
                console.error('Falha ao excluir a conta do usuário.');
                mostrarFeedback(resultadoExcluir, 'Não foi possível excluir a conta', 'Tente novamente mais tarde.', 'erro');
            }
        });
    }
})