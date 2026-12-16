import { element, link } from '../../core/dom.js';
export const fields = ['nome', 'instituicao', 'campus', 'area', 'bio', 'foto', 'email'];
export function hero(profile) {
  const section = element('section', '', 'hero rounded-4 p-4 mb-4 d-flex flex-column flex-md-row align-items-md-center gap-4');
  section.id = 'inicio';
  if (profile.foto) {
    const image = element('img', '', 'rounded-circle');
    image.src = link(profile.foto, '').href || '';
    image.alt = 'Fotografia de ' + profile.nome;
    section.append(image);
  }
  const text = element('div');
  text.append(element('small', profile.area), element('h1', profile.nome), element('p', profile.bio));
  if (profile.email) text.append(element('p', profile.email));
  section.append(text);
  return section;
}
