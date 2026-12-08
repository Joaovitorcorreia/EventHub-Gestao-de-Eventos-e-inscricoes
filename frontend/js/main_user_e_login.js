
import { auth } from './auth.js';
import { api } from './api.js';
import { showFeedback } from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // LÓGICA DE LOGIN
    // ==========================================
    const formLogin = document.getElementById('loginForm');
    const loginResultado = document.getElementById('loginResultado');
    if (formLogin) {
        formLogin.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const emailDigitado = document.getElementById('loginEmail').value;
            const senhaDigitada = document.getElementById('loginSenha').value;
            
            showFeedback(loginResultado, 'Validando acesso', 'Aguarde enquanto verificamos seus dados.', 'loading');
            
            try {
                await auth.login(emailDigitado, senhaDigitada);
                localStorage.setItem('loginEmail', emailDigitado);
                const inputEmailOrganizador = document.getElementById('email-organizador');
                if (inputEmailOrganizador) {
                    inputEmailOrganizador.value = emailDigitado;
                }
                showFeedback(loginResultado, 'Acesso autorizado', 'Você entrou com sucesso.');
            } catch {
                console.error('Falha ao autenticar o usuário.');
                showFeedback(loginResultado, 'Não foi possível entrar', 'Confira seus dados de acesso e tente novamente.', 'error');
            }
        });
    }

    // ==========================================
    // LÓGICA DE CADASTRO
    // ==========================================

    const formCadastro = document.getElementById('cadastroForm');
    const resultadoCadastro = document.getElementById('cadastroUsuarioResultado');
    if (formCadastro) {
        formCadastro.addEventListener('submit', async (event) => {
            event.preventDefault(); // Impede a página de recarregar
            
            showFeedback(resultadoCadastro, 'Cadastrando usuário', 'Aguarde enquanto seu cadastro é processado.', 'loading');
            
            const dadosUsuario = {
                nome: document.getElementById('nome')?.value || "Sem Nome",
                email: document.getElementById('email').value,
                senha: document.getElementById('senha').value,
                tipo_de_usuario: document.getElementById('tipo_de_usuario').value
            };

            try {
                await api.cadastrarUsuario(dadosUsuario);
                showFeedback(resultadoCadastro, 'Cadastro concluído', 'Seu usuário foi cadastrado com sucesso.');
                formCadastro.reset();
            } catch {
                console.error('Falha ao cadastrar usuário.');
                showFeedback(resultadoCadastro, 'Não foi possível cadastrar', 'Confira os dados e tente novamente.', 'error');
            }
        });
    }
    // ==========================================
    // LÓGICA DE VERIFICAR USUÁRIO
    // ==========================================
    const formVerificar = document.getElementById('verificarForm');
    const resultadoVerificar = document.getElementById('verificarUsuarioResultado');
    if (formVerificar) {
        formVerificar.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            showFeedback(resultadoVerificar, 'Verificando cadastro', 'Aguarde enquanto consultamos seu cadastro.', 'loading');
            
            try {
                await api.verificarUsuario();
                showFeedback(resultadoVerificar, 'Cadastro verificado', 'Seu cadastro está ativo.');
            } catch {
                console.error('Falha ao verificar cadastro do usuário.');
                showFeedback(resultadoVerificar, 'Não foi possível verificar', 'Entre novamente e tente consultar seu cadastro.', 'error');
            }
        });
    }

    // ==========================================
    // LÓGICA DE ATUALIZAR USUÁRIO
    // ==========================================

    const formAtualizar = document.getElementById('atualizarForm');
    const resultadoAtualizar = document.getElementById('atualizarUsuarioResultado');
    if (formAtualizar) {
        formAtualizar.addEventListener('submit', async (event) => {
            event.preventDefault();

            const emailLogado = localStorage.getItem('loginEmail');

            const valorEmail = document.getElementById('novo-email').value;
            const valorNome = document.getElementById('novo-nome').value;
            const valorSenha = document.getElementById('nova-senha').value;
            const valorTipoUsuario = document.getElementById('novo-tipo-de-usuario').value;

            const novosDados = {}
            
            
            if (valorEmail !== '') {
            if (!valorEmail.includes('@')) {
                showFeedback(resultadoAtualizar, 'E-mail inválido', 'Informe um endereço de e-mail válido.', 'error');
                return;
            }
            if (valorEmail === emailLogado) {
                showFeedback(resultadoAtualizar, 'E-mail sem alterações', 'Informe um endereço diferente do e-mail atual.', 'warning');
                return;
            }
            
            if (valorEmail !== emailLogado) {
                try {
                    showFeedback(resultadoAtualizar, 'Verificando e-mail', 'Aguarde enquanto conferimos a disponibilidade.', 'loading');
                    
                    const respostaVerificacao = await api.verificarUsuario(valorEmail);
                    
                    if (respostaVerificacao && respostaVerificacao.email === valorEmail) {
                        showFeedback(resultadoAtualizar, 'E-mail indisponível', 'Esse endereço já está associado a outra conta.', 'error');
                        return;
                    }

                    novosDados.novo_email = valorEmail;
                } catch {
                    console.error('Falha ao verificar disponibilidade do e-mail.');
                    showFeedback(resultadoAtualizar, 'Não foi possível verificar o e-mail', 'Tente novamente antes de salvar as alterações.', 'error');
                    return;
                }
            }
        }
            if (valorNome !== '') { novosDados.novo_nome = valorNome; }
            if (valorSenha !== '') { novosDados.nova_senha = valorSenha; }
            if (valorSenha !== '' && valorSenha.length < 6) {
                showFeedback(resultadoAtualizar, 'Senha muito curta', 'A nova senha precisa ter pelo menos 6 caracteres.', 'error');
                return;
            }

            if (valorTipoUsuario !== '') { novosDados.novo_tipo_de_usuario = valorTipoUsuario; }

            if (Object.keys(novosDados).length === 0) {
                showFeedback(resultadoAtualizar, 'Nenhuma alteração', 'Preencha ao menos um campo para atualizar seu perfil.', 'warning');
                return;
            }

            showFeedback(resultadoAtualizar, 'Atualizando perfil', 'Aguarde enquanto salvamos as alterações.', 'loading');

            try {
                await api.atualizarUsuario(valorEmail, novosDados);
                showFeedback(resultadoAtualizar, 'Perfil atualizado', 'Suas alterações foram salvas com sucesso.');
                formAtualizar.reset();
            } catch {
                console.error('Falha ao atualizar perfil do usuário.');
                showFeedback(resultadoAtualizar, 'Não foi possível atualizar', 'Confira os dados e tente novamente.', 'error');
            }
        });
    }
    
    // ==========================================
    // LÓGICA DE DELETAR USUÁRIO
    // ==========================================
    const formDeletar = document.getElementById('deletarForm');
    const resultadoDeletar = document.getElementById('deletarUsuarioResultado');
    if (formDeletar) {
        formDeletar.addEventListener('submit', async (event) => {
            event.preventDefault();
            showFeedback(resultadoDeletar, 'Excluindo conta', 'Aguarde enquanto processamos sua solicitação.', 'loading');
            try {
                await api.deletarUsuario();
                showFeedback(resultadoDeletar, 'Conta excluída', 'Seu cadastro foi removido com sucesso.');
            } catch {
                console.error('Falha ao excluir a conta do usuário.');
                showFeedback(resultadoDeletar, 'Não foi possível excluir a conta', 'Tente novamente mais tarde.', 'error');
            }
        });
    }
})