// essa pasta cria uma biblioteca de visuais reutilizáveis para retornar mensagens

export function mostrarFeedback(destino, titulo, mensagem, estado = 'informacao') {
    if (!destino) return;

    const elementoTitulo = document.createElement('h4');
    elementoTitulo.className = 'titulo-feedback';
    elementoTitulo.textContent = titulo;

    const elementoDescricao = document.createElement('p');
    elementoDescricao.className = 'mensagem-feedback';
    elementoDescricao.textContent = mensagem;

    destino.replaceChildren(elementoTitulo, elementoDescricao);
    destino.classList.add('resultado-feedback');
    destino.dataset.estado = estado;
    destino.setAttribute('role', estado === 'erro' ? 'alert' : 'status');
    destino.setAttribute('aria-live', estado === 'erro' ? 'assertive' : 'polite');
}

export function adicionarListaFeedback(destino, registros, renderizarRegistro) {
    if (!destino || !Array.isArray(registros) || registros.length === 0) return;

    const lista = document.createElement('ul');
    lista.className = 'lista-feedback';

    registros.forEach((registro) => {
        const item = document.createElement('li');
        renderizarRegistro(item, registro);
        lista.append(item);
    });

    destino.append(lista);
}

export function criarTituloFeedback(texto) {
    const elementoTitulo = document.createElement('h5');
    elementoTitulo.className = 'titulo-item-feedback';
    elementoTitulo.textContent = texto || 'Sem título';
    return elementoTitulo;
}

export function criarLinhaFeedback(rotulo, valor) {
    const linha = document.createElement('p');
    linha.className = 'linha-feedback';

    const elementoRotulo = document.createElement('strong');
    elementoRotulo.textContent = `${rotulo}:`;
    linha.append(elementoRotulo, document.createTextNode(` ${valor ?? 'Não informado'}`));

    return linha;
}

export function formatarDataFeedback(valor) {
    if (valor === null || valor === undefined || valor === '') return 'Data indisponível';

    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return 'Data indisponível';

    return data.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
}
