'use strict';
window.DOCUMENT_STUDY = {
  r005: {
    title: 'Hildegard von Bingen',
    page: 1,
    summary: [
      'Hildegard von Bingen (1098–1179) pertenece a la Europa medieval.',
      'Fue monja benedictina y abadesa del convento de Disibodenberg.',
      'Su actividad intelectual incluyó la medicina y la filosofía, además de sus experiencias místicas.',
      'Creó un conjunto de composiciones musicales religiosas. El documento destaca que todavía se interpretan.'
    ],
    cards: ['c033', 'c005', 'c006', 'c034', 'c035', 'c036'],
    reflection: 'Explica con tus palabras por qué el documento la presenta como «mística, sabia y compositora». Relaciona cada término con un dato de su biografía.',
    reflectionAnswer: 'Mística: el texto menciona sus visiones. Sabia: cultivó la medicina y la filosofía. Compositora: creó música religiosa que continúa interpretándose.',
    questions: [
      {
        id: 'hildegard-epoca',
        q: '¿En qué contexto histórico sitúa el documento a Hildegard von Bingen?',
        options: ['En la Europa del Barroco', 'En la Europa medieval', 'En el Clasicismo vienés', 'En el Romanticismo alemán'],
        correct: 1,
        explanation: 'El primer apartado la presenta como una figura de la Europa medieval. El documento da las fechas 1098–1179.',
        page: 1
      },
      {
        id: 'hildegard-fechas',
        q: '¿Qué fechas de vida aparecen junto a su nombre?',
        options: ['1498–1579', '1598–1679', '1098–1179', '1798–1879'],
        correct: 2,
        explanation: 'Las fechas que aparecen junto a su nombre son 1098–1179; ayudan a situarla cronológicamente.',
        page: 1
      },
      {
        id: 'hildegard-orden',
        q: '¿A qué orden religiosa perteneció?',
        options: ['A la orden benedictina', 'A la orden franciscana', 'A la orden dominica', 'A la Compañía de Jesús'],
        correct: 0,
        explanation: 'El apartado biográfico indica que se ordenó como monja benedictina.',
        page: 1
      },
      {
        id: 'hildegard-cargo',
        q: '¿Qué cargo y lugar se mencionan en su biografía?',
        options: ['Maestra de capilla de la corte de Viena', 'Organista de la catedral de Leipzig', 'Directora de la ópera de Florencia', 'Abadesa del convento de Disibodenberg'],
        correct: 3,
        explanation: 'El documento dice que fue elegida abadesa del convento de Disibodenberg: un cargo de responsabilidad dentro de la comunidad religiosa.',
        page: 1
      },
      {
        id: 'hildegard-saber',
        q: 'Además de la música, ¿qué dos campos del saber cultivó según el texto?',
        options: ['La navegación y la cartografía', 'La medicina y la filosofía', 'La arquitectura y la ingeniería militar', 'El derecho mercantil y la economía'],
        correct: 1,
        explanation: 'El texto menciona expresamente la medicina y la filosofía para ilustrar la diversidad de su actividad intelectual.',
        page: 1
      },
      {
        id: 'hildegard-musica',
        q: '¿Qué producción musical destaca el documento?',
        options: ['Un catálogo de sinfonías para orquesta', 'Una colección de óperas para teatros públicos', 'Un conjunto de composiciones religiosas que todavía se interpretan', 'Una serie de conciertos para piano y orquesta'],
        correct: 2,
        explanation: 'El documento destaca sus composiciones musicales religiosas y la continuidad de su interpretación hasta la actualidad.',
        page: 1
      }
    ]
  }
};

let readerStudy;
function resetReaderStudy() {
  readerStudy = {mode:'summary', cardIndex:0, cardRevealed:false, answers:{}, submitted:false};
}
function documentStudyCards() {
  return studyPacks[readerId].cards.map(id=>seedCards.find(c=>c.id===id));
}
function documentStudyHistory() {
  const result=state.tests[readerId];
  return result ? `<p class="study-history">Último test: ${result.last}/${result.total} · Mejor resultado: ${result.best}/${result.total} · Intentos: ${result.attempts}</p>` : '';
}
function renderDocumentStudy() {
  const target=$('#document-study'), pack=studyPacks[readerId];
  const visible=!!pack&&pageIndex===byId[readerId].pages.length-1;
  target.hidden=!visible;
  if(!visible){target.innerHTML='';return;}
  const tabs=[['summary','Resumen'],['cards','Tarjetas'],['test','Test final']];
  target.innerHTML=`<div class="study-heading"><span class="eyebrow">HAS LLEGADO AL FINAL</span><h2>Comprueba lo que has aprendido</h2><p>Repaso de ${esc(pack.title)} · Fuente: página ${pack.page} de este documento.</p></div><div class="study-tabs" aria-label="Tipo de repaso">${tabs.map(([id,label])=>`<button class="button small ${readerStudy.mode===id?'primary':''}" data-action="study-mode" data-id="${id}" aria-pressed="${readerStudy.mode===id}">${label}</button>`).join('')}</div>${documentStudyHistory()}<div id="study-content">${readerStudy.mode==='summary'?renderDocumentSummary(pack):readerStudy.mode==='cards'?renderDocumentCards():renderDocumentTest(pack)}</div>`;
}
function renderDocumentSummary(pack) {
  return `<h3>Qué conviene recordar</h3><ul class="study-summary">${pack.summary.map(point=>`<li>${esc(point)}</li>`).join('')}</ul><div class="study-reflection"><h3>Explícalo con tus palabras</h3><p>${esc(pack.reflection)}</p><details><summary>Ver una respuesta orientativa</summary><p>${esc(pack.reflectionAnswer)}</p></details></div><p class="study-caption">Este repaso se centra en el apartado biográfico del documento.</p><div class="study-actions"><button class="button" data-action="study-mode" data-id="cards">Repasar 6 tarjetas</button><button class="button primary" data-action="study-mode" data-id="test">Hacer el test</button></div>`;
}
function renderDocumentCards() {
  const cards=documentStudyCards(),index=readerStudy.cardIndex;
  if(index>=cards.length)return `<div class="study-flashcard"><span class="eyebrow">TARJETAS COMPLETADAS</span><h3>Ya has repasado las ${cards.length} tarjetas</h3><p>Las que has marcado «Volver a repasar» también están disponibles en el repaso general de la app.</p><div class="study-actions"><button class="button" data-action="study-cards-restart">Repetir tarjetas</button><button class="button primary" data-action="study-mode" data-id="test">Hacer el test</button></div></div>`;
  const c=cards[index];
  return `<p class="study-caption">Tarjeta ${index+1} de ${cards.length} · Página ${c.page}</p><div class="study-flashcard"><span class="eyebrow">${readerStudy.cardRevealed?'RESPUESTA':'PIENSA ANTES DE MIRAR'}</span><h3>${esc(c.q)}</h3>${readerStudy.cardRevealed?`<p class="study-card-answer">${esc(c.a)}</p><button class="textbutton" data-action="study-source" data-page="${c.page}">Releer página ${c.page}</button>`:'<button class="button primary" data-action="study-card-reveal">Ver respuesta</button>'}</div><div class="study-actions">${readerStudy.cardRevealed?'<button class="button" data-action="study-card-rate" data-id="again">Volver a repasar</button><button class="button primary" data-action="study-card-rate" data-id="known">Ya la sé</button>':''}</div><div class="study-card-navigation"><button class="textbutton" data-action="study-card-prev" ${index===0?'disabled':''}>Tarjeta anterior</button><button class="textbutton" data-action="study-card-next">Siguiente tarjeta</button></div>`;
}
function renderDocumentTest(pack) {
  const graded=readerStudy.submitted, score=pack.questions.filter(q=>readerStudy.answers[q.id]===q.correct).length;
  const result=graded?`<div id="study-result" class="study-result" tabindex="-1" role="status"><h3>Resultado: ${score} de ${pack.questions.length}</h3><p>${score===pack.questions.length?'Has respondido correctamente a todas las preguntas.':'Revisa las explicaciones y vuelve a la página de referencia para resolver tus dudas.'}</p></div>`:'<p class="study-caption">6 preguntas · Una respuesta por pregunta. Responde a todas y pulsa «Corregir test».</p>';
  return `${result}<form id="study-test-form">${pack.questions.map((q,i)=>{
    const selected=readerStudy.answers[q.id],correct=selected===q.correct;
    return `<fieldset class="study-question ${graded?(correct?'answered-correct':'answered-wrong'):''}"><legend>${i+1}. ${esc(q.q)}</legend><div class="study-options">${q.options.map((option,j)=>`<label class="study-option ${graded&&j===q.correct?'option-correct':''} ${graded&&j===selected&&!correct?'option-wrong':''}"><input type="radio" name="${q.id}" value="${j}" data-study-question="${q.id}" ${selected===j?'checked':''} ${graded?'disabled':''} required><span>${esc(option)}</span></label>`).join('')}</div>${graded?`<div class="study-explanation"><strong>${correct?'Correcto.':'Respuesta correcta: '+esc(q.options[q.correct])+'.'}</strong><p>${esc(q.explanation)}</p><button type="button" class="textbutton" data-action="study-source" data-page="${q.page}">Releer página ${q.page}</button></div>`:''}</fieldset>`;
  }).join('')}${graded?'<button type="button" class="button primary" data-action="study-test-restart">Repetir test</button>':'<button type="submit" class="button primary">Corregir test</button>'}</form>`;
}
function focusDocumentStudy(mode) {
  if(!studyPacks[readerId])return;
  if(mode)readerStudy.mode=mode;
  if(pageIndex!==byId[readerId].pages.length-1){pageIndex=byId[readerId].pages.length-1;showPage();}
  else renderDocumentStudy();
  $('#document-study').scrollIntoView({block:'start'});
}
function handleStudyAction(button) {
  const action=button.dataset.action, id=button.dataset.id;
  if(action==='study-example'){openReader('r005');focusDocumentStudy();return;}
  if(!studyPacks[readerId])return;
  if(action==='study-open')focusDocumentStudy();
  else if(action==='study-mode'&&['summary','cards','test'].includes(id))focusDocumentStudy(id);
  else if(action==='study-card-reveal'){readerStudy.cardRevealed=true;renderDocumentStudy();}
  else if(action==='study-card-prev'||action==='study-card-next'){
    const n=documentStudyCards().length;
    readerStudy.cardIndex=Math.max(0,Math.min(n,readerStudy.cardIndex+(action==='study-card-next'?1:-1)));
    readerStudy.cardRevealed=false;renderDocumentStudy();
  }
  else if(action==='study-card-rate'&&['known','again'].includes(id)){
    const c=documentStudyCards()[readerStudy.cardIndex];if(!c)return;
    state.ratings[c.id]=id;save();readerStudy.cardIndex++;readerStudy.cardRevealed=false;renderDocumentStudy();
  }
  else if(action==='study-cards-restart'){readerStudy.cardIndex=0;readerStudy.cardRevealed=false;renderDocumentStudy();}
  else if(action==='study-test-restart'){readerStudy.answers={};readerStudy.submitted=false;focusDocumentStudy('test');}
  else if(action==='study-source'){pageIndex=Math.max(0,Math.min(byId[readerId].pages.length-1,Number(button.dataset.page)-1));showPage();}
}
document.addEventListener('change',event=>{
  const input=event.target, id=input.dataset.studyQuestion, pack=studyPacks[readerId];
  if(!id||!pack||readerStudy.submitted)return;
  const q=pack.questions.find(q=>q.id===id), value=Number(input.value);
  if(q&&Number.isInteger(value)&&value>=0&&value<q.options.length)readerStudy.answers[id]=value;
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='study-test-form')return;
  event.preventDefault();const pack=studyPacks[readerId];
  if(!pack||readerStudy.submitted||pack.questions.some(q=>!Number.isInteger(readerStudy.answers[q.id])))return;
  const score=pack.questions.filter(q=>readerStudy.answers[q.id]===q.correct).length,previous=state.tests[readerId];
  state.tests[readerId]={attempts:Math.min((previous?.attempts||0)+1,100000),last:score,best:Math.max(previous?.best||0,score),total:pack.questions.length};
  readerStudy.submitted=true;save();renderDocumentStudy();$('#study-result').focus();
});
