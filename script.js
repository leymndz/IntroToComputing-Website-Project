(() => {
  'use strict';
  const STORAGE_KEY = 'choosewise.comparisons.v1';
  const THEME_KEY = 'choosewise.theme';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  let comparisons = loadComparisons();
  let currentResult = null;
  let toastTimer;
  let modalAction = null;

  function loadComparisons(){try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
  function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(comparisons));renderDashboard();renderComparisons()}catch{notify('Unable to save. Your browser storage may be full.')}}
  function notify(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2800)}
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function showPage(name){const valid=['dashboard','builder','results','comparisons','quicktools','how','settings','contact'];if(!valid.includes(name))name='dashboard';$$('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${name}`));$$('[data-page]').forEach(a=>a.classList.toggle('active',a.dataset.page===name));const labels={dashboard:'Overview',builder:'New comparison',results:'Your results',comparisons:'My comparisons',quicktools:'Quick tools',how:'How it works',settings:'Settings',contact:'Contact'};$('#pageCrumb').textContent=labels[name];$('#sidebar').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');if(location.hash!==`#${name}`)history.replaceState(null,'',`#${name}`);window.scrollTo({top:0,behavior:'smooth'});if(name==='comparisons')renderComparisons()}
  function route(){showPage(location.hash.replace('#','')||'dashboard')}
  document.addEventListener('click',e=>{const link=e.target.closest('[data-page]');if(link){e.preventDefault();showPage(link.dataset.page)}});
  window.addEventListener('hashchange',route);
  $('#menuToggle').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));$('#menuToggle').setAttribute('aria-label',open?'Close navigation':'Open navigation')});
  document.addEventListener('click',e=>{if(window.innerWidth<=760&&!e.target.closest('#sidebar')&&!e.target.closest('#menuToggle'))$('#sidebar').classList.remove('open')});
  function applyTheme(theme){document.body.classList.toggle('dark',theme==='dark');try{localStorage.setItem(THEME_KEY,theme)}catch{}$('#themeToggle').textContent=theme==='dark'?'☀':'☾'}
  applyTheme((()=>{try{return localStorage.getItem(THEME_KEY)}catch{return null}})()||'light');$('#themeToggle').addEventListener('click',()=>applyTheme(document.body.classList.contains('dark')?'light':'dark'));$('#settingsTheme').addEventListener('click',()=>{applyTheme(document.body.classList.contains('dark')?'light':'dark');notify('Appearance updated.')});
  $('#year').textContent=new Date().getFullYear();

  function addAlternative(value=''){const row=document.createElement('div');row.className='dynamic-row';row.innerHTML=`<input class="text-input alternative-name" maxlength="55" placeholder="e.g. Option ${$$('#alternativesList .dynamic-row').length+1}" value="${escapeHTML(value)}" required><button type="button" class="remove-button" aria-label="Remove option">×</button>`;row.querySelector('button').addEventListener('click',()=>{if($$('#alternativesList .dynamic-row').length<=2){notify('A comparison needs at least two options.');return}row.remove();renderRatings()});row.querySelector('input').addEventListener('input',renderRatings);$('#alternativesList').append(row);renderRatings()}
  function addCriterion(name='',weight=3){const row=document.createElement('div');row.className='criteria-row';row.innerHTML=`<input class="text-input criterion-name" maxlength="45" placeholder="e.g. Price, quality, convenience" value="${escapeHTML(name)}" required><div class="weight-control"><input class="criterion-weight" type="range" min="1" max="5" value="${weight}" aria-label="Importance weight"><span class="weight-value">${weight}</span></div><button type="button" class="remove-button" aria-label="Remove criterion">×</button>`;row.querySelector('input[type=range]').addEventListener('input',e=>row.querySelector('.weight-value').textContent=e.target.value);row.querySelector('button').addEventListener('click',()=>{if($$('#criteriaList .criteria-row').length<=1){notify('Add at least one criterion.');return}row.remove();renderRatings()});row.querySelector('.criterion-name').addEventListener('input',renderRatings);$('#criteriaList').append(row);renderRatings()}
  function builderData(){const alternatives=$$('.alternative-name').map(x=>x.value.trim());const criteria=$$('.criteria-row').map(row=>({name:$('.criterion-name',row).value.trim(),weight:Number($('.criterion-weight',row).value)}));const ratings={};$$('.rating-option').forEach((card,i)=>{ratings[i]=$$('.rating-input',card).map(input=>Number(input.value))});return{title:$('#comparisonTitle').value.trim(),alternatives,criteria,ratings}}
  function renderRatings(){const alternatives=$$('.alternative-name').map(x=>x.value.trim()||`Option ${$$('.alternative-name').indexOf(x)+1}`);const criteria=$$('.criteria-row').map(x=>$('.criterion-name',x).value.trim()||'Criterion');const area=$('#ratingsArea');if(alternatives.length<2||criteria.length<1){area.innerHTML='<div class="ratings-placeholder">Add at least two options and one criterion to begin rating.</div>';return}const previous={};$$('.rating-option').forEach((card,i)=>{previous[i]=$$('.rating-input',card).map(x=>x.value)});area.innerHTML=alternatives.map((alt,i)=>`<article class="rating-option"><h3>${escapeHTML(alt)}</h3><div class="rating-grid">${criteria.map((criterion,j)=>`<div class="rating-item"><label><span>${escapeHTML(criterion)}</span><b class="rating-number">${previous[i]?.[j]||5}</b></label><input class="rating-input" type="range" min="1" max="10" value="${previous[i]?.[j]||5}" data-option="${i}" data-criterion="${j}" aria-label="${escapeHTML(alt)} rating for ${escapeHTML(criterion)}"></div>`).join('')}</div></article>`).join('');$$('.rating-input',area).forEach(input=>input.addEventListener('input',()=>input.parentElement.querySelector('.rating-number').textContent=input.value))}
  $('#addAlternative').addEventListener('click',()=>addAlternative());$('#addCriterion').addEventListener('click',()=>addCriterion());
  function resetBuilder(){ $('#comparisonForm').reset();$('#editingId').value='';$('#alternativesList').innerHTML='';$('#criteriaList').innerHTML='';addAlternative('Option A');addAlternative('Option B');addCriterion('Value for money',5);addCriterion('Quality',4);addCriterion('Ease of use',3);$('#builderTitle').textContent='Make the options clear.' }
  $('#resetBuilder').addEventListener('click',()=>{resetBuilder();notify('Form cleared.')});
  function calculate(data){const totalWeight=data.criteria.reduce((s,c)=>s+c.weight,0);const rows=data.alternatives.map((name,i)=>{const points=data.criteria.map((c,j)=>(data.ratings[i]?.[j]??5)*c.weight);const score=points.reduce((a,b)=>a+b,0)/(totalWeight||1);return{name,score,points,ratings:data.ratings[i]||[]}}).sort((a,b)=>b.score-a.score);return{...data,totalWeight,rows,winner:rows[0]}}
  $('#comparisonForm').addEventListener('submit',e=>{e.preventDefault();const data=builderData();if(!data.title){notify('Please enter a comparison title.');$('#comparisonTitle').focus();return}if(data.alternatives.length<2||data.alternatives.some(x=>!x)){notify('Please name at least two alternatives.');return}if(new Set(data.alternatives.map(x=>x.toLowerCase())).size!==data.alternatives.length){notify('Alternative names must be unique.');return}if(data.criteria.length<1||data.criteria.some(x=>!x.name)){notify('Please name each criterion.');return}if(new Set(data.criteria.map(x=>x.name.toLowerCase())).size!==data.criteria.length){notify('Criterion names must be unique.');return}currentResult=calculate(data);const editing=$('#editingId').value;if(editing){const index=comparisons.findIndex(x=>x.id===editing);if(index>=0)comparisons[index]={...comparisons[index],...data,updatedAt:new Date().toISOString()};else comparisons.unshift(makeRecord(data))}else{const record=makeRecord(data);comparisons.unshift(record);currentResult.id=record.id}persist();renderResults(currentResult);showPage('results');notify(editing?'Comparison updated!':'Your results are ready!')});
  function makeRecord(data){return{id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2),...data,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}}
  function renderResults(result){const r=result.rows?result:calculate(result);currentResult=r;$('#resultsSubtitle').textContent=`${r.title} · ${r.alternatives.length} alternatives · ${r.criteria.length} criteria`;const winner=r.winner;const insights=[];insights.push(`${winner.name} has the highest weighted score at ${winner.score.toFixed(2)} out of 10 based on the ratings and importance weights you entered.`);if(r.rows.length>1){const gap=winner.score-r.rows[1].score;insights.push(gap<.35?`The top two options are very close (${gap.toFixed(2)} points apart). Consider reviewing the ratings that matter most to you.`:`${winner.name} leads ${r.rows[1].name} by ${gap.toFixed(2)} points in this weighted comparison.`)}const strongest=r.criteria.map((c,j)=>({name:c.name,weight:c.weight,avg:r.rows.reduce((s,row)=>s+(row.ratings[j]||0),0)/r.rows.length})).sort((a,b)=>b.weight-a.weight)[0];if(strongest)insights.push(`Your most influential criterion is ${strongest.name}, with an importance weight of ${strongest.weight} out of 5.`);const bestFit=r.rows.map(row=>({name:row.name,criterion:r.criteria[row.ratings.indexOf(Math.max(...row.ratings))]?.name,score:Math.max(...row.ratings)})).filter(x=>x.criterion);const distinct=bestFit.find(x=>x.name!==winner.name);if(distinct)insights.push(`${distinct.name} received its strongest rating for ${distinct.criterion}, so it may still be attractive if that factor is especially important to you.`);
    $('#resultsContent').innerHTML=`<div class="result-winner"><div><div class="winner-kicker">✦ HIGHEST WEIGHTED SCORE</div><h2>${escapeHTML(winner.name)}</h2><p>Based on the priorities you selected</p></div><div class="winner-score"><strong>${winner.score.toFixed(2)}</strong><span>OUT OF 10</span></div></div><article class="result-panel"><h3>How each option scored</h3>${r.rows.map((row,i)=>`<div class="score-row"><span class="score-name">${escapeHTML(row.name)}</span><div class="score-track"><div class="score-fill" style="width:${Math.max(0,Math.min(100,row.score*10))}%"></div></div><span class="score-number">${row.score.toFixed(2)}</span></div>`).join('')}</article><article class="result-panel"><h3>Score breakdown</h3><div class="score-table-wrap"><table class="score-table"><thead><tr><th>OPTION</th>${r.criteria.map(c=>`<th>${escapeHTML(c.name)}<br><small>Weight ${c.weight}/5</small></th>`).join('')}<th>FINAL</th></tr></thead><tbody>${r.rows.map(row=>`<tr><td><strong>${escapeHTML(row.name)}</strong></td>${row.ratings.map(v=>`<td>${v}/10</td>`).join('')}<td>${row.score.toFixed(2)}</td></tr>`).join('')}</tbody></table></div></article><article class="result-panel"><h3>Visual comparison</h3><div class="chart-wrap"><canvas id="resultsChart" role="img" aria-label="Bar chart showing weighted scores for each alternative"></canvas></div></article><article class="result-panel"><h3>Decision insights</h3><div class="insight-list">${insights.map(x=>`<div class="insight-item"><span>✧</span><div>${escapeHTML(x)}</div></div>`).join('')}<div class="insight-item"><span>♡</span><div>ChooseWise organizes your inputs; the final decision is always yours. Consider other information that may not be captured in this comparison.</div></div></div></article>`;drawChart(r)}
  function drawChart(r){const canvas=$('#resultsChart');if(!canvas)return;const ctx=canvas.getContext('2d');const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;canvas.width=Math.max(300,rect.width)*dpr;canvas.height=220*dpr;ctx.scale(dpr,dpr);const w=canvas.width/dpr,h=220;const left=40,right=12,top=10,bottom=38,plotW=w-left-right,plotH=h-top-bottom;ctx.font='10px DM Sans, sans-serif';ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--line');ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--muted');ctx.lineWidth=1;for(let n=0;n<=10;n+=2){const y=top+plotH-(n/10)*plotH;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillText(String(n),12,y+3)}const gap=plotW/r.rows.length;const bw=Math.min(48,gap*.52);r.rows.forEach((row,i)=>{const x=left+i*gap+(gap-bw)/2;const bh=plotH*row.score/10;const grad=ctx.createLinearGradient(0,top+plotH-bh,0,top+plotH);grad.addColorStop(0,'#c88ba7');grad.addColorStop(1,'#e5c2d2');ctx.fillStyle=grad;ctx.beginPath();ctx.roundRect(x,top+plotH-bh,bw,bh,6);ctx.fill();ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--text');ctx.textAlign='center';ctx.font='bold 10px DM Sans';ctx.fillText(row.score.toFixed(1),x+bw/2,top+plotH-bh-6);ctx.font='9px DM Sans';let label=row.name.length>12?row.name.slice(0,11)+'…':row.name;ctx.fillText(label,x+bw/2,h-13)});ctx.textAlign='left'}
  $('#editCurrent').addEventListener('click',()=>{if(!currentResult)return;loadIntoBuilder(currentResult);showPage('builder')});
  function loadIntoBuilder(data){$('#editingId').value=data.id||'';$('#comparisonTitle').value=data.title;$('#alternativesList').innerHTML='';$('#criteriaList').innerHTML='';data.alternatives.forEach(addAlternative);data.criteria.forEach(c=>addCriterion(c.name,c.weight));data.alternatives.forEach((name,i)=>{$$('.rating-input').filter(x=>Number(x.dataset.option)===i).forEach((input,j)=>{input.value=data.ratings[i]?.[j]??5;input.parentElement.querySelector('.rating-number').textContent=input.value})});$('#builderTitle').textContent='Refine your comparison.'}
  function csvEscape(v){return '"'+String(v).replace(/"/g,'""')+'"'}
  function exportCSV(r){const rows=[['ChooseWise comparison',r.title],[],['Option',...r.criteria.map(c=>`${c.name} (weight ${c.weight}/5)`),'Weighted score / 10'],...r.rows.map(x=>[x.name,...x.ratings,x.score.toFixed(2)])];const csv='\ufeff'+rows.map(row=>row.map(csvEscape).join(',')).join('\r\n');downloadBlob(csv,`${safeFilename(r.title)}-results.csv`,'text/csv;charset=utf-8')}
  function downloadBlob(content,name,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url)}
  function safeFilename(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'choosewise-comparison'}
  $('#exportCurrent').addEventListener('click',()=>{if(currentResult){exportCSV(currentResult);notify('Results exported as CSV.')}});
  function renderDashboard(){const total=comparisons.length;$('#statTotal').textContent=total;$('#navCount').textContent=total;$('#statOptions').textContent=comparisons.reduce((s,c)=>s+c.alternatives.length,0);$('#statWinners').textContent=total;const grid=$('#recentGrid');if(!total){grid.innerHTML='<div class="empty-card"><div class="empty-illustration">✧</div><h3>Your next clear choice starts here.</h3><p>Create a comparison to see your saved work in this space.</p><a class="button button-primary" href="#builder" data-page="builder">Create your first comparison</a></div>';return}grid.innerHTML=comparisons.slice(0,4).map(c=>{const r=calculate(c);return`<article class="comparison-item"><div class="comparison-symbol">✧</div><div class="comparison-info"><h3>${escapeHTML(c.title)}</h3><p>${c.alternatives.length} options · ${c.criteria.length} criteria · ${new Date(c.updatedAt||c.createdAt).toLocaleDateString()}</p></div><div class="comparison-score"><strong>${r.winner.score.toFixed(1)}</strong><small>TOP SCORE</small></div><button class="small-action" data-open="${c.id}">View</button></article>`}).join('');$$('[data-open]',grid).forEach(btn=>btn.addEventListener('click',()=>openSaved(btn.dataset.open)))}
  function renderComparisons(){const term=($('#searchComparisons')?.value||'').toLowerCase();const sort=$('#sortComparisons')?.value||'newest';let list=comparisons.filter(c=>c.title.toLowerCase().includes(term)||c.alternatives.some(x=>x.toLowerCase().includes(term)));list.sort((a,b)=>sort==='az'?a.title.localeCompare(b.title):sort==='oldest'?new Date(a.createdAt)-new Date(b.createdAt):new Date(b.updatedAt||b.createdAt)-new Date(a.updatedAt||a.createdAt));const root=$('#allComparisons');if(!list.length){root.innerHTML=`<div class="list-empty">${comparisons.length?'No comparisons match your search.':'No saved comparisons yet. Create your first comparison to see it here.'}</div>`;return}root.innerHTML=list.map(c=>{const r=calculate(c);return`<article class="comparison-item"><div class="comparison-symbol">✧</div><div class="comparison-info"><h3>${escapeHTML(c.title)}</h3><p>${c.alternatives.length} options · ${c.criteria.length} criteria · Updated ${new Date(c.updatedAt||c.createdAt).toLocaleDateString()}</p></div><div class="comparison-score"><strong>${r.winner.score.toFixed(2)}</strong><small>TOP SCORE</small></div><div class="item-actions"><button class="small-action" data-view="${c.id}">View</button><button class="small-action" data-edit="${c.id}">Edit</button><button class="small-action" data-export="${c.id}">CSV ↓</button><button class="small-action" data-delete="${c.id}">Delete</button></div></article>`}).join('');$$('[data-view]',root).forEach(b=>b.addEventListener('click',()=>openSaved(b.dataset.view)));$$('[data-edit]',root).forEach(b=>b.addEventListener('click',()=>{const c=comparisons.find(x=>x.id===b.dataset.edit);if(c){loadIntoBuilder(c);showPage('builder')}}));$$('[data-export]',root).forEach(b=>b.addEventListener('click',()=>{const c=comparisons.find(x=>x.id===b.dataset.export);if(c){exportCSV(calculate(c));notify('CSV exported.')}}));$$('[data-delete]',root).forEach(b=>b.addEventListener('click',()=>confirmAction('Delete this comparison?','This saved comparison will be permanently removed from this browser.',()=>{comparisons=comparisons.filter(x=>x.id!==b.dataset.delete);persist();notify('Comparison deleted.')})))}
  function openSaved(id){const c=comparisons.find(x=>x.id===id);if(!c)return;currentResult=calculate(c);renderResults(currentResult);showPage('results')}
  $('#searchComparisons').addEventListener('input',renderComparisons);$('#sortComparisons').addEventListener('change',renderComparisons);
  function confirmAction(title,message,action){$('#modalTitle').textContent=title;$('#modalMessage').textContent=message;modalAction=action;$('#modalBackdrop').hidden=false;$('#modalConfirm').focus()}
  function closeModal(){$('#modalBackdrop').hidden=true;modalAction=null}
  $('#modalClose').addEventListener('click',closeModal);$('#modalCancel').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal()});$('#modalConfirm').addEventListener('click',()=>{const action=modalAction;closeModal();if(action)action()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
  $('#clearData').addEventListener('click',()=>confirmAction('Clear all saved data?','This will delete all comparisons stored in this browser. Export a backup first if you need one.',()=>{comparisons=[];persist();notify('All local comparisons cleared.')}));
  $('#backupData').addEventListener('click',()=>{downloadBlob(JSON.stringify({app:'ChooseWise',exportedAt:new Date().toISOString(),comparisons},null,2),'choosewise-backup.json','application/json');notify('Backup downloaded.')});
  $('#contactForm').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;notify('Your message passed validation. Demo only — nothing was sent.');form.reset()});
  $$('.accordion-trigger').forEach(button=>button.addEventListener('click',()=>{const panel=button.nextElementSibling;const open=panel.classList.toggle('open');button.setAttribute('aria-expanded',String(open));button.querySelector('span').textContent=open?'−':'＋'}));
  window.addEventListener('resize',()=>{if(currentResult&&$('#page-results').classList.contains('active'))drawChart(currentResult)});

  /* ===== Challenge #12 · How Tos (Addon) — 12 interactive components ===== */
  const safeGet = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } };

  /* 01 Tabs — arrow keys, Home/End, roving tabindex */
  (() => {
    const tabs = $$('.cw-tab'), panel = $('#cwTabContent');
    if (!tabs.length || !panel) return;
    const content = {
      planning: ['✦', 'Start with your priorities', 'Write down what matters most before comparing your options. Clear priorities make the next steps easier.'],
      compare:  ['↔', 'Compare side by side', 'Place your options next to each other and score each one against your criteria.'],
      decide:   ['✓', 'Decide and move on', 'Review your notes, pick the option that fits best, and take the first step.']
    };
    function select(tab, focus) {
      tabs.forEach(t => { const on = t === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      const [icon, title, text] = content[tab.dataset.tab];
      panel.setAttribute('aria-labelledby', tab.id);
      panel.innerHTML = '<span class="cw-content-icon"></span><h3></h3><p></p>';
      panel.children[0].textContent = icon; panel.children[1].textContent = title; panel.children[2].textContent = text;
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
      if (focus) tab.focus();
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', e => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
      });
    });
  })();

  /* 03 Modal — focus moves in, Tab is trapped, Esc / backdrop / buttons close, focus returns */
  (() => {
    const modal = $('#cwTipModal'), openBtn = $('#cwOpenTip');
    if (!modal || !openBtn) return;
    let opener = null;
    const focusables = () => $$('button, [href], input, [tabindex]:not([tabindex="-1"])', modal).filter(el => !el.disabled);
    function open() { opener = document.activeElement; modal.hidden = false; $('#cwTipDone').focus(); }
    function close() { if (modal.hidden) return; modal.hidden = true; if (opener) opener.focus(); }
    openBtn.addEventListener('click', open);
    $('#cwTipClose').addEventListener('click', close);
    $('#cwTipDone').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => {
      if (modal.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const items = focusables(); if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* 04 Toast */
  if ($('#cwShowToast')) $('#cwShowToast').addEventListener('click', () => notify('✓ Your workspace is ready.'));

  /* 05 Dropdown — opens the matching page; arrow keys, Esc, outside click */
  (() => {
    const toggle = $('#cwActionToggle'), menu = $('#cwActionMenu');
    if (!toggle || !menu) return;
    const items = () => $$('[data-cw-action]', menu);
    function close(returnFocus) { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); if (returnFocus) toggle.focus(); }
    function open() { menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); items()[0].focus(); }
    toggle.addEventListener('click', e => { e.stopPropagation(); menu.hidden ? open() : close(false); });
    toggle.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); if (menu.hidden) open(); else items()[0].focus(); } });
    menu.addEventListener('keydown', e => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === 'Escape') { e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close(false);
    });
    menu.addEventListener('click', e => {
      const option = e.target.closest('[data-cw-action]');
      if (!option) return;
      const action = option.dataset.cwAction;
      $('#cwActionFeedback').textContent = 'Selected: ' + action + '.';
      close(false);
      const pages = { 'Start a new comparison': 'builder', 'Review saved comparisons': 'comparisons', 'Read the decision guide': 'how' };
      if (pages[action]) showPage(pages[action]);
    });
    document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.cw-dropdown-wrap')) close(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) close(true); });
  })();

  /* 06 Back to top + 07 Scroll progress share one scroll handler */
  const cwBar = $('#cwScrollProgress'), cwFill = $('#cwProgressFill'), cwMeter = $('#cwProgressMeter');
  const cwText = $('#cwProgressText'), cwFloatingTop = $('#cwFloatingTop');
  let cwTicking = false;
  function updateProgress() {
    cwTicking = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / scrollable * 100))) : 0;
    if (cwBar) cwBar.style.width = pct + '%';
    if (cwFill) cwFill.style.width = pct + '%';
    if (cwMeter) cwMeter.setAttribute('aria-valuenow', String(pct));
    if (cwText) cwText.textContent = pct + '% of the page viewed.';
    if (cwFloatingTop) cwFloatingTop.classList.toggle('visible', window.scrollY > 320);
  }
  const queueProgress = () => { if (!cwTicking) { cwTicking = true; requestAnimationFrame(updateProgress); } };
  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  const cwGoTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  if (cwFloatingTop) cwFloatingTop.addEventListener('click', cwGoTop);
  if ($('#cwBackToTop')) $('#cwBackToTop').addEventListener('click', cwGoTop);
  updateProgress();

  /* 08 Filter list — highlights matches and adds a criterion to the builder on tap */
  (() => {
    const input = $('#cwCriteriaSearch'), buttons = $$('.cw-criterion');
    if (!input || !buttons.length) return;
    function inBuilder(name) { return $$('.criterion-name').some(el => el.value.trim().toLowerCase() === name.toLowerCase()); }
    function syncAdded() { buttons.forEach(b => b.classList.toggle('added', inBuilder(b.dataset.criterion))); }
    function paint(button, query) {
      const text = button.dataset.criterion, i = query ? text.toLowerCase().indexOf(query) : -1;
      button.textContent = '';
      if (i < 0) { button.append(text); return; }
      const mark = document.createElement('mark'); mark.textContent = text.slice(i, i + query.length);
      button.append(text.slice(0, i), mark, text.slice(i + query.length));
    }
    function filter() {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      buttons.forEach(b => {
        const match = b.dataset.criterion.toLowerCase().includes(query);
        b.parentElement.hidden = !match; paint(b, match ? query : '');
        if (match) visible++;
      });
      $('#cwCriteriaEmpty').hidden = visible !== 0;
      $('#cwCriteriaCount').textContent = visible === 0 ? '0 criteria shown.' : visible + (visible === 1 ? ' criterion shown. Tap it to add it to a comparison.' : ' criteria shown. Tap one to add it to a comparison.');
    }
    input.addEventListener('input', filter);
    input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { input.value = ''; filter(); } });
    buttons.forEach(b => b.addEventListener('click', () => {
      const name = b.dataset.criterion;
      if (inBuilder(name)) { notify('“' + name + '” is already in your comparison.'); return; }
      addCriterion(name, 3);
      syncAdded();
      notify('Added “' + name + '” to your new comparison.');
    }));
    new MutationObserver(syncAdded).observe($('#page-quicktools'), { attributes: true, attributeFilter: ['class'] });
    filter(); syncAdded();
  })();

  /* 09 Star rating — hover preview, keyboard, click again to clear, remembered */
  (() => {
    const group = $('#cwStars'); if (!group) return;
    const stars = $$('button', group), feedback = $('#cwRatingFeedback');
    const labels = ['', 'Not a strong fit', 'Somewhat suitable', 'A reasonable fit', 'A strong fit', 'Excellent fit'];
    let rating = Math.min(5, Math.max(0, Number(safeGet('choosewise.fitRating')) || 0));
    function paint(preview) {
      const shown = preview || rating;
      stars.forEach((s, i) => {
        s.classList.toggle('selected', !preview && i < rating);
        s.classList.toggle('preview', !!preview && i < shown);
        s.setAttribute('aria-checked', String(i + 1 === rating));
        s.tabIndex = (rating ? i + 1 === rating : i === 0) ? 0 : -1;
      });
      feedback.textContent = rating ? rating + ' out of 5 — ' + labels[rating] + '.' : 'No rating selected yet.';
    }
    function set(value, focus) {
      rating = value; safeSet('choosewise.fitRating', String(rating)); paint(0);
      if (focus && rating) stars[rating - 1].focus();
    }
    stars.forEach((s, i) => {
      const value = i + 1;
      s.addEventListener('mouseenter', () => paint(value));
      s.addEventListener('mouseleave', () => paint(0));
      s.addEventListener('click', () => set(rating === value ? 0 : value, false));
      s.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(Math.min(5, value + 1), true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(Math.max(1, value - 1), true); }
        else if (e.key === 'Escape') { set(0, false); }
      });
    });
    paint(0);
  })();

  /* 10 Copy to clipboard */
  (() => {
    const button = $('#cwCopyChecklist'), field = $('#cwChecklistText'), feedback = $('#cwCopyFeedback');
    if (!button || !field) return;
    const done = () => { feedback.textContent = 'Checklist copied. Paste it wherever you need it.'; notify('✓ Checklist copied to clipboard.'); };
    const failed = () => { feedback.textContent = 'Copy was blocked by the browser. The text is selected, so press Ctrl/Cmd + C.'; field.focus(); field.select(); };
    function fallback() {
      field.focus(); field.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
      ok ? done() : failed();
    }
    button.addEventListener('click', () => {
      if (!field.value.trim()) { feedback.textContent = 'The checklist is empty. Add a few prompts first.'; field.focus(); return; }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(field.value).then(done, fallback);
      else fallback();
    });
  })();

  /* 11 Tooltips — hover, focus, tap; Esc or outside tap hides */
  (() => {
    const tips = $$('.cw-tooltip'); if (!tips.length) return;
    const closeAll = except => tips.forEach(t => { if (t !== except) t.classList.remove('open'); });
    tips.forEach(tip => tip.querySelector('button').addEventListener('click', e => { e.stopPropagation(); closeAll(tip); tip.classList.toggle('open'); }));
    document.addEventListener('click', () => closeAll());
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  })();

  /* 12 Closeable alert */
  (() => {
    const box = $('#cwAddonNotice'), restore = $('#cwRestoreNotice');
    if (!box || !restore) return;
    $('#cwDismissNotice').addEventListener('click', () => {
      box.classList.add('closing');
      setTimeout(() => { box.hidden = true; box.classList.remove('closing'); restore.hidden = false; restore.focus(); }, 250);
    });
    restore.addEventListener('click', () => { box.hidden = false; restore.hidden = true; });
  })();

  resetBuilder();renderDashboard();renderComparisons();route();
})();
