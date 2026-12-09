import { api } from './api.js';
import {
    adicionarListaFeedback,
    criarLinhaFeedback,
    criarTituloFeedback,
    formatarDataFeedback,
    mostrarFeedback
} from './feedback.js';

document.addEventListener('DOMContentLoaded', () => {

    const formCadastroEvento = document.getElementById('formularioCriarEvento');
    const resultadoCadastroEvento = document.getElementById('resultadoCriarEvento');
    if (formCadastroEvento) {
        const inputEmailOrganizador = document.getElementById('email-organizador');
        const emailLogado = localStorage.getItem('emailAcesso');
        if (inputEmailOrganizador && emailLogado) {
            inputEmailOrganizador.value = emailLogado;
        }

        formCadastroEvento.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoCadastroEvento, 'Acesso necessário', 'Entre na sua conta para cadastrar um evento.', 'erro');
                window.location.hash = 'acesso';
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

            mostrarFeedback(resultadoCadastroEvento, 'Criando evento', 'Aguarde enquanto salvamos os dados.', 'carregamento');

            try {
                await api.cadastrarEvento(dadosEvento);
                mostrarFeedback(resultadoCadastroEvento, 'Evento criado', 'Seu evento foi cadastrado com sucesso.');
            } catch {
                console.error('Falha ao cadastrar evento.');
                mostrarFeedback(resultadoCadastroEvento, 'Não foi possível criar o evento', 'Confira os dados e tente novamente.', 'erro');
            }
        });
    }

    const formListarEventos = document.getElementById('formularioListarEventos');
    const resultadoListarEventos = document.getElementById('resultadoListarEventos');
    if (formListarEventos) {
        formListarEventos.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoListarEventos, 'Acesso necessário', 'Entre na sua conta para consultar seus eventos.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            mostrarFeedback(resultadoListarEventos, 'Consultando eventos', 'Aguarde enquanto carregamos seus eventos.', 'carregamento');
            try {
                const eventos = await api.verificarEvento();

                if (!Array.isArray(eventos)) throw new TypeError('Formato de eventos inválido.');
                if (eventos.length === 0) {
                    mostrarFeedback(resultadoListarEventos, 'Nenhum evento cadastrado', 'Seus eventos serão exibidos aqui quando forem criados.');
                    return;
                }

                const quantidade = eventos.length === 1 ? '1 evento encontrado.' : `${eventos.length} eventos encontrados.`;
                mostrarFeedback(resultadoListarEventos, 'Seus eventos', quantidade);
                adicionarListaFeedback(resultadoListarEventos, eventos, (item, evento) => {
                    item.append(criarTituloFeedback(evento.titulo));
                    item.append(criarLinhaFeedback('Descrição', evento.descricao));
                    item.append(criarLinhaFeedback('Data', formatarDataFeedback(evento.data)));
                    item.append(criarLinhaFeedback('Capacidade', evento.capacidade));
                });
            } catch {
                console.error('Falha ao consultar eventos cadastrados.');
                mostrarFeedback(resultadoListarEventos, 'Não foi possível consultar os eventos', 'Tente novamente mais tarde.', 'erro');
            }
        });
    }

    const formAtualizarEvento = document.getElementById('formularioAtualizarEvento');
    const resultadoAtualizarEvento = document.getElementById('resultadoAtualizarEvento');
    if (formAtualizarEvento) {
    formAtualizarEvento.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const token = localStorage.getItem('token');
        if (!token) {
            mostrarFeedback(resultadoAtualizarEvento, 'Acesso necessário', 'Entre na sua conta para atualizar um evento.', 'erro');
            window.location.hash = 'acesso';
            return;
        }

        // Pega o título ANTIGO para achar o evento no banco (usaremos ele como identificador)
        const tituloAntigo = document.getElementById('titulo-antigo-evento').value;
        
        if (!tituloAntigo) {
            mostrarFeedback(resultadoAtualizarEvento, 'Informe o evento', 'Digite o título atual do evento que deseja alterar.', 'aviso');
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
            mostrarFeedback(resultadoAtualizarEvento, 'Nenhuma alteração', 'Preencha ao menos um campo para atualizar o evento.', 'aviso');
            return;
        }

        mostrarFeedback(resultadoAtualizarEvento, 'Atualizando evento', 'Aguarde enquanto salvamos as alterações.', 'carregamento');

        try {
            await api.atualizarEvento(tituloAntigo, dadosAtualizados);
            
            mostrarFeedback(resultadoAtualizarEvento, 'Evento atualizado', 'As alterações foram salvas com sucesso.');
            formAtualizarEvento.reset();

        } catch {
            console.error('Falha ao atualizar evento.');
            mostrarFeedback(resultadoAtualizarEvento, 'Não foi possível atualizar o evento', 'Confira os dados e tente novamente.', 'erro');
        }
    });
}
    const formDeletarEvento = document.getElementById('formularioExcluirEvento');
const resultadoDeletarEvento = document.getElementById('resultadoExcluirEvento');
    if (formDeletarEvento) {
        formDeletarEvento.addEventListener('submit', async (event) => {
            event.preventDefault();

            const token = localStorage.getItem('token');
            if (!token) {
                mostrarFeedback(resultadoDeletarEvento, 'Acesso necessário', 'Entre na sua conta para excluir um evento.', 'erro');
                window.location.hash = 'acesso';
                return;
            }

            const titulo = document.getElementById('titulo-evento-deletar').value;

            if (!titulo) {
                mostrarFeedback(resultadoDeletarEvento, 'Informe o evento', 'Digite o título do evento que deseja excluir.', 'aviso');
                return;
            }

            mostrarFeedback(resultadoDeletarEvento, 'Excluindo evento', 'Aguarde enquanto processamos a solicitação.', 'carregamento');

            try {
                await api.deletarEvento(titulo);

                mostrarFeedback(resultadoDeletarEvento, 'Evento excluído', 'O evento foi removido com sucesso.');
                formDeletarEvento.reset();

            } catch {
                console.error('Falha ao excluir evento.');
                mostrarFeedback(resultadoDeletarEvento, 'Não foi possível excluir o evento', 'Confira o título e tente novamente.', 'erro');
            }
        });
    };
});