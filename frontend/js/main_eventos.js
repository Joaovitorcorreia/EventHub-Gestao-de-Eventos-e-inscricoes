import { api } from './api.js';
import {
    appendFeedbackList,
    createFeedbackLine,
    createFeedbackTitle,
    formatFeedbackDate,
    showFeedback
} from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {

    const formCadastroEvento = document.getElementById('criarEventoForm');
    const resultadoCadastroEvento = document.getElementById('criarEventoResultado');
    if (formCadastroEvento) {
        const inputEmailOrganizador = document.getElementById('email-organizador');
        const emailLogado = localStorage.getItem('loginEmail');
        if (inputEmailOrganizador && emailLogado) {
            inputEmailOrganizador.value = emailLogado;
        }

        formCadastroEvento.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoCadastroEvento, 'Acesso necessário', 'Entre na sua conta para cadastrar um evento.', 'error');
                window.location.hash = 'login';
                return;
            }

            if (inputEmailOrganizador) {
                inputEmailOrganizador.value = emailLogado;
            }

            const dataInput = document.getElementById('data-evento').value;
            const dataFormatada = dataInput.length === 16 ? `${dataInput}:00` : dataInput;

            const dadosEvento = {
                titulo: document.getElementById('titulo-evento').value,
                descricao: document.getElementById('descricao-evento').value,
                organizador_email: emailLogado,
                data: dataFormatada,
                capacidade: document.getElementById('capacidade-evento').value
            };

            showFeedback(resultadoCadastroEvento, 'Criando evento', 'Aguarde enquanto salvamos os dados.', 'loading');

            try {
                await api.cadastrarEvento(dadosEvento);
                showFeedback(resultadoCadastroEvento, 'Evento criado', 'Seu evento foi cadastrado com sucesso.');
            } catch {
                console.error('Falha ao cadastrar evento.');
                showFeedback(resultadoCadastroEvento, 'Não foi possível criar o evento', 'Confira os dados e tente novamente.', 'error');
            }
        });
    }

    const formListarEventos = document.getElementById('listarEventosForm');
    const resultadoListarEventos = document.getElementById('listarEventosResultado');
    if (formListarEventos) {
        formListarEventos.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoListarEventos, 'Acesso necessário', 'Entre na sua conta para consultar seus eventos.', 'error');
                window.location.hash = 'login';
                return;
            }

            showFeedback(resultadoListarEventos, 'Consultando eventos', 'Aguarde enquanto carregamos seus eventos.', 'loading');
            try {
                const eventos = await api.verificarEvento();

                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    showFeedback(resultadoListarEventos, 'Nenhum evento cadastrado', 'Seus eventos serão exibidos aqui quando forem criados.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento encontrado.' : `${eventos.length} eventos encontrados.`;
                showFeedback(resultadoListarEventos, 'Seus eventos', quantidade);
                appendFeedbackList(resultadoListarEventos, eventos, (item, evento) => {
                    item.append(createFeedbackTitle(evento.titulo));
                    item.append(createFeedbackLine('Descrição', evento.descricao));
                    item.append(createFeedbackLine('Data', formatFeedbackDate(evento.data)));
                    item.append(createFeedbackLine('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao consultar eventos cadastrados.');
                showFeedback(resultadoListarEventos, 'Não foi possível consultar os eventos', 'Tente novamente mais tarde.', 'error');
            }
        });
    }

    const formAtualizarEvento = document.getElementById('atualizar-evento');
    const resultadoAtualizarEvento = document.getElementById('atualizarEventoResultado');
    if (formAtualizarEvento) {
    formAtualizarEvento.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const token = localStorage.getItem('token');
        if (!token) {
            showFeedback(resultadoAtualizarEvento, 'Acesso necessário', 'Entre na sua conta para atualizar um evento.', 'error');
            window.location.hash = 'login';
            return;
        }

        // Pega o título ANTIGO para achar o evento no banco (usaremos ele como identificador)
        const tituloAntigo = document.getElementById('titulo-antigo-evento').value;
        
        if (!tituloAntigo) {
            showFeedback(resultadoAtualizarEvento, 'Informe o evento', 'Digite o título atual do evento que deseja alterar.', 'warning');
            return;
        }

        // Monta o objeto SÓ com os campos que o usuário preencheu
        const dadosAtualizados = {};
        
        const novoTitulo = document.getElementById('novo-titulo-evento').value;
        const novaDescricao = document.getElementById('nova-descricao-evento').value;
        const novaCapacidade = document.getElementById('nova-capacidade-evento').value;
        const novaDataInput = document.getElementById('nova-data-evento').value;

        if (novoTitulo) dadosAtualizados.titulo = novoTitulo;
        if (novaDescricao) dadosAtualizados.descricao = novaDescricao;
        if (novaCapacidade) dadosAtualizados.capacidade = parseInt(novaCapacidade, 10);
        if (novaDataInput) {
            // Formata a data igual fizemos no cadastro
            dadosAtualizados.data = novaDataInput.length === 16 ? `${novaDataInput}:00` : novaDataInput;
        }

        // Se nenhum campo foi preenchido, avisa o usuário
        if (Object.keys(dadosAtualizados).length === 0) {
            showFeedback(resultadoAtualizarEvento, 'Nenhuma alteração', 'Preencha ao menos um campo para atualizar o evento.', 'warning');
            return;
        }

        showFeedback(resultadoAtualizarEvento, 'Atualizando evento', 'Aguarde enquanto salvamos as alterações.', 'loading');

        try {
            await api.atualizarEvento(tituloAntigo, dadosAtualizados);
            
            showFeedback(resultadoAtualizarEvento, 'Evento atualizado', 'As alterações foram salvas com sucesso.');
            formAtualizarEvento.reset();

        } catch {
            console.error('Falha ao atualizar evento.');
            showFeedback(resultadoAtualizarEvento, 'Não foi possível atualizar o evento', 'Confira os dados e tente novamente.', 'error');
        }
    });
}
    const formDeletarEvento = document.getElementById('deletar-evento');
const resultadoDeletarEvento = document.getElementById('deletarEventoResultado');
    if (formDeletarEvento) {
        formDeletarEvento.addEventListener('submit', async (event) => {
            event.preventDefault();

            const token = localStorage.getItem('token');
            if (!token) {
                showFeedback(resultadoDeletarEvento, 'Acesso necessário', 'Entre na sua conta para excluir um evento.', 'error');
                window.location.hash = 'login';
                return;
            }

            const titulo = document.getElementById('titulo-evento-deletar').value;

            if (!titulo) {
                showFeedback(resultadoDeletarEvento, 'Informe o evento', 'Digite o título do evento que deseja excluir.', 'warning');
                return;
            }

            showFeedback(resultadoDeletarEvento, 'Excluindo evento', 'Aguarde enquanto processamos a solicitação.', 'loading');

            try {
                await api.deletarEvento(titulo);

                showFeedback(resultadoDeletarEvento, 'Evento excluído', 'O evento foi removido com sucesso.');
                formDeletarEvento.reset();

            } catch {
                console.error('Falha ao excluir evento.');
                showFeedback(resultadoDeletarEvento, 'Não foi possível excluir o evento', 'Confira o título e tente novamente.', 'error');
            }
        });
    };
});