import { $, say } from './core/dom.js';
import { render } from './core/render.js';
import { connect } from './core/firebase.js';
import { modules } from './modulos/index.js';
import { editor } from './modulos/gerenciamento/index.js';
const uid = new URLSearchParams(location.search).get('docente');
const seed = await fetch('dados/ana-paula.json').then(response => response.json());
let data = structuredClone(seed), user = null, backend = null;
const valid = value => value && typeof value.perfil?.nome === 'string' && Array.isArray(value.modulos) && value.modulos.every(id => modules.some(m => m.id === id)) && modules.every(m => value[m.id] === undefined || Array.isArray(value[m.id]) && value[m.id].every(r => r && typeof r === 'object' && Object.values(r).every(v => typeof v === 'string')));
function localData() {
  try { const saved = JSON.parse(localStorage.getItem('conecta-demo')); if (valid(saved)) return saved; } catch {}
  return structuredClone(seed);
}
async function save() {
  if (!valid(data)) throw Error('Dados inválidos.');
  if (user) await backend.write('docentesPrivados',user.uid,data);
  else localStorage.setItem('conecta-demo',JSON.stringify(data));
  render(data); say('Rascunho salvo.');
}
const safe = action => async (...args) => { try { await action(...args); } catch (error) { say(error.message); } };
const edit = profile => editor(data,safe(save),profile);
for (const module of modules) $('module').append(new Option(module.label,module.id));
$('module').onchange = () => edit(false);
$('profile').onclick = () => edit(true);
$('edit').onclick = () => {
  if (uid) return say('Abra a página inicial para gerenciar seu próprio portal.');
  $('admin').hidden = !$('admin').hidden;
  $('mode').textContent = user ? 'Conta Google autenticada' : 'Demonstração: rascunhos locais.';
  edit(true);
};
$('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = 'portal-docente.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
};
$('import').onchange = safe(async event => {
  if (!event.target.files.length) return;
  const value = JSON.parse(await event.target.files[0].text());
  if (!valid(value)) throw Error('Formato inválido.');
  data = value; await save(); edit(true);
});
$('publish').onclick = safe(async () => {
  if (!user) return say('Configure Firebase e entre com Google para publicar.');
  if (!valid(data)) throw Error('Dados inválidos.');
  await backend.write('docentesPublicos',user.uid,data);
  say('Publicado: ' + new URL('?docente='+user.uid,location.href).href);
});
$('unpublish').onclick = safe(async () => {
  if (user && confirm('Retirar portal público?')) { await backend.remove('docentesPublicos',user.uid); say('Portal retirado.'); }
});
$('login').onclick = () => say('Configure o Firebase para habilitar o login.');
if (!uid) { data = localData(); render(data); }
try {
  backend = await connect();
  if (backend) {
    $('login').onclick = safe(backend.login); $('logout').onclick = safe(backend.logout);
    if (uid) {
      const published = await backend.read('docentesPublicos',uid);
      if (published && valid(published)) render(published); else say('Portal não publicado.');
    }
    backend.observe(safe(async account => {
      user = account; $('logout').hidden = !user; $('login').hidden = !!user; $('admin').hidden = true;
      if (uid) return;
      if (user) data = await backend.read('docentesPrivados',user.uid) || {perfil:{nome:user.displayName||'',email:user.email||'',foto:user.photoURL||''},modulos:modules.map(m=>m.id),tema:'verde'};
      else data = localData();
      render(data);
    }));
  } else if (uid) say('Firebase não configurado.');
} catch (error) { say('Não foi possível conectar: '+error.message); }
