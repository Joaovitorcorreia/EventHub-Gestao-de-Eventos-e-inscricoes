import { api } from './api.js';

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
                alert("Você precisa estar logado para cadastrar um evento.");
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

            try {
                await api.cadastrarEvento(dadosEvento);
                if (resultadoCadastroEvento) {
                    resultadoCadastroEvento.textContent = "Evento cadastrado com sucesso!";
                    resultadoCadastroEvento.style.color = "green";
                }
            } catch (error) {
                console.error('Erro ao cadastrar evento:', error);
                if (resultadoCadastroEvento) {
                    resultadoCadastroEvento.textContent = "Erro ao cadastrar evento.";
                    resultadoCadastroEvento.style.color = "red";
                }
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
                alert("Você precisa estar logado para listar os eventos.");
                window.location.hash = 'login';
                return;
            }

            try {
                const eventos = await api.verificarEvento();

                if (resultadoListarEventos) {
                    resultadoListarEventos.innerHTML = '';

                    if (eventos.length === 0) {
                        resultadoListarEventos.textContent = "Você ainda não criou nenhum evento.";
                        resultadoListarEventos.style.color = "black";
                        return;
                    }

                    let html = '<ul>';
                    eventos.forEach(evento => {
                        const dataFormatada = new Date(evento.data).toLocaleString('pt-BR', {
                            dateStyle: 'short',
                            timeStyle: 'short'
                        });

                        html += `<li>
                            <strong>Título:</strong> ${evento.titulo}<br>
                            <strong>Descrição:</strong> ${evento.descricao}<br>
                            <strong>Data:</strong> ${dataFormatada}<br>
                            <strong>Capacidade:</strong> ${evento.capacidade}<br>
                            <hr>
                        </li>`;
                    });
                    html += '</ul>';

                    resultadoListarEventos.innerHTML = html;
                    resultadoListarEventos.style.color = "black";
                }
            } catch (erro) {
                if (resultadoListarEventos) {
                    resultadoListarEventos.textContent = `Erro ao verificar: ${erro.message}`;
                    resultadoListarEventos.style.color = "red";
                }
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
            alert("Você precisa estar logado para atualizar o evento.");
            window.location.hash = 'login';
            return;
        }

        // Pega o título ANTIGO para achar o evento no banco (usaremos ele como identificador)
        const tituloAntigo = document.getElementById('titulo-antigo-evento').value;
        
        if (!tituloAntigo) {
            alert("Você precisa digitar o título do evento que deseja atualizar.");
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
            alert("Preencha pelo menos um campo para atualizar.");
            return;
        }

        if (resultadoAtualizarEvento) resultadoAtualizarEvento.textContent = "Atualizando evento...";

        try {
            // AQUI: Passa o título antigo e os dados novos
            const resposta = await api.atualizarEvento(tituloAntigo, dadosAtualizados);
            
            if (resultadoAtualizarEvento) {
                resultadoAtualizarEvento.textContent = `Evento Atualizado com Sucesso!\n${JSON.stringify(resposta, null, 2)}`;
                resultadoAtualizarEvento.style.color = "green";
            }
            formAtualizarEvento.reset();

        } catch (erro) {
            if (resultadoAtualizarEvento) {
                resultadoAtualizarEvento.textContent = `Erro ao atualizar: ${erro.message}`;
                resultadoAtualizarEvento.style.color = "red";
            }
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
                alert("Você precisa estar logado para deletar o evento.");
                window.location.hash = 'login';
                return;
            }

            const titulo = document.getElementById('titulo-evento-deletar').value;

            if (!titulo) {
                alert("Você precisa digitar o título do evento que deseja deletar.");
                return;
            }

            if (resultadoDeletarEvento) resultadoDeletarEvento.textContent = "Deletando evento...";

            try {
                const resposta = await api.deletarEvento(titulo);

                if (resultadoDeletarEvento) {
                    resultadoDeletarEvento.textContent = `Evento Deletado com Sucesso!\n${JSON.stringify(resposta, null, 2)}`;
                    resultadoDeletarEvento.style.color = "green";
                }
                formDeletarEvento.reset();

            } catch (erro) {
                if (resultadoDeletarEvento) {
                    resultadoDeletarEvento.textContent = `Erro ao deletar: ${erro.message}`;
                    resultadoDeletarEvento.style.color = "red";
                }
            }
        });
    };
});