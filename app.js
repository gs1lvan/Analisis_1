'use strict';
const {groups, resources, cards: seedCards} = window.MATERIALS;
const studyPacks = window.DOCUMENT_STUDY || {};
const KEY = 'compas-analisis-v1';
const byId = Object.fromEntries(resources.map(r => [r.id, r]));
const groupById = Object.fromEntries(groups.map(g => [g.id, g]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const blankState = () => ({app:'compas', version:1, status:{}, notes:{}, favorites:[], ratings:{}, customCards:[], tests:{}, last:null});
let state = blankState(), storageOK = true;
function validateState(x) {
  if (!x || x.app !== 'compas' || x.version !== 1) throw Error('Esta copia no corresponde a Compás.');
  const s = blankState();
  if (x.status && typeof x.status === 'object') for (const [id,v] of Object.entries(x.status)) if (byId[id] && ['pending','reading','done'].includes(v)) s.status[id] = v;
  if (x.notes && typeof x.notes === 'object') for (const [id,v] of Object.entries(x.notes)) if (byId[id] && typeof v === 'string') s.notes[id] = v.slice(0,100000);
  if (Array.isArray(x.favorites)) s.favorites = [...new Set(x.favorites.filter(id => byId[id]))];
  if (Array.isArray(x.customCards)) {
    const seen = new Set();
    for (const c of x.customCards.slice(0,2000)) {
      if (!c || typeof c.id !== 'string' || !/^user-[a-zA-Z0-9-]+$/.test(c.id) || seen.has(c.id) || typeof c.q !== 'string' || !c.q.trim() || typeof c.a !== 'string' || !c.a.trim()) continue;
      seen.add(c.id);
      const source = byId[c.source] ? c.source : null;
      s.customCards.push({id:c.id,q:c.q.slice(0,1000),a:c.a.slice(0,4000),source,page:1,group:source ? byId[source].group : 'personal'});
    }
  }
  const validCards = new Set([...seedCards, ...s.customCards].map(c => c.id));
  if (x.ratings && typeof x.ratings === 'object') for (const [id,v] of Object.entries(x.ratings)) if (validCards.has(id) && ['again','known'].includes(v)) s.ratings[id] = v;
  if (x.tests && typeof x.tests === 'object') for (const [id,v] of Object.entries(x.tests)) {
    const total = studyPacks[id]?.questions.length;
    if (!v || !total || v.total !== total || !Number.isInteger(v.attempts) || v.attempts < 1 || !Number.isInteger(v.best) || !Number.isInteger(v.last) || v.best < 0 || v.best > total || v.last < 0 || v.last > v.best) continue;
    s.tests[id] = {attempts:Math.min(v.attempts,100000), best:v.best, last:v.last, total};
  }
  if (x.last && byId[x.last.id]) s.last = {id:x.last.id, page:Math.max(0,Math.min(byId[x.last.id].pages.length-1,Number.isInteger(x.last.page) ? x.last.page : 0))};
  return s;
}
try { const stored = localStorage.getItem(KEY); if(stored) state = validateState(JSON.parse(stored)); } catch(e) { storageOK = false; }
function save() {try {localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;return true;} catch(e) {storageOK=false;toast('El navegador no ha guardado los cambios. Descarga una copia del progreso.');return false;}}
function toast(msg) {$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3800);}
let section = 'inicio', query = '', groupFilter = 'all', statusFilter = 'all';
let readerId = null, pageIndex = 0, reviewGroup = 'all', deck = [], deckIndex = 0, revealed = false, sessionDone = false;
const statusNames = {pending:'Pendiente',reading:'En estudio',done:'Estudiado'};
const symbols = ['𝄞','♬','♮','♫','𝄢'];
function allCards(){return [...seedCards,...state.customCards];}
function statusOf(id){return state.status[id] || 'pending';}
function studied(){return resources.filter(r=>statusOf(r.id)==='done').length;}
function known(){return allCards().filter(c=>state.ratings[c.id]==='known').length;}
function nav() {
  $('#nav').innerHTML = [['inicio','⌂','Inicio'],['apuntes','▤','Apuntes'],['repasar','♧','Repasar'],['cuaderno','✎','Mi cuaderno']].map(([id,icon,label])=>`<a href="#${id}" class="navlink ${section===id?'active':''}" ${section===id?'aria-current="page"':''}><span class="navicon" aria-hidden="true">${icon}</span>${label}</a>`).join('');
}
const materialSections = [
  {id:'trimester', title:'Primer trimestre · PAU', summary:'3 carpetas · 30 documentos'},
  {id:'additional', title:'Documentos adicionales', summary:'2 carpetas · 19 documentos'}
];
function folderOptions(selected) {
  return materialSections.map(block=>`<optgroup label="${esc(block.title)}">${groups.filter(g=>g.category===block.id).map(g=>`<option value="${g.id}" ${selected===g.id?'selected':''}>${esc(g.title)}</option>`).join('')}</optgroup>`).join('');
}
function groupCard(g,i) {
  const docs = resources.filter(r=>r.group===g.id), done=docs.filter(r=>statusOf(r.id)==='done').length;
  return `<button class="group-card" data-action="group" data-id="${g.id}"><span class="group-symbol" aria-hidden="true">${symbols[i]}</span><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p><div class="group-meta">${docs.length} documentos · ${done} estudiados<div class="progressbar"><i style="width:${100*done/docs.length}%"></i></div></div></button>`;
}
function home() {
  const last=state.last && byId[state.last.id];
  return `<section class="hero"><div class="hero-content"><span class="eyebrow">APUNTES ABIERTOS. IDEAS CLARAS.</span><h1>La música,<br>paso a paso.</h1><p>Las tres carpetas PAU del primer trimestre y tus dos carpetas de documentos adicionales, con sus nombres originales.</p><button class="button primary" data-action="library">Abrir mis apuntes</button></div><div class="hero-art" aria-hidden="true"><img src="${byId.r002.pages[0]}" alt=""></div></section>
  <div class="stats"><div class="stat"><strong>49</strong><span>documentos reunidos</span></div><div class="stat"><strong>${studied()}<span> / 49</span></strong><span>documentos estudiados</span></div><div class="stat"><strong>${known()}<span> / ${allCards().length}</span></strong><span>tarjetas aprendidas</span></div></div>
  ${last?`<div class="continue-card"><div><span class="eyebrow">DONDE LO DEJASTE</span><h3>${esc(last.title)}</h3><p>${esc(groupById[last.group].title)} · Página ${state.last.page+1}</p></div><button class="button" data-action="resume">Continuar leyendo</button></div>`:''}
  <div class="continue-card study-callout"><div><span class="eyebrow">REPASA TUS TEXTOS</span><h3>Resumen, tarjetas y test final</h3><p>${Object.keys(studyPacks).length} documentos con repaso al terminar la lectura. Cada pregunta incluye explicación y referencia a su página.</p></div><button class="button primary" data-action="study-library">Ver documentos con repaso</button></div>
  <p class="material-intro">Las carpetas PAU 1, 2 y 3 pertenecen al mismo primer trimestre. La numeración identifica las carpetas.</p>${materialSections.map(block=>`<section aria-label="${esc(block.title)}"><div class="section-heading"><h2>${esc(block.title)}</h2><small>${esc(block.summary)}</small></div><div class="groups">${groups.filter(g=>g.category===block.id).map(g=>groupCard(g,groups.indexOf(g))).join('')}</div></section>`).join('')}
  <div class="section-heading"><h2>¿Probamos lo que recuerdas?</h2></div><div class="continue-card"><div><h3>Del papel a la memoria</h3><p>Tarjetas sobre autores, obras y conceptos, con su documento de referencia.</p></div><button class="button primary" data-action="review">Empezar repaso</button></div>`;
}
function docRow(r) {
  const fav=state.favorites.includes(r.id), st=statusOf(r.id);
  return `<article class="doc-row"><img class="doc-thumb" src="${r.pages[0]}" alt="" loading="lazy"><div class="doc-info"><button class="doc-title" data-action="open" data-id="${r.id}">${esc(r.title)}</button><p>${esc(groupById[r.group].title)} · ${r.format} · ${r.pages.length} ${r.pages.length===1?'página':'páginas'}</p><span class="statusbadge ${st}">${statusNames[st]}</span>${studyPacks[r.id]?`<span class="study-badge">Resumen · ${studyPacks[r.id].cards.length} tarjetas · Test final</span>`:''}</div><button class="star ${fav?'selected':''}" data-action="favorite" data-id="${r.id}" aria-label="${fav?'Quitar de':'Añadir a'} favoritos: ${esc(r.title)}" aria-pressed="${fav}">${fav?'★':'☆'}</button><button class="button small" data-action="open" data-id="${r.id}">Estudiar</button></article>`;
}
function library() {
  return `<div class="page-intro"><span class="eyebrow">TU BIBLIOTECA PERSONAL</span><h1>Todos tus apuntes.</h1><p>Tres carpetas PAU del primer trimestre y dos carpetas de documentos adicionales. Selecciona una carpeta para ver su contenido.</p></div><div class="filters"><input id="search" class="search" type="search" aria-label="Buscar por título o autor" placeholder="Buscar por título o autor…" value="${esc(query)}"><select id="group-filter" aria-label="Filtrar carpeta"><option value="all">Todas las carpetas</option>${folderOptions(groupFilter)}</select></div><div class="filter-tabs" aria-label="Filtrar por progreso">${[['all','Todos'],['study','Con repaso'],['pending','Pendientes'],['reading','En estudio'],['done','Estudiados'],['favorites','Favoritos']].map(([s,l])=>`<button class="chip ${statusFilter===s?'active':''}" data-action="status-filter" data-id="${s}" aria-pressed="${statusFilter===s}">${l}</button>`).join('')}</div><div id="results"></div>`;
}
function filterResults() {
  const list=resources.filter(r=>(groupFilter==='all'||r.group===groupFilter) && (!query||norm(r.title+' '+r.filename).includes(norm(query))) && (statusFilter==='all'||(statusFilter==='study'?!!studyPacks[r.id]:statusFilter==='favorites'?state.favorites.includes(r.id):statusOf(r.id)===statusFilter)));
  $('#results').innerHTML = `<p class="list-caption" role="status">${list.length} ${list.length===1?'documento':'documentos'}</p><div class="document-list">${list.length?list.map(docRow).join(''):'<div class="empty"><h3>No hay documentos con estos filtros</h3><p>Prueba otra palabra o cambia la carpeta y el estado.</p></div>'}</div>`;
}
function startReview(onlyPending=false) {
  const list=allCards().filter(c=>(reviewGroup==='all'||c.group===reviewGroup)&&(!onlyPending||state.ratings[c.id]!=='known'));
  deck=list.slice();for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  deckIndex=0;revealed=false;sessionDone=false;
}
function review() {
  return `<div class="page-intro"><span class="eyebrow">RECORDAR TAMBIÉN SE ENTRENA</span><h1>Un poco de repaso.</h1><p>Intenta responder antes de descubrir la solución. Tú decides qué sabes y qué conviene volver a mirar.</p></div><div class="review-toolbar"><select id="review-group" aria-label="Elegir bloque de repaso"><option value="all">Todos los bloques</option>${folderOptions(reviewGroup)}<option value="personal" ${reviewGroup==='personal'?'selected':''}>Mis tarjetas sin documento</option></select><button class="button" data-action="new-card">Crear mi tarjeta</button></div><div id="flash-area" class="flash-area"></div><p class="session-hint">Las respuestas son un punto de partida basado en tus materiales. No son un examen corregido automáticamente. El ZIP no contiene grabaciones de audio.</p>`;
}
function renderFlash() {
  const target=$('#flash-area');if(!target)return;
  if(!deck.length){target.innerHTML='<div class="empty"><h3>No hay tarjetas para este repaso</h3><p>Puedes elegir otro bloque o crear una tarjeta propia.</p><button class="button" data-action="review-restart" style="margin-top:20px">Ver todas las del bloque</button></div>';return;}
  if(sessionDone){target.innerHTML=`<div class="flashcard"><span class="eyebrow">SESIÓN COMPLETADA</span><h2>Un paso más.</h2><p>Has revisado ${deck.length} tarjetas. De ellas, ${deck.filter(c=>state.ratings[c.id]==='known').length} están marcadas como aprendidas.</p><div class="review-actions"><button class="button" data-action="review-pending">Repasar pendientes</button><button class="button primary" data-action="review-restart">Repetir bloque</button></div></div>`;return;}
  const c=deck[deckIndex],src=byId[c.source];
  target.innerHTML=`<div class="flash-meta"><span>Tarjeta ${deckIndex+1} de ${deck.length}</span><span>${state.ratings[c.id]==='known'?'Ya aprendida':state.ratings[c.id]==='again'?'Para repasar':'Por descubrir'}</span></div><div class="flashcard"><span class="eyebrow">${revealed?'RESPUESTA':'PIENSA LA RESPUESTA'}</span><h2>${esc(c.q)}</h2>${revealed?`<p class="answer">${esc(c.a)}</p><div class="source">${src?`Referencia: <button data-action="card-source" data-id="${src.id}" data-page="${c.page||1}">${esc(src.title)} · p. ${c.page||1}</button>`:'Tarjeta personal · Respuesta escrita por ti'}</div>`:'<button class="button primary" data-action="reveal">Ver respuesta</button>'}</div><div class="review-actions">${revealed?'<button class="button" data-action="rate" data-id="again">Volver a repasar</button><button class="button primary" data-action="rate" data-id="known">Ya la sé</button>':''}</div>`;
}
function notebook() {
  const notes=resources.filter(r=>state.notes[r.id]?.trim()),pct=Math.round(100*studied()/resources.length);
  return `<div class="page-intro"><span class="eyebrow">IDEAS QUE SE QUEDAN</span><h1>Mi cuaderno.</h1><p>Tu progreso, tus anotaciones y las preguntas que has creado durante el estudio.</p></div><div class="summary-panel"><span class="mini-label">DOCUMENTOS ESTUDIADOS</span><div class="summary-count">${studied()} <span style="font-size:20px;color:var(--muted)">de 49</span></div><div class="progressbar" role="progressbar" aria-label="Documentos estudiados" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><p>${known()} de ${allCards().length} tarjetas aprendidas · ${state.favorites.length} favoritos</p><button class="button primary" data-action="backup">Guardar copia del progreso</button> <button class="button" data-action="import">Recuperar copia</button></div><div class="section-heading"><h2>Mis notas</h2><small>${notes.length} ${notes.length===1?'documento':'documentos'}</small></div><div class="note-list">${notes.length?notes.map(r=>`<article class="note-card"><h3>${esc(r.title)}</h3><p>${esc(state.notes[r.id])}</p><button class="button small" data-action="open" data-id="${r.id}">Abrir y editar</button></article>`).join(''):'<div class="empty"><h3>Tu cuaderno está por estrenar</h3><p>Abre un documento y escribe una idea o una duda. Aparecerá aquí.</p></div>'}</div><div class="section-heading"><h2>Mis tarjetas</h2><button class="button small" data-action="new-card">Crear tarjeta</button></div>${state.customCards.length?state.customCards.map(c=>`<article class="custom-card"><div><b>${esc(c.q)}</b><p>${esc(c.a)}</p></div><button class="iconbutton" data-action="delete-card" data-id="${esc(c.id)}" aria-label="Eliminar tarjeta">×</button></article>`).join(''):'<p>Todavía no has creado tarjetas propias.</p>'}`;
}
function render() {
  nav();$('#main').innerHTML=({inicio:home,apuntes:library,repasar:review,cuaderno:notebook})[section]();
  if(!storageOK)$('#main').insertAdjacentHTML('afterbegin','<div class="storage-warning">No se ha podido acceder al guardado del navegador. Guarda una copia de tu progreso antes de cerrar.</div>');
  if(section==='apuntes')filterResults();if(section==='repasar')renderFlash();
}
function go(to){if(location.hash==='#'+to){section=to;render();}else location.hash=to;}
window.addEventListener('hashchange',()=>{section=['inicio','apuntes','repasar','cuaderno'].includes(location.hash.slice(1))?location.hash.slice(1):'inicio';if(section==='repasar'&&!deck.length)startReview();render();window.scrollTo(0,0);});
function openReader(id,page=0) {
  const r=byId[id];if(!r)return;readerId=id;pageIndex=Math.max(0,Math.min(r.pages.length-1,page));
  resetReaderStudy();
  $('#reader-study-button').hidden=!studyPacks[id];
  if(statusOf(id)==='pending')state.status[id]='reading';
  $('#reader-title').textContent=r.title;$('#reader-group').textContent=groupById[r.group].title;
  $('#page-select').innerHTML=r.pages.map((_,i)=>`<option value="${i}">${i+1}</option>`).join('');
  $('#page-total').textContent='de '+r.pages.length;$('#original-link').href=r.original;$('#download-link').href=r.original;$('#download-link').download=r.filename;
  $('#document-note').value=state.notes[id]||'';$('#document-status').value=statusOf(id);$('#zoom').value=100;$('#document-image').style.width='100%';
  $('#resource-notice').innerHTML=r.notice?`<div class="noticesmall">${esc(r.notice)}</div>`:'';
  $('#note-saved').textContent=storageOK?'Guardado automático':'Sin guardado local';
  updateReaderStar();showPage();if(!$('#reader').open)$('#reader').showModal();
}
function showPage(){const r=byId[readerId];$('#document-image').src=r.pages[pageIndex];$('#document-image').alt=`${r.title}. Página ${pageIndex+1} de ${r.pages.length}`;$('#page-select').value=String(pageIndex);$('#previous-page').disabled=pageIndex===0;const atEnd=pageIndex===r.pages.length-1;$('#next-page').disabled=atEnd&&!studyPacks[readerId];$('#next-page').textContent=atEnd&&studyPacks[readerId]?'Repaso final':'Siguiente';$('#next-page').setAttribute('aria-label',atEnd&&studyPacks[readerId]?'Ir al repaso final':'Página siguiente');$('#document-area').scrollTop=0;$('#document-area').scrollLeft=0;state.last={id:readerId,page:pageIndex};save();renderDocumentStudy();}
function updateReaderStar(){const on=state.favorites.includes(readerId);$('#reader-star').textContent=on?'★ Favorito':'☆ Favorito';$('#reader-star').setAttribute('aria-pressed',String(on));}
function toggleFav(id){if(state.favorites.includes(id))state.favorites=state.favorites.filter(x=>x!==id);else state.favorites.push(id);save();}
$('#reader').addEventListener('close',()=>{readerId=null;render();});
$('#document-note').addEventListener('input',e=>{if(!readerId)return;state.notes[readerId]=e.target.value;$('#note-saved').textContent=save()?'Notas guardadas':'Sin guardado local';});
$('#document-status').addEventListener('change',e=>{if(readerId){state.status[readerId]=e.target.value;save();toast('Progreso actualizado');}});
$('#page-select').addEventListener('change',e=>{pageIndex=Number(e.target.value);showPage();});
$('#zoom').addEventListener('input',e=>{$('#document-image').style.width=e.target.value+'%';});
$('#document-image').addEventListener('error',()=>toast('No se encuentra la página. Conserva las carpetas del ZIP junto a index.html.'));
function downloadBackup(){const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Compas-progreso-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Copia preparada para descargar');}
$('#backup-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>10000000)throw Error('La copia es demasiado grande.');const imported=validateState(JSON.parse(await f.text()));if(confirm(`Esta copia contiene ${Object.keys(imported.notes).length} notas y ${imported.customCards.length} tarjetas propias. Sustituirá el progreso actual de este navegador. ¿Recuperarla?`)){state=imported;save();startReview();render();toast('Copia recuperada');}}catch(err){toast(err instanceof SyntaxError?'El archivo no contiene una copia JSON válida.':err.message);}e.target.value='';});
function openCard(){if(state.customCards.length>=2000){toast('Has alcanzado el límite de 2000 tarjetas propias.');return;}$('#card-form').reset();$('#new-source').innerHTML='<option value="">Sin documento de referencia</option>'+resources.map(r=>`<option value="${r.id}">${esc(r.title)}</option>`).join('');$('#card-dialog').showModal();}
$('#card-form').addEventListener('submit',e=>{e.preventDefault();const q=$('#new-question').value.trim(),a=$('#new-answer').value.trim(),source=$('#new-source').value;if(!q||!a){toast('Escribe una pregunta y una respuesta.');return;}state.customCards.push({id:'user-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),q,a,source:source||null,page:1,group:source?byId[source].group:'personal'});save();$('#card-dialog').close();startReview();render();toast('Tarjeta guardada');});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;filterResults();}});
document.addEventListener('change',e=>{if(e.target.id==='group-filter'){groupFilter=e.target.value;filterResults();}if(e.target.id==='review-group'){reviewGroup=e.target.value;startReview();renderFlash();}});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;
  if(a.startsWith('study-')){handleStudyAction(b);return;}
  if(a==='group'){groupFilter=id;query='';statusFilter='all';go('apuntes');}
  else if(a==='library')go('apuntes');
  else if(a==='review'){startReview();go('repasar');}
  else if(a==='open')openReader(id);
  else if(a==='resume'&&state.last)openReader(state.last.id,state.last.page);
  else if(a==='favorite'){toggleFav(id);filterResults();}
  else if(a==='reader-star'){toggleFav(readerId);updateReaderStar();}
  else if(a==='close-reader')$('#reader').close();
  else if(a==='page-prev'&&pageIndex>0){pageIndex--;showPage();}
  else if(a==='page-next'&&pageIndex<byId[readerId].pages.length-1){pageIndex++;showPage();}
  else if(a==='page-next'&&studyPacks[readerId])focusDocumentStudy();
  else if(a==='status-filter'){statusFilter=id;render();}
  else if(a==='reveal'){revealed=true;renderFlash();}
  else if(a==='rate'){state.ratings[deck[deckIndex].id]=id;save();deckIndex++;revealed=false;if(deckIndex>=deck.length)sessionDone=true;renderFlash();}
  else if(a==='review-restart'||a==='review-pending'){startReview(a==='review-pending');renderFlash();}
  else if(a==='card-source')openReader(id,Math.max(0,Number(b.dataset.page)-1));
  else if(a==='new-card')openCard();
  else if(a==='close-card')$('#card-dialog').close();
  else if(a==='delete-card'){if(confirm('¿Eliminar esta tarjeta personal?')){state.customCards=state.customCards.filter(c=>c.id!==id);delete state.ratings[id];save();startReview();render();}}
  else if(a==='help')$('#help-dialog').showModal();
  else if(a==='close-help')$('#help-dialog').close();
  else if(a==='backup')downloadBackup();
  else if(a==='import'){if($('#help-dialog').open)$('#help-dialog').close();$('#backup-file').click();}
  else if(a==='analysis-template'&&readerId){const template='GÉNERO Y FUNCIÓN\n\nTEXTURA Y VOCES\n\nRITMO Y MÉTRICA\n\nMELODÍA Y TONALIDAD / MODALIDAD\n\nTIMBRE E INSTRUMENTACIÓN\n\nFORMA Y SECCIONES\n\nRELACIÓN MÚSICA-TEXTO\n\nCONTEXTO Y RASGOS DE ESTILO\n\nDUDAS PARA REPASAR\n';$('#document-note').value+=($('#document-note').value?'\n\n':'')+template;$('#document-note').dispatchEvent(new Event('input'));$('#document-note').focus();}
});
document.addEventListener('keydown',e=>{if(!$('#reader').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowRight'&&pageIndex<byId[readerId].pages.length-1){e.preventDefault();pageIndex++;showPage();}if(e.key==='ArrowLeft'&&pageIndex>0){e.preventDefault();pageIndex--;showPage();}});
section=['inicio','apuntes','repasar','cuaderno'].includes(location.hash.slice(1))?location.hash.slice(1):'inicio';
if(section==='repasar')startReview();render();
