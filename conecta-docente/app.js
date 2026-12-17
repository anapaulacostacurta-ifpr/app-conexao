import {$,say} from './core/dom.js';
import {render} from './core/render.js';
import {connect} from './core/firebase.js';
import {modules} from './modulos/index.js';
import {editor} from './modulos/gerenciamento/index.js';
import {catalogo} from './modulos/catalogo/index.js';
import {valid,publicData} from './servicos/publicacao.js';
const params=new URLSearchParams(location.search), uid=params.get('uid')||params.get('docente');
const manage=location.pathname.endsWith('/gerenciamento.html');
const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Falha ao carregar '+path);return r.json();};
let seed,config,backend,user,data,authorized=false,revision=0;
const safe=fn=>async(...args)=>{try{await fn(...args);}catch(e){console.error(e);say(e.code==='permission-denied'?'Acesso negado. Confira seu cadastro e as regras do Firestore.':e.code==='auth/popup-blocked'?'Permita pop-ups para entrar com Google.':e.message);}};
const ownSeed=account=>!!account&&(config.seedOwnerUid?account.uid===config.seedOwnerUid:account.emailVerified&&account.email?.toLowerCase()===config.seedOwnerEmail?.toLowerCase());
const fallback=()=>({uid:'ana-paula',portal:seed});
async function showCatalog(){let entries=[];if(backend)try{entries=(await backend.list()).filter(e=>valid(e.portal));}catch(e){say('Catálogo online indisponível. Exibindo portal inicial.');} if(!config.seedOwnerUid)entries.unshift(fallback()); entries.sort((a,b)=>a.portal.perfil.nome.localeCompare(b.portal.perfil.nome,'pt-BR'));catalogo(entries);}
async function showPortal(){if(uid==='ana-paula'&&!config.seedOwnerUid){render(seed);return;} if(!backend)throw Error('Portal online indisponível.'); const p=await backend.read('docentesPublicos',uid==='ana-paula'?config.seedOwnerUid:uid);if(valid(p))render(p);else say('Portal não publicado.');}
function requireOwner(){if(!authorized||!user||!data)throw Error('Somente professores aprovados podem gerenciar portais.');return user.uid;}
async function save(){const id=requireOwner();if(!valid(data))throw Error('Dados inválidos.');await backend.write('docentesPrivados',id,data);render(data);say('Rascunho salvo. A prévia não é pública.');}
const edit=profile=>editor(data,safe(save),profile);
for(const m of modules)$('module').append(new Option(m.label,m.id));
$('module').onchange=()=>edit(false);$('profile').onclick=()=>edit(true);
$('edit').onclick=()=>location.assign('gerenciamento.html');
$('export').onclick=safe(()=>{requireOwner();const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='portal-docente.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('import').onchange=safe(async e=>{const id=requireOwner();if(!e.target.files.length)return;const v=JSON.parse(await e.target.files[0].text());if(!valid(v))throw Error('Formato inválido.');if(requireOwner()!==id)return;data=v;await save();edit(true);});
$('publish').onclick=safe(async()=>{const id=requireOwner();if(!valid(data))throw Error('Dados inválidos.');if(!confirm('Publicar os módulos selecionados e seus registros na internet?'))return;await backend.write('docentesPrivados',id,data);await backend.write('docentesPublicos',id,publicData(data,$('publicEmail').checked));say('Publicado. Abra o catálogo para conferir.');});
$('unpublish').onclick=safe(async()=>{const id=requireOwner();if(confirm('Retirar portal do catálogo?')){await backend.remove('docentesPublicos',id);say('Publicação online retirada.');}});
$('login').onclick=()=>say('Conectando ao Firebase. Aguarde.');
async function session(account){const token=++revision;authorized=false;user=null;data=null;$('admin').hidden=true;$('edit').hidden=true;$('editor').replaceChildren();if(manage){$('public').replaceChildren();$('nav').replaceChildren();$('institution').textContent='';}$('login').hidden=!!account;$('logout').hidden=!account;if(!account){if(manage)say('Entre com Google para gerenciar seu portal.');return;}const p=await backend.profile(account.uid);if(token!==revision)return;if(!account.emailVerified||p?.role!=='teacher'||p?.status!=='active'){say('Acesso ao gerenciamento reservado a professores aprovados no App Conexão.');return;}user=account;authorized=true;$('edit').hidden=false;if(!manage)return;const draft=await backend.read('docentesPrivados',account.uid);if(token!==revision)return;data=draft|| (ownSeed(account)?structuredClone(seed):{perfil:{nome:p.name||account.displayName||'',instituicao:p.institution||'',campus:p.campus||'',email:account.email||''},modulos:modules.map(m=>m.id),tema:'verde'});if(!valid(data))throw Error('Rascunho inválido.');$('admin').hidden=false;$('mode').textContent='Professor aprovado • Prévia privada';$('publicEmail').checked=false;render(data);edit(true);say('Gerenciamento autorizado.');}
try{[seed,config]=await Promise.all([json('dados/ana-paula.json'),json('firebase-docente.json')]);if(!manage&&!uid)catalogo(config.seedOwnerUid?[]:[fallback()]);if(uid==='ana-paula'&&!config.seedOwnerUid)render(seed);backend=await connect(config);if(backend){$('login').onclick=safe(backend.login);$('logout').onclick=safe(backend.logout);backend.observe(safe(session));}else $('login').onclick=()=>say('Firebase desabilitado.');if(!manage){if(uid)await showPortal();else await showCatalog();}}catch(e){console.error(e);say('Não foi possível inicializar: '+e.message);}
