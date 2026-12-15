// Web/iOS platform adapter. No Android bridge is simulated.
(() => {
  'use strict';
  const tr=(pt,en)=>typeof english3102!=='undefined'&&english3102?en:pt;
  window.umPassoWebTr=tr;
  const notice=()=>tr('Avisos no PWA funcionam apenas enquanto o app está aberto e visível. Para horários importantes, especialmente medicamentos e despertar, use o Relógio ou Lembretes do iPhone.','PWA reminders work only while the app is open and visible. For important times, especially medication and wake-up, use your phone’s Clock or Reminders.');
  const nativeOnly=new Set(['notifyPermission','exactPermission','clockAlarm','clockTimer','clockTask23','clockTask','calendarPermission31','voiceTask','voice23','password30','channels30','battery23','chooseFolder23','backupFolder23','disableFolder23','restoreAuto23','restore23','pullFolder39','checkpoint39','sendSleepAlarm','sleepClock','showAlarms','reschedule39','testNotice','testAlarm34','testWaterAlarm35','testBed311','testScheduled30','stopSleep311','haptic','backup23','exportProtected30']);
  function decorate(pageName){
    const root=document.getElementById('main');if(!root)return;
    const label=tr('Indisponível no PWA','Unavailable in the PWA');
    for(const b of root.querySelectorAll('button[data-action]'))if(nativeOnly.has(b.dataset.action)){b.disabled=true;b.title=label}
    if(['inicio','ajustes','sono','agua','remedios','alarmes','foco'].includes(pageName)&&!root.querySelector('.web-note')){
      const n=document.createElement('p');n.className='web-note';
      n.textContent=pageName==='inicio'?tr('Um Passo Web 3.13.2 · No iPhone, abra pelo Safari e adicione à tela de início. Seus dados ficam no dispositivo.','Um Passo Web 3.13.2 · On iPhone, open in Safari and add to Home Screen. Your data stays on this device.'):notice();
      root.prepend(n);
    }
    for(const e of root.querySelectorAll('p,small')){
      if(/Disponível (apenas )?no APK Android|Available (only )?in Android APK|Available (only )?on Android APK/i.test(e.textContent))e.textContent=notice();
      else if(/Avisa quando o tempo acabar com o app em segundo plano|Alerts when the timer ends with the app in the background/i.test(e.textContent))e.textContent=tr('Avisa quando o timer acaba com o app aberto.','Alerts when the timer ends while the app is open.');
    }
  }
  window.umPassoWebDecorate=decorate;
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button[data-action]');
    if(!b)return;
    if(nativeOnly.has(b.dataset.action)){e.preventDefault();e.stopImmediatePropagation();toast(notice());return}
    if(b.dataset.action==='webSoundTest'){e.preventDefault();e.stopImmediatePropagation();unlockAudio();setTimeout(()=>{alertSound();toast(tr('Teste de som com o app aberto.','Sound test while the app is open.'))},150)}
  },true);
  const card=(title,body)=>'<section class="card page-card"><h2>'+title+'</h2>'+body+'</section>';
  window.umPassoWebClock=()=>card(tr('Relógio do celular','Phone clock'),'<p class="description">'+notice()+'</p><button class="button secondary full34" data-page="alarmes">'+tr('Ver programação de avisos','View planned reminders')+'</button>');
  window.umPassoWebTransfer=()=>'<section class="card page-card pref-panel318"><h2>'+tr('Transferir entre dispositivos','Transfer between devices')+'</h2><p class="description">'+tr('Mova seus dados para outro aparelho usando um arquivo de backup.','Move your data to another device using a backup file.')+'</p>'+prefActions318(prefAction318('export',tr('Exportar cópia','Export backup')),prefAction318('import',tr('Importar cópia','Import backup'),tr('Substitui os registros locais após confirmação','Replaces local records after confirmation')))+prefNote318(tr('O arquivo JSON não é criptografado e pode conter informações privadas. Guarde-o em segurança.','The JSON file is unencrypted and may contain private information. Store it securely.'))+'</section>';
  window.umPassoWebAgenda=()=>header(tr('Minha agenda','My calendar'),tr('Planeje compromissos e exporte para o calendário.','Plan events and export them to your calendar.'),'',false)+card(tr('Calendário do celular','Phone calendar'),'<p class="description">'+tr('O PWA não lê eventos do calendário do iPhone. Você pode exportar uma tarefa como arquivo .ics e abrir no Calendário.','The PWA cannot read iPhone calendar events. Export a task as an .ics file and open it in Calendar.')+'</p><button class="button secondary full34" data-action="calendar23">'+tr('Exportar tarefa para calendário','Export task to calendar')+'</button>');
  const escapeICS=x=>String(x).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const dateICS=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  window.umPassoCalendarExport=(title,start,end)=>{
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return;
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Um Passo//PWA//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+Date.now()+'-'+Math.random().toString(36).slice(2)+'@umpasso','DTSTAMP:'+dateICS(Date.now()),'DTSTART:'+dateICS(start),'DTEND:'+dateICS(end),'SUMMARY:'+escapeICS(title),'END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const url=URL.createObjectURL(new Blob([lines],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='um-passo.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    toast(tr('Arquivo de calendário preparado. Abra-o no Calendário.','Calendar file prepared. Open it in Calendar.'));
  };
  window.umPassoWebHealth=()=>header(tr('Saúde do aplicativo','App health'),tr('Diagnóstico local da versão web.','Local web diagnostics.'),'',false)+card(tr('Armazenamento','Storage'),'<p class="description">'+tr('O PWA usa armazenamento local do navegador, não SQLite. Os dados não são sincronizados automaticamente com outros aparelhos.','The PWA uses browser local storage, not SQLite. Data is not automatically synced across devices.')+'</p><div class="diagnostic30"><span>'+tr('Dados salvos','Data saved')+'</span><b>'+(!storageError?tr('Sim','Yes'):tr('Confira o armazenamento','Check storage'))+'</b></div><div class="diagnostic30"><span>Offline</span><b>'+(navigator.serviceWorker?.controller?tr('Ativo','Active'):tr('Preparando','Preparing'))+'</b></div><button class="button secondary full34" data-page="ajustes">'+tr('Gerenciar seus dados','Manage your data')+'</button>');
  window.umPassoWebAlarms=()=>{
    const plan=reminderPlan().sort((a,b)=>a.at-b.at);
    const rows=plan.map(x=>'<div class="timeline-row39"><div class="time39">'+esc(localClock39(x.at))+'<small>'+esc(shortDate(dateKey(new Date(x.at))))+'</small></div><div class="row-body"><strong>'+esc(alarmLabel39(x))+'</strong><small>'+tr(x.mode==='alarm'||x.sound?'Som · app aberto':'Aviso · app aberto',x.mode==='alarm'||x.sound?'Sound · app open':'Reminder · app open')+'</small></div><button class="button quiet" data-page="'+esc(alarmPage39(x))+'">'+tr('Abrir','Open')+'</button></div>').join('');
    return header(tr('Central de alarmes','Alarm center'),tr('Acompanhe os próximos horários.','View upcoming reminders.'),'',false)+card(tr('Funcionamento','Availability'),'<p class="description">'+notice()+'</p><button class="button secondary full34" data-action="webSoundTest">'+tr('Testar som','Test sound')+'</button>')+card(tr('Próximos avisos','Upcoming reminders'),rows||'<p class="description">'+tr('Nenhum aviso programado.','No reminders scheduled.')+'</p>')+card(tr('Gerenciar por área','Manage by area'),'<div class="action-grid39">'+[['sono',tr('Sono','Sleep')],['agua',tr('Hidratação','Hydration')],['remedios',tr('Medicamentos','Medication')],['tarefas',tr('Tarefas','Tasks')],['rotinas',tr('Rotinas','Routines')],['ajustes',tr('Outros avisos','Other reminders')]].map(([p,l])=>'<button class="button secondary" data-page="'+p+'">'+l+'</button>').join('')+'</div>');
  };
  // Only foreground reminders; no background timer or push service is claimed.
  let last=Date.now(), seen=new Set();
  document.addEventListener('pointerdown',()=>{try{unlockAudio()}catch{}},{passive:true});
  document.addEventListener('visibilitychange',()=>{last=Date.now();});
  setInterval(()=>{
    const now=Date.now(), start=Math.max(last,now-12000);last=now;
    if(document.hidden||typeof reminderPlan!=='function')return;
    try{
      for(const item of reminderPlan(new Date(start-1))){
        if(item.id==='timer'||item.at<=start-1||item.at>now)continue;
        const key=item.id+'@'+item.at;if(seen.has(key))continue;seen.add(key);
        toast(alarmLabel39(item));
        if(item.sound||item.mode==='alarm')alertSound();
      }
      if(seen.size>300)seen=new Set([...seen].slice(-150));
    }catch{}
  },4000);
  // Existing Android render ran before this adapter was loaded.
  if(typeof render==='function')render();
})();
// Updates do PWA: nenhuma alteração à base de dados local.
(() => {
  'use strict';
  const tr=(pt,en)=>window.umPassoWebTr(pt,en);
  const CHECK_INTERVAL = 15 * 60 * 1000;
  let registration = null, pending = null, info = null, pendingInfo = null;
  let lastCheck = 0, checking = false, applying = false, readyToReload = false, failure = '';
  let installTimer = 0;
  const sw = navigator.serviceWorker;
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (label, handler, primary = false) => {
    const b = make('button', label, 'button ' + (primary ? 'primary' : 'secondary') + ' compact');
    b.type = 'button'; b.addEventListener('click', handler); return b;
  };
  const ask = worker => new Promise(resolve => {
    if (!worker) return resolve(null);
    const channel = new MessageChannel();
    const finish = result => { clearTimeout(timer); channel.port1.close(); resolve(result); };
    const timer = setTimeout(() => finish(null), 1500);
    channel.port1.onmessage = event => finish(event.data && typeof event.data.version === 'string' ? event.data : null);
    try { worker.postMessage({ type: 'UMPASSO_VERSION' }, [channel.port2]); }
    catch { finish(null); }
  });
  function banner() {
    let box = document.getElementById('pwa-update-banner');
    if (!pending && !readyToReload && !applying) { if (box) box.remove(); return; }
    if (!box) {
      box = make('aside', '', 'card');
      box.id = 'pwa-update-banner'; box.setAttribute('aria-label', 'Atualização do Um Passo');
      Object.assign(box.style, {
        position:'fixed', left:'12px', right:'12px', top:'max(12px, env(safe-area-inset-top))',
        maxWidth:'440px', margin:'0 auto', padding:'16px', zIndex:'1000',
        boxShadow:'0 8px 28px #0005', boxSizing:'border-box'
      });
      document.body.append(box);
    }
    box.replaceChildren();
    box.append(make('strong', applying ? tr('Atualizando…','Updating…') : tr('Nova versão disponível','New version available')));
    const current = readyToReload ? tr('A nova versão está pronta. Salve alterações abertas e recarregue.','A new version is ready. Save open changes and reload.') :
      applying ? tr('Aguarde a conclusão.','Please wait.') : tr('Salve alterações abertas antes de atualizar.','Save open changes before updating.') +
      (pendingInfo ? ' · ' + pendingInfo.version : '');
    box.append(make('p', current, 'description'));
    if (!applying) {
      box.append(button(readyToReload ? tr('Recarregar agora','Reload now') : tr('Atualizar agora','Update now'), updateNow, true));
      box.append(button(tr('Depois','Later'), () => box.remove()));
    }
  }
  function settings() {
    const main = document.getElementById('main');
    if (!main) return;
    const old = document.getElementById('pwa-update-settings');
    if (old) old.remove();
    if (typeof page === 'undefined' || page !== 'atualizacoes') return;
    const box = make('section', '', 'card page-card ota312 update-hero318'); box.id = 'pwa-update-settings';
    const meta=make('div','','update-meta318');meta.append(make('span',tr('Canal web','Web channel')),make('span',tr('Instalada','Installed'),'update-label318'));box.append(meta);
    box.append(make('h2',info?info.version:tr('Verificando…','Checking…'),'update-version318'));
    const current=!!info&&!pending&&!applying&&!checking&&!failure&&navigator.onLine;
    const statusBox=make('div','','update-status318'+(current?' current':failure?' warning':''));
    const indicator=make('span',current?'✓':failure?'!':pending?'↑':'•','update-indicator318');indicator.setAttribute('aria-hidden','true');
    const words=make('div');
    const status=make('p',failure||(applying?tr('Aplicando atualização…','Applying update…'):readyToReload?tr('Atualização pronta para recarregar.','Update ready to reload.'):pending?tr('Nova versão disponível.','New version available.'):checking?tr('Verificando…','Checking…'):!sw?tr('Atualização automática indisponível neste navegador.','Automatic updates unavailable in this browser.'):!navigator.onLine?tr('Sem conexão. O app continua disponível offline.','Offline. Your app remains available.'):tr('Verificação automática ao abrir o aplicativo.','Automatic check when opening the app.')));
    status.setAttribute('role','status');words.append(status);if(pendingInfo)words.append(make('small',tr('Nova versão: ','New version: ')+pendingInfo.version));statusBox.append(indicator,words);box.append(statusBox);
    if(pending||readyToReload){const apply=button(tr('Atualizar agora','Update now'),updateNow,true);apply.classList.add('full34');box.append(apply);}
    const b=button(tr('Verificar atualizações','Check for updates'),()=>check(true),!pending&&!readyToReload);b.disabled=checking||!registration||applying||!navigator.onLine;b.classList.add('full34');box.append(b);
    if(info&&Array.isArray(info.notes)){
      const history=make('div','','update-history318');const details=make('details','','pref-info318');
      details.append(make('summary',tr('Histórico de novidades','Release history')));
      for(const note of info.notes)details.append(make('p',note.version+' — '+tr(note.text,note.en||note.text),'description'));
      history.append(details);box.append(history);
    }
    const panel=document.getElementById('pwa-update-panel');
    if(panel)panel.replaceChildren(box);else main.append(box);
  }
  function refresh() { settings(); banner(); }
  window.umPassoWebVersion=()=>info?.version||'3.13.2';
  const decorate = window.umPassoWebDecorate;
  window.umPassoWebDecorate = pageName => { if (decorate) decorate(pageName); settings(); };
  async function detect() {
    if (!registration) return;
    const waiting = registration.waiting;
    if (waiting && sw.controller) {
      pending = waiting;
      const latest = await ask(waiting);
      if (registration.waiting !== waiting || pending !== waiting) return;
      pendingInfo = latest;
    } else if (!applying) {
      pending = null; pendingInfo = null;
    }
    refresh();
  }
  const watched = new WeakSet();
  function watch(worker) {
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') detect();
      if (worker.state === 'redundant' && !applying) {
        failure = tr('Não foi possível preparar a nova versão. Tente novamente com internet.','Could not prepare the update. Try again online.');
        refresh();
      }
    });
  }
  async function check(force = false) {
    if (!registration || checking || applying || !navigator.onLine || (!force && Date.now() - lastCheck < CHECK_INTERVAL)) return;
    checking = true; failure = ''; lastCheck = Date.now(); refresh();
    try {
      await registration.update();
      watch(registration.installing);
      await detect();
      if (force && !pending && !registration.installing && !readyToReload) failure = tr('Você está usando a versão disponível.','You are up to date.');
    } catch { failure = tr('Não foi possível verificar agora. Tente novamente quando houver internet.','Could not check. Try again online.'); }
    finally { checking = false; refresh(); }
  }
  function updateNow() {
    if (readyToReload) { location.reload(); return; }
    if (!pending || applying) return;
    applying = true; failure = ''; refresh();
    // Only this tab reloads on explicit approval. Other tabs retain their edits.
    try {
      pending.postMessage({ type: 'UMPASSO_ACTIVATE' });
      installTimer = setTimeout(() => {
        applying = false; failure = tr('A atualização demorou. Tente novamente ou feche e abra o aplicativo.','Update timed out. Retry or reopen the app.'); detect();
      }, 20000);
    } catch {
      applying = false; failure = tr('Não foi possível aplicar a atualização.','Could not apply the update.'); refresh();
    }
  }
  settings();
  if (!sw) return;
  let hadController = Boolean(sw.controller);
  sw.addEventListener('controllerchange', async () => {
    clearTimeout(installTimer);
    const userApproved = applying;
    applying = false; pending = null; pendingInfo = null;
    if (userApproved) { location.reload(); return; }
    if (hadController) readyToReload = true;
    else { hadController = true; info = await ask(sw.controller); }
    refresh();
  });
  sw.register('./sw.js', { updateViaCache: 'none' }).then(async reg => {
    registration = reg;
    reg.addEventListener('updatefound', () => watch(reg.installing));
    watch(reg.installing);
    info = await ask(sw.controller);
    await detect();
    check();
  }).catch(() => { failure = tr('Não foi possível iniciar o modo offline e as atualizações.','Could not start offline mode and updates.'); refresh(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { detect(); check(true); }
  });
  window.addEventListener('online', () => check(true));
  window.addEventListener('focus', () => { detect(); check(); });
  setInterval(() => { if (document.visibilityState === 'visible') check(); }, CHECK_INTERVAL);
})();
