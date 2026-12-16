export const $ = id => document.getElementById(id);
export function element(tag, text = '', classes = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = classes;
  return node;
}
export function link(url, text) {
  try {
    const target = new URL(url, location.href);
    if (!['https:', 'http:', 'file:'].includes(target.protocol)) return element('span');
    const node = element('a', text);
    node.href = target.href;
    return node;
  } catch { return element('span'); }
}
export const say = text => { $('status').textContent = text; };
