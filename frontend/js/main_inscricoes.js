import { api } from './api.js';
import {
    appendFeedbackList,
    createFeedbackLine,
    createFeedbackTitle,
    formatFeedbackDate,
    showFeedback
} from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {
    const formInscricao = document.getElementById('inscreverForm');
    if (formInscricao) {
        formInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();

            const resultadoInscricao = document.getElementById('inscreverResultado');
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoInscricao, 'Acesso necessário', 'Entre na sua conta para se inscrever em um evento.', 'error');
                window.location.hash = 'login';
                return;
            }

            const tituloEvento = document.getElementById('titulo-evento-inscricao').value;
            showFeedback(resultadoInscricao, 'Enviando inscrição', 'Aguarde enquanto confirmamos sua solicitação.', 'loading');

            try {
                const resposta = await api.inscreverEvento(tituloEvento);
                const status = String(resposta?.status || '').toLocaleUpperCase('pt-BR');
                if (!['CONFIRMADA', 'PENDENTE'].includes(status)) {
                    throw new TypeError('Status de inscrição inválido.');
                }
                const confirmada = status === 'CONFIRMADA';
                showFeedback(
                    resultadoInscricao,
                    confirmada ? 'Inscrição confirmada' : 'Inscrição em lista de espera',
                    confirmada ? 'Sua vaga no evento está confirmada.' : 'Sua solicitação foi registrada e aguarda disponibilidade de vaga.',
                    confirmada ? 'success' : 'warning'
                );
                formInscricao.reset(); // Limpa o formulário após o sucesso

            } catch {
                console.error('Falha ao inscrever participante em evento.');
                showFeedback(resultadoInscricao, 'Não foi possível concluir a inscrição', 'Confira o evento e tente novamente.', 'error');
            }
        });
    }

    const formListarInscricoes = document.getElementById('listarInscricoesForm');
    if (formListarInscricoes) {
        formListarInscricoes.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoInscricoes = document.getElementById('listarInscricoesResultado');
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoInscricoes, 'Acesso necessário', 'Entre na sua conta para consultar suas inscrições.', 'error');
                window.location.hash = 'login';
                return;
            }

            showFeedback(resultadoInscricoes, 'Consultando inscrições', 'Aguarde enquanto carregamos suas inscrições.', 'loading');

            try {
                const resposta = await api.verificarInscricao();
                if (!Array.isArray(resposta)) throw new TypeError('Formato de inscrições inválido.');
                if (resposta.length === 0) {
                    showFeedback(resultadoInscricoes, 'Nenhuma inscrição encontrada', 'Suas inscrições aparecerão aqui quando você participar de um evento.');
                    return;
                }

                const quantidade = resposta.length === 1 ? '1 inscrição encontrada.' : `${resposta.length} inscrições encontradas.`;
                showFeedback(resultadoInscricoes, 'Suas inscrições', quantidade);
                appendFeedbackList(resultadoInscricoes, resposta, (item, inscricao) => {
                    item.append(createFeedbackTitle(inscricao.evento_titulo));
                    item.append(createFeedbackLine('Status', inscricao.status));
                    item.append(createFeedbackLine('Data', formatFeedbackDate(inscricao.data_inscricao)));
                });
            } catch {
                console.error('Falha ao consultar inscrições do usuário.');
                showFeedback(resultadoInscricoes, 'Não foi possível consultar as inscrições', 'Tente novamente mais tarde.', 'error');
            }
        });
    }

    const formCancelarInscricao = document.getElementById('cancelarInscricaoForm');
    if (formCancelarInscricao) {
        formCancelarInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoCancelarInscricao = document.getElementById('cancelarInscricaoResultado');
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoCancelarInscricao, 'Acesso necessário', 'Entre na sua conta para cancelar uma inscrição.', 'error');
                window.location.hash = 'login';
                return;
            }

            const titulo = document.getElementById('titulo-evento-cancelar').value;
            showFeedback(resultadoCancelarInscricao, 'Cancelando inscrição', 'Aguarde enquanto processamos sua solicitação.', 'loading');

            try {
                await api.cancelarInscricao(titulo);
                showFeedback(resultadoCancelarInscricao, 'Inscrição cancelada', 'Sua inscrição foi cancelada com sucesso.');
            } catch {
                console.error('Falha ao cancelar inscrição.');
                showFeedback(resultadoCancelarInscricao, 'Não foi possível cancelar a inscrição', 'Confira o evento e tente novamente.', 'error');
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
            const resultadoEventosDisponiveis = document.getElementById('eventosDisponiveisResultado');
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoEventosDisponiveis, 'Acesso necessário', 'Entre na sua conta para explorar eventos disponíveis.', 'error');
                window.location.hash = 'login';
                return;
            }

            showFeedback(resultadoEventosDisponiveis, 'Carregando eventos', 'Aguarde enquanto buscamos eventos disponíveis.', 'loading');
            try {
                const eventos = await api.listarEventosDisponiveis();
                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    showFeedback(resultadoEventosDisponiveis, 'Nenhum evento disponível', 'Novos eventos aparecerão aqui quando estiverem abertos para inscrição.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento disponível.' : `${eventos.length} eventos disponíveis.`;
                showFeedback(resultadoEventosDisponiveis, 'Eventos disponíveis', quantidade);
                appendFeedbackList(resultadoEventosDisponiveis, eventos, (item, evento) => {
                    item.append(createFeedbackTitle(evento.titulo));
                    item.append(createFeedbackLine('Descrição', evento.descricao));
                    item.append(createFeedbackLine('Data', formatFeedbackDate(evento.data)));
                    item.append(createFeedbackLine('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao consultar eventos disponíveis.');
                showFeedback(resultadoEventosDisponiveis, 'Não foi possível carregar os eventos', 'Tente novamente mais tarde.', 'error');
            }
        });
    }

    const formFiltrarEventosDisponiveis = document.getElementById('filtrarEventosForm');
    if (formFiltrarEventosDisponiveis) {
        formFiltrarEventosDisponiveis.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoEventosDisponiveis = document.getElementById('eventosDisponiveisResultado');
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoEventosDisponiveis, 'Acesso necessário', 'Entre na sua conta para filtrar eventos.', 'error');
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

            showFeedback(resultadoEventosDisponiveis, 'Filtrando eventos', 'Aguarde enquanto aplicamos os filtros.', 'loading');
            try {
                const eventos = await api.filtrarEventosDisponiveis(filtro);
                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    showFeedback(resultadoEventosDisponiveis, 'Nenhum evento encontrado', 'Ajuste os filtros e tente novamente.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento encontrado.' : `${eventos.length} eventos encontrados.`;
                showFeedback(resultadoEventosDisponiveis, 'Resultados da busca', quantidade);
                appendFeedbackList(resultadoEventosDisponiveis, eventos, (item, evento) => {
                    item.append(createFeedbackTitle(evento.titulo));
                    item.append(createFeedbackLine('Descrição', evento.descricao));
                    item.append(createFeedbackLine('Data', formatFeedbackDate(evento.data)));
                    item.append(createFeedbackLine('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao filtrar eventos disponíveis.');
                showFeedback(resultadoEventosDisponiveis, 'Não foi possível filtrar os eventos', 'Confira os filtros e tente novamente.', 'error');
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
            const divResultado = document.getElementById('listarInscricoesAdminResultado');
        
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(divResultado, 'Acesso necessário', 'Entre com uma conta autorizada para alterar inscrições.', 'error');
                return;
            }

        const tituloEvento = document.getElementById('titulo-evento-inscricao-admin').value.trim();
        const emailParticipante = document.getElementById('email-participante-inscricao-admin').value.trim();
        const novoStatus = document.getElementById('novo-status-participante').value; 

        const mensagensStatus = {
            Pendente: 'A inscrição aguarda confirmação.',
            Confirmada: 'A vaga do participante foi confirmada.',
            Cancelada: 'A inscrição do participante foi cancelada.'
        };
        if (!mensagensStatus[novoStatus]) {
            showFeedback(divResultado, 'Status inválido', 'Selecione um status válido e tente novamente.', 'error');
            return;
        }

        showFeedback(divResultado, 'Atualizando inscrição', 'Aguarde enquanto aplicamos a alteração.', 'loading');

        try {
            await api.mudarStatusInscricao(tituloEvento, emailParticipante, novoStatus);
            
            showFeedback(divResultado, 'Inscrição atualizada', mensagensStatus[novoStatus]);
            formMudarStatusInscricao.reset();

        } catch {
            console.error('Falha ao alterar status da inscrição.');
            showFeedback(divResultado, 'Não foi possível alterar a inscrição', 'Confira os dados e tente novamente.', 'error');
        }
        });
    }
});
