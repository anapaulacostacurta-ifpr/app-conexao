import { $, element, link } from './dom.js';
import { modules } from '../modulos/index.js';
import { hero } from '../modulos/perfil/index.js';
export function render(data) {
  document.body.dataset.theme = data.tema;
  $('institution').textContent = [data.perfil.instituicao, data.perfil.campus].filter(Boolean).join(' • ');
  $('nav').replaceChildren(link('#inicio', 'Início'));
  $('public').replaceChildren(hero(data.perfil));
  for (const module of modules.filter(m => data.modulos.includes(m.id))) {
    $('nav').append(link('#' + module.id, module.label));
    const section = element('section', '', 'mb-5');
    section.id = module.id;
    section.append(element('h2', module.label, 'h4 border-bottom pb-2'));
    const grid = element('div', '', 'row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3');
    for (const record of data[module.id] || []) {
      const col = element('div', '', 'col');
      const card = element('article', '', 'card record h-100 p-3');
      card.append(element('h3', record.titulo || record.title, 'h5'), element('strong', [record.autores || record.autor, record.ano].filter(Boolean).join(' • ')), element('p', record.descricao || record.resumo || ''));
      for (const key of ['categoria', 'periodico', 'palavrasChave', 'referencia']) if (record[key]) card.append(element('p', record[key], 'small'));
      for (const [key, label] of [['url','Acessar trabalho'],['pdf','PDF'],['doi','DOI']]) {
        if (record[key]) card.append(link(key === 'doi' && !record[key].startsWith('http') ? 'https://doi.org/' + record[key] : record[key], label));
      }
      col.append(card); grid.append(col);
    }
    if (!grid.children.length) grid.append(element('p', 'Nenhum registro publicado.'));
    section.append(grid); $('public').append(section);
  }
}
