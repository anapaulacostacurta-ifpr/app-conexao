import {modules} from '../modulos/index.js';
import {fields} from '../modulos/perfil/index.js';
export function valid(v) {
 return !!v && typeof v.perfil?.nome==='string' && v.perfil.nome.trim().length>0 && v.perfil.nome.length<=200 && fields.every(k=>v.perfil[k]===undefined||typeof v.perfil[k]==='string') && Array.isArray(v.modulos) && v.modulos.every(id=>modules.some(m=>m.id===id)) && modules.every(m=>v[m.id]===undefined||Array.isArray(v[m.id])&&v[m.id].every(r=>r&&typeof r==='object'&&Object.values(r).every(x=>typeof x==='string')));
}
const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>typeof obj[k]==='string').map(k=>[k,obj[k]]));
export function publicData(data,email=false){
 const result={perfil:pick(data.perfil,fields.filter(k=>email||k!=='email')),tema:data.tema||'verde',modulos:[...new Set(data.modulos)]};
 for(const m of modules.filter(m=>result.modulos.includes(m.id))) result[m.id]=(data[m.id]||[]).map(r=>pick(r,m.fields));
 return result;
}
