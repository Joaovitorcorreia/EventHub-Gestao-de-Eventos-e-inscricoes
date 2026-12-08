import { api } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
    const formInscricao = document.getElementById('inscreverForm');
    if (formInscricao) {
        formInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();

            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado para se inscrever em um evento.");
                window.location.hash = 'login';
                return;
            }

            const tituloEvento = document.getElementById('titulo-evento-inscricao').value;
            const resultadoInscricao = document.getElementById('inscreverResultado');

            try {
                const resposta = await api.inscreverEvento(tituloEvento);
                if (resultadoInscricao) {
                    const statusFinal = resposta.status; 
                    resultadoInscricao.textContent = `Sucesso!\nStatus: ${statusFinal}\nMensagem: ${resposta.message}`;
        
                    if (statusFinal === "CONFIRMADA") {
                        resultadoInscricao.style.color = "green";
                    } else {
                        resultadoInscricao.style.color = "orange"; // Cor para fila de espera
                    }
                }
    
                formInscricao.reset(); // Limpa o formulário após o sucesso

            } catch (error) {
                console.error('Erro ao inscrever no evento:', error);
    
                if (resultadoInscricao) {
                    let msgErro = error.message;
                    if (typeof msgErro === 'object') {
                        msgErro = "Erro ao processar a inscrição. Verifique o console.";
                    }
                    resultadoInscricao.textContent = msgErro;
                    resultadoInscricao.style.color = "red";
                }
            }
        });
    }

    const formListarInscricoes = document.getElementById('listarInscricoesForm');
    if (formListarInscricoes) {
        formListarInscricoes.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado para verificar suas inscrições.");
                window.location.hash = 'login';
                return;
            }

            const resultadoInscricoes = document.getElementById('listarInscricoesResultado');
            if (resultadoInscricoes) {
                resultadoInscricoes.textContent = "Verificando inscrições...";
                resultadoInscricoes.style.color = "black";
            }

            try {
                const resposta = await api.verificarInscricao();
                if (resposta && resposta.length > 0) {
                    let textoResultado = "";
                    resposta.forEach(inscricao => {
                        const dataFormatada = new Date(inscricao.data_inscricao).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

                        textoResultado += `<strong>Evento:</strong> ${inscricao.evento_titulo}<br>`;
                        textoResultado += `<strong>Status:</strong> ${inscricao.status}<br>`;
                        textoResultado += `<strong>Data:</strong> ${dataFormatada}<br><br><hr>`;
                    });
                    resultadoInscricoes.innerHTML = textoResultado;
                }
                
            } catch (error) {
                console.error('Erro ao verificar inscrições:', error);
                alert('Erro ao verificar inscrições.');
            }
        });
    }

    const formCancelarInscricao = document.getElementById('cancelarInscricaoForm');
    if (formCancelarInscricao) {
        formCancelarInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado para cancelar sua inscrição.");
                window.location.hash = 'login';
                return;
            }

            const titulo = document.getElementById('titulo-evento-cancelar').value;
            const resultadoCancelarInscricao = document.getElementById('cancelarInscricaoResultado');

            try {
                const resposta = await api.cancelarInscricao(titulo);
                if (resposta) {
                    if (resultadoCancelarInscricao) {
                        resultadoCancelarInscricao.textContent = "Inscrição cancelada com sucesso!";
                        resultadoCancelarInscricao.style.color = "green";
                    }
                }
            } catch (error) {
                console.error('Erro ao cancelar inscrição:', error);
                alert('Erro ao cancelar inscrição.');
            }
        });
    }

    // ==========================================
    // LÓGICA DE EVENTOS DISPONÍVEIS PARA INSCRIÇÃO
    // ==========================================

    const formListarEventosDisponiveis = document.getElementById('listarEventosDisponiveisForm');
    if (formListarEventosDisponiveis) {
        formListarEventosDisponiveis.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado para verificar eventos disponíveis.");
                window.location.hash = 'login';
                return;
            }

            try {
                const eventos = await api.listarEventosDisponiveis();
                const resultadoEventosDisponiveis = document.getElementById('eventosDisponiveisResultado');

                if (resultadoEventosDisponiveis) {
                    let textoResultado = '<ul>';
                    eventos.forEach(evento => {

                        const dataFormatada = new Date(evento.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
                        textoResultado += `<li>Título: <strong>${evento.titulo}</strong> - Descrição: ${evento.descricao} - Organizador: ${evento.organizador_email}
                        - Data: ${dataFormatada} - Capacidade: ${evento.capacidade}</li>`;
                    });
                    textoResultado += '</ul>';
                    resultadoEventosDisponiveis.innerHTML = textoResultado;
                }
            } catch (error) {
                console.error('Erro ao listar eventos disponíveis:', error);
                alert('Erro ao listar eventos disponíveis.');
            }
        });
    }

    const formFiltrarEventosDisponiveis = document.getElementById('filtrarEventosForm');
    if (formFiltrarEventosDisponiveis) {
        formFiltrarEventosDisponiveis.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado para filtrar eventos disponíveis.");
                window.location.hash = 'login';
                return;
            }

            const filtro = {
                titulo: document.getElementById('filtro-titulo').value,
                descricao: document.getElementById('filtro-descricao').value,
                organizador_email: document.getElementById('filtro-organizador-email').value,
                dia: document.getElementById('filtro-dia').value,
                mes: document.getElementById('filtro-mes').value,
                ano: document.getElementById('filtro-ano').value,
                capacidade: document.getElementById('filtro-capacidade').value
            };

            try {
                const eventos = await api.filtrarEventosDisponiveis(filtro);
                const resultadoEventosDisponiveis = document.getElementById('eventosDisponiveisResultado');

                if (resultadoEventosDisponiveis) {
                    if (eventos.length === 0) {
                        resultadoEventosDisponiveis.textContent = "Nenhum evento encontrado com os filtros aplicados.";
                        return;
                    }
                    let textoResultado = '<ul>';
                    eventos.forEach(evento => {
                        const dataFormatada = new Date(evento.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
                        textoResultado += `<li>Título: <strong>${evento.titulo}</strong> - Descrição: ${evento.descricao} - Organizador: ${evento.organizador_email}
                        - Data: ${dataFormatada} - Capacidade: ${evento.capacidade}</li>`;
                    });
                    textoResultado += '</ul>';
                    resultadoEventosDisponiveis.innerHTML = textoResultado;
                }
            } catch (error) {
                console.error('Erro ao filtrar eventos disponíveis:', error);
                alert('Erro ao filtrar eventos disponíveis.');
            }
        });
    }
    // ==========================================
    // LÓGICA DE MUDANÇA DE STATUS DE INSCRIÇÃO
    // ==========================================

    const formMudarStatusInscricao = document.getElementById('listarInscricoesAdminForm'); // O ID do seu form no HTML

    if (formMudarStatusInscricao) {
        formMudarStatusInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();
        
            const token = localStorage.getItem('token');
            if (!token) {
                alert("Você precisa estar logado como administrador/organizador.");
                return;
            }

        const tituloEvento = document.getElementById('titulo-evento-inscricao-admin').value.trim();
        const emailParticipante = document.getElementById('email-participante-inscricao-admin').value.trim();
        const novoStatus = document.getElementById('novo-status-participante').value; 

        const divResultado = document.getElementById('listarInscricoesAdminResultado');
        if (divResultado) divResultado.textContent = "Alterando status...";

        try {
            // 2. Chama a API
            const resposta = await api.mudarStatusInscricao(tituloEvento, emailParticipante, novoStatus);
            
            if (divResultado) {
                divResultado.textContent = `Sucesso! Novo status: ${resposta.status}. Mensagem: ${resposta.message}`;
                divResultado.style.color = "green";
            }
            formMudarStatusInscricao.reset();

        } catch (error) {
            console.error('Erro ao mudar status:', error);
            if (divResultado) {
                let msgErro = error.message;
                // Se o erro vier do Python como objeto (ex: erro 422)
                if (typeof msgErro === 'object') {
                    msgErro = "Erro ao processar. Verifique os dados informados.";
                }
                divResultado.textContent = `Erro: ${msgErro}`;
                divResultado.style.color = "red";
            }
        }
        });
    }
});
