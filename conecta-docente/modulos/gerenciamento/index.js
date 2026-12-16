import { $, element } from '../../core/dom.js';
import { modules } from '../index.js';
import { fields } from '../perfil/index.js';
const names = {titulo:'Título', autor:'Autor / estudante', autores:'Autores', ano:'Ano', descricao:'Descrição', url:'Link', pdf:'PDF', doi:'DOI', resumo:'Resumo', referencia:'Referência', palavrasChave:'Palavras-chave', periodico:'Periódico / evento', categoria:'Categoria', nome:'Nome', instituicao:'Instituição', campus:'Campus', area:'Área', bio:'Biografia', foto:'Link da foto', email:'E-mail'};
function field(parent, object, key) {
  const label = element('label', names[key] || key, 'form-label d-block mb-2');
  const input = element(['bio','descricao','resumo','referencia'].includes(key) ? 'textarea' : 'input', '', 'form-control');
  input.value = object[key] || '';
  input.addEventListener('input', () => { object[key] = input.value; });
  label.append(input); parent.append(label);
}
function button(parent, text, action, style = 'primary') {
  const node = element('button', text, 'btn btn-' + style + ' me-2 mt-2');
  node.addEventListener('click', action); parent.append(node);
}
export function editor(data, save, profile = false) {
  const root = $('editor'); root.replaceChildren();
  if (profile) {
    fields.forEach(key => field(root, data.perfil, key));
    const theme = element('select', '', 'form-select mb-3');
    for (const key of ['verde','azul','neutro']) theme.append(new Option(key, key));
    theme.value = data.tema; theme.setAttribute('aria-label','Tema');
    theme.onchange = () => { data.tema = theme.value; }; root.append(theme);
    for (const module of modules) {
      const label = element('label', module.label, 'd-block');
      const input = element('input', '', 'form-check-input me-2'); input.type = 'checkbox';
      input.checked = data.modulos.includes(module.id);
      input.onchange = () => { data.modulos = input.checked ? [...data.modulos, module.id] : data.modulos.filter(id => id !== module.id); };
      label.prepend(input); root.append(label);
    }
  } else {
    const module = modules.find(m => m.id === $('module').value);
    const records = data[module.id] ??= [];
    records.forEach((record, index) => {
      const card = element('article', '', 'card p-3 mb-3');
      module.fields.forEach(key => field(card, record, key));
      button(card, 'Excluir', () => { if (confirm('Excluir registro?')) { records.splice(index,1); editor(data,save); } }, 'outline-danger');
      root.append(card);
    });
    button(root, 'Adicionar registro', () => { records.push({titulo:''}); editor(data,save); }, 'outline-secondary');
  }
  button(root, 'Salvar rascunho e atualizar prévia', save);
}
