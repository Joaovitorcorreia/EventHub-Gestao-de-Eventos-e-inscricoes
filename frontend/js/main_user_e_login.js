
import { auth } from './auth.js';
import { api } from './api.js';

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
            
            if (loginResultado) {
                loginResultado.textContent = "Fazendo login...";
                loginResultado.style.color = "blue";
            }
            
            try {
                await auth.login(emailDigitado, senhaDigitada);
                localStorage.setItem('loginEmail', emailDigitado);
                const inputEmailOrganizador = document.getElementById('email-organizador');
                if (inputEmailOrganizador) {
                    inputEmailOrganizador.value = emailDigitado;
                }
                if (loginResultado) {
                    loginResultado.textContent = "Login realizado com sucesso! Token salvo.";
                    loginResultado.style.color = "green";
                }
            } catch (erro) {
                if (loginResultado) {
                    loginResultado.textContent = `Erro no login: ${erro.message}`;
                    loginResultado.style.color = "red";
                }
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
            
            if (resultadoCadastro) resultadoCadastro.textContent = "Cadastrando usuário...";
            
            const dadosUsuario = {
                nome: document.getElementById('nome')?.value || "Sem Nome",
                email: document.getElementById('email').value,
                senha: document.getElementById('senha').value,
                tipo_de_usuario: document.getElementById('tipo_de_usuario').value
            };

            try {
                const resposta = await api.cadastrarUsuario(dadosUsuario);
                
                if (resultadoCadastro) {
                    resultadoCadastro.textContent = `Sucesso!\nResposta da API:\n${JSON.stringify(resposta, null, 2)}`;
                }
                formCadastro.reset();
            } catch (erro) {
                if (resultadoCadastro) {
                    resultadoCadastro.textContent = `Erro ao cadastrar: ${erro.message}`;
                }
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
            
            if (resultadoVerificar) resultadoVerificar.textContent = "Verificando usuário...";
            
            try {
                const dadosUsuario = await api.verificarUsuario();
                
                if (resultadoVerificar) {
                    resultadoVerificar.textContent = `Usuário Encontrado!\nNome: ${dadosUsuario.nome}\nEmail: ${dadosUsuario.email}\nTipo: ${dadosUsuario.tipo_de_usuario}`;
                }
            } catch (erro) {
                if (resultadoVerificar) {
                    resultadoVerificar.textContent = `Erro ao verificar: ${erro.message}`;
                }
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
                alert("Por favor, insira um email válido.");
                return;
            }
            if (valorEmail === emailLogado) {
                alert("O novo e-mail não pode ser igual ao e-mail atual.");
                return;
            }
            
            if (valorEmail !== emailLogado) {
                try {
                    if (resultadoAtualizar) resultadoAtualizar.textContent = "Verificando e-mail...";
                    
                    const respostaVerificacao = await api.verificarUsuario(valorEmail);
                    
                    if (respostaVerificacao && respostaVerificacao.email === valorEmail) {
                        if (resultadoAtualizar) {
                            resultadoAtualizar.textContent = "Erro: Este e-mail já está em uso por outro usuário.";
                            resultadoAtualizar.style.color = "red";
                        } else {
                            alert("Este e-mail já está em uso.");
                        }
                        return;
                    }

                    novosDados.novo_email = valorEmail;
                } catch (erro) {
                    console.error("Erro ao verificar e-mail:", erro);
                    if (resultadoAtualizar) resultadoAtualizar.textContent = "Erro ao checar e-mail no servidor.";
                    return;
                }
            }
        }
            if (valorNome !== '') { novosDados.novo_nome = valorNome; }
            if (valorSenha !== '') { novosDados.nova_senha = valorSenha; }
            if (valorSenha !== '' && valorSenha.length < 6) {
                alert("A senha deve ter pelo menos 6 caracteres.");
                return;
            }

            if (valorTipoUsuario !== '') { novosDados.novo_tipo_de_usuario = valorTipoUsuario; }

            if (resultadoAtualizar) { resultadoAtualizar.textContent = "Atualizando usuário..."; }
            
            if (Object.keys(novosDados).length === 0) {
                if (resultadoAtualizar) {
                    resultadoAtualizar.textContent = "Nenhum dado para atualizar.";
                }
                return;
            }

            try {
                const resposta = await api.atualizarUsuario(valorEmail, novosDados);

                if (resultadoAtualizar) {
                    resultadoAtualizar.textContent = `Usuário Atualizado!\nResposta da API:\n${JSON.stringify(resposta, null, 2)}`;
                }
                formAtualizar.reset();
            } catch (erro) {
                if (resultadoAtualizar) {
                    resultadoAtualizar.textContent = `Erro ao atualizar: ${erro.message}`;
                }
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
            try {
                const resposta = await api.deletarUsuario();
                if (resultadoDeletar) {
                    resultadoDeletar.textContent = `Usuário Deletado!\nResposta da API:\n${JSON.stringify(resposta, null, 2)}`;
                }
            } catch (erro) {
                if (resultadoDeletar) {
                    resultadoDeletar.textContent = `Erro ao deletar: ${erro.message}`;
                }
            }
        });
    }
})