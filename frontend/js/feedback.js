// essa pasta cria uma biblioteca de visuais reutilizáveis para retornar mensagens

export function showFeedback(target, title, message, state = 'info') {
    if (!target) return;

    const heading = document.createElement('h4');
    heading.className = 'feedback-title';
    heading.textContent = title;

    const description = document.createElement('p');
    description.className = 'feedback-message';
    description.textContent = message;

    target.replaceChildren(heading, description);
    target.classList.add('feedback-result');
    target.dataset.state = state;
    target.setAttribute('role', state === 'error' ? 'alert' : 'status');
    target.setAttribute('aria-live', state === 'error' ? 'assertive' : 'polite');
}

export function appendFeedbackList(target, records, renderRecord) {
    if (!target || !Array.isArray(records) || records.length === 0) return;

    const list = document.createElement('ul');
    list.className = 'feedback-list';

    records.forEach((record) => {
        const item = document.createElement('li');
        renderRecord(item, record);
        list.append(item);
    });

    target.append(list);
}

export function createFeedbackTitle(text) {
    const heading = document.createElement('h5');
    heading.className = 'feedback-item-title';
    heading.textContent = text || 'Sem título';
    return heading;
}

export function createFeedbackLine(label, value) {
    const line = document.createElement('p');
    line.className = 'feedback-line';

    const labelElement = document.createElement('strong');
    labelElement.textContent = `${label}:`;
    line.append(labelElement, document.createTextNode(` ${value ?? 'Não informado'}`));

    return line;
}

export function formatFeedbackDate(value) {
    if (value === null || value === undefined || value === '') return 'Data indisponível';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Data indisponível';

    return date.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
}
