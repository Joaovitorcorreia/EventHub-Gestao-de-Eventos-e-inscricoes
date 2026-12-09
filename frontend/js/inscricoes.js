import { api } from './api.js';
import {
    adicionarListaFeedback,
    criarLinhaFeedback,
    criarTituloFeedback,
    formatarDataFeedback,
    mostrarFeedback
} from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {
    const formInscricao = document.getElementById('formularioInscricao');
    if (formInscricao) {
        formInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();

            const resultadoInscricao = document.getElementById('resultadoInscricao');
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoInscricao, 'Acesso necessário', 'Entre na sua conta para se inscrever em um evento.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            const tituloEvento = document.getElementById('titulo-evento-inscricao').value;
            mostrarFeedback(resultadoInscricao, 'Enviando inscrição', 'Aguarde enquanto confirmamos sua solicitação.', 'carregamento');

            try {
                const resposta = await api.inscreverEvento(tituloEvento);
                const status = String(resposta?.status || '').toLocaleUpperCase('pt-BR');
                if (!['CONFIRMADA', 'PENDENTE'].includes(status)) {
                    throw new TypeError('Status de inscrição inválido.');
                }
                const confirmada = status === 'CONFIRMADA';
                mostrarFeedback(
                    resultadoInscricao,
                    confirmada ? 'Inscrição confirmada' : 'Inscrição em lista de espera',
                    confirmada ? 'Sua vaga no evento está confirmada.' : 'Sua solicitação foi registrada e aguarda disponibilidade de vaga.',
                    confirmada ? 'sucesso' : 'aviso'
                );
                formInscricao.reset(); // Limpa o formulário após o sucesso

            } catch {
                console.error('Falha ao inscrever participante em evento.');
                mostrarFeedback(resultadoInscricao, 'Não foi possível concluir a inscrição', 'Confira o evento e tente novamente.', 'erro');
            }
        });
    }

    const formListarInscricoes = document.getElementById('formularioListarInscricoes');
    if (formListarInscricoes) {
        formListarInscricoes.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoInscricoes = document.getElementById('resultadoListarInscricoes');
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoInscricoes, 'Acesso necessário', 'Entre na sua conta para consultar suas inscrições.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            mostrarFeedback(resultadoInscricoes, 'Consultando inscrições', 'Aguarde enquanto carregamos suas inscrições.', 'carregamento');

            try {
                const resposta = await api.verificarInscricao();
                if (!Array.isArray(resposta)) throw new TypeError('Formato de inscrições inválido.');
                if (resposta.length === 0) {
                    mostrarFeedback(resultadoInscricoes, 'Nenhuma inscrição encontrada', 'Suas inscrições aparecerão aqui quando você participar de um evento.');
                    return;
                }

                const quantidade = resposta.length === 1 ? '1 inscrição encontrada.' : `${resposta.length} inscrições encontradas.`;
                mostrarFeedback(resultadoInscricoes, 'Suas inscrições', quantidade);
                adicionarListaFeedback(resultadoInscricoes, resposta, (item, inscricao) => {
                    item.append(criarTituloFeedback(inscricao.evento_titulo));
                    item.append(criarLinhaFeedback('Status', inscricao.status));
                    item.append(criarLinhaFeedback('Data', formatarDataFeedback(inscricao.data_inscricao)));
                });
            } catch {
                console.error('Falha ao consultar inscrições do usuário.');
                mostrarFeedback(resultadoInscricoes, 'Não foi possível consultar as inscrições', 'Tente novamente mais tarde.', 'erro');
            }
        });
    }

    const formCancelarInscricao = document.getElementById('formularioCancelarInscricao');
    if (formCancelarInscricao) {
        formCancelarInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoCancelarInscricao = document.getElementById('resultadoCancelarInscricao');
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoCancelarInscricao, 'Acesso necessário', 'Entre na sua conta para cancelar uma inscrição.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            const titulo = document.getElementById('titulo-evento-cancelar').value;
            mostrarFeedback(resultadoCancelarInscricao, 'Cancelando inscrição', 'Aguarde enquanto processamos sua solicitação.', 'carregamento');

            try {
                await api.cancelarInscricao(titulo);
                mostrarFeedback(resultadoCancelarInscricao, 'Inscrição cancelada', 'Sua inscrição foi cancelada com sucesso.');
            } catch {
                console.error('Falha ao cancelar inscrição.');
                mostrarFeedback(resultadoCancelarInscricao, 'Não foi possível cancelar a inscrição', 'Confira o evento e tente novamente.', 'erro');
            }
        });
    }

    // ==========================================
    // LÓGICA DE EVENTOS DISPONÍVEIS PARA INSCRIÇÃO
    // ==========================================

    const formListarEventosDisponiveis = document.getElementById('formularioListarEventosDisponiveis');
    if (formListarEventosDisponiveis) {
        formListarEventosDisponiveis.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoEventosDisponiveis = document.getElementById('resultadoEventosDisponiveis');
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoEventosDisponiveis, 'Acesso necessário', 'Entre na sua conta para explorar eventos disponíveis.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            mostrarFeedback(resultadoEventosDisponiveis, 'Carregando eventos', 'Aguarde enquanto buscamos eventos disponíveis.', 'carregamento');
            try {
                const eventos = await api.listarEventosDisponiveis();
                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    mostrarFeedback(resultadoEventosDisponiveis, 'Nenhum evento disponível', 'Novos eventos aparecerão aqui quando estiverem abertos para inscrição.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento disponível.' : `${eventos.length} eventos disponíveis.`;
                mostrarFeedback(resultadoEventosDisponiveis, 'Eventos disponíveis', quantidade);
                adicionarListaFeedback(resultadoEventosDisponiveis, eventos, (item, evento) => {
                    item.append(criarTituloFeedback(evento.titulo));
                    item.append(criarLinhaFeedback('Descrição', evento.descricao));
                    item.append(criarLinhaFeedback('Data', formatarDataFeedback(evento.data)));
                    item.append(criarLinhaFeedback('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao consultar eventos disponíveis.');
                mostrarFeedback(resultadoEventosDisponiveis, 'Não foi possível carregar os eventos', 'Tente novamente mais tarde.', 'erro');
            }
        });
    }

    const formFiltrarEventosDisponiveis = document.getElementById('formularioFiltrarEventos');
    if (formFiltrarEventosDisponiveis) {
        formFiltrarEventosDisponiveis.addEventListener('submit', async (event) => {
            event.preventDefault();
            const resultadoEventosDisponiveis = document.getElementById('resultadoEventosDisponiveis');
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoEventosDisponiveis, 'Acesso necessário', 'Entre na sua conta para filtrar eventos.', 'erro');
                window.location.hash = 'acesso';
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

            mostrarFeedback(resultadoEventosDisponiveis, 'Filtrando eventos', 'Aguarde enquanto aplicamos os filtros.', 'carregamento');
            try {
                const eventos = await api.filtrarEventosDisponiveis(filtro);
                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    mostrarFeedback(resultadoEventosDisponiveis, 'Nenhum evento encontrado', 'Ajuste os filtros e tente novamente.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento encontrado.' : `${eventos.length} eventos encontrados.`;
                mostrarFeedback(resultadoEventosDisponiveis, 'Resultados da busca', quantidade);
                adicionarListaFeedback(resultadoEventosDisponiveis, eventos, (item, evento) => {
                    item.append(criarTituloFeedback(evento.titulo));
                    item.append(criarLinhaFeedback('Descrição', evento.descricao));
                    item.append(criarLinhaFeedback('Data', formatarDataFeedback(evento.data)));
                    item.append(criarLinhaFeedback('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao filtrar eventos disponíveis.');
                mostrarFeedback(resultadoEventosDisponiveis, 'Não foi possível filtrar os eventos', 'Confira os filtros e tente novamente.', 'erro');
            }
        });
    }
    // ==========================================
    // LÓGICA DE MUDANÇA DE STATUS DE INSCRIÇÃO
    // ==========================================

    const formMudarStatusInscricao = document.getElementById('formularioAdministrarInscricoes'); // O ID do seu form no HTML

    if (formMudarStatusInscricao) {
        formMudarStatusInscricao.addEventListener('submit', async (event) => {
            event.preventDefault();
            const divResultado = document.getElementById('resultadoAdministrarInscricoes');
        
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(divResultado, 'Acesso necessário', 'Entre com uma conta autorizada para alterar inscrições.', 'erro');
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
            mostrarFeedback(divResultado, 'Status inválido', 'Selecione um status válido e tente novamente.', 'erro');
            return;
        }

        mostrarFeedback(divResultado, 'Atualizando inscrição', 'Aguarde enquanto aplicamos a alteração.', 'carregamento');

        try {
            await api.mudarStatusInscricao(tituloEvento, emailParticipante, novoStatus);
            
            mostrarFeedback(divResultado, 'Inscrição atualizada', mensagensStatus[novoStatus]);
            formMudarStatusInscricao.reset();

        } catch {
            console.error('Falha ao alterar status da inscrição.');
            mostrarFeedback(divResultado, 'Não foi possível alterar a inscrição', 'Confira os dados e tente novamente.', 'erro');
        }
        });
    }
});
