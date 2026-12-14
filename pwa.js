(()=>{
const nativeOnly=new Set(['testNotice','notifyPermission','exactPermission','clockAlarm','clockTimer','clockTask23','calendar23','voiceTask','password30','channels30','battery23','chooseFolder23','disableFolder23','restoreAuto23','pullFolder39','checkpoint39','sendSleepAlarm']);
window.umPassoWebDecorate=(page)=>{
 const main=document.getElementById('main');
 if(['inicio','ajustes','alarmes','remedios','sono','agua','foco','agenda'].includes(page)){
 const note=document.createElement('p');note.className='web-note';note.textContent=page==='inicio'?'Web Beta · No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início. Os dados ficam neste navegador. Não há alarmes em segundo plano.':'Web Beta · Sem alarmes ou notificações programadas em segundo plano. Use os avisos do próprio celular para horários importantes.';main.prepend(note);
 }
 for(const b of main.querySelectorAll('button[data-action]'))if(nativeOnly.has(b.dataset.action)){b.disabled=true;b.title='Indisponível na versão web';}
};
if(typeof page!=='undefined')window.umPassoWebDecorate(page);
})();

// Updates do PWA: nenhuma alteração à base de dados local.
(() => {
  'use strict';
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
    box.append(make('strong', applying ? 'Atualizando…' : 'Nova versão disponível'));
    const current = readyToReload ? 'A nova versão está pronta. Salve alterações abertas e recarregue.' :
      applying ? 'Aguarde a conclusão.' : 'Salve alterações abertas antes de atualizar.' +
      (pendingInfo ? ' · ' + pendingInfo.version : '');
    box.append(make('p', current, 'description'));
    if (!applying) {
      box.append(button(readyToReload ? 'Recarregar agora' : 'Atualizar agora', updateNow, true));
      box.append(button('Depois', () => box.remove()));
    }
  }
  function settings() {
    const main = document.getElementById('main');
    if (!main) return;
    const old = document.getElementById('pwa-update-settings');
    if (old) old.remove();
    if (typeof page === 'undefined' || page !== 'ajustes') return;
    const box = make('section', '', 'card page-card'); box.id = 'pwa-update-settings';
    box.append(make('h2', 'Atualizações'));
    box.append(make('p', 'Versão em uso: ' + (info ? info.version : 'Web Beta 2 (verificando)'), 'description'));
    const status = make('p', failure || (applying ? 'Aplicando atualização…' :
      readyToReload ? 'Atualização pronta para recarregar.' : pending ? 'Nova versão disponível.' :
      checking ? 'Verificando…' : !sw ? 'Atualização automática indisponível neste navegador.' :
      !navigator.onLine ? 'Sem conexão. O aplicativo continua disponível offline.' :
      'Verificação automática ao abrir o aplicativo.'), 'description');
    status.setAttribute('role','status'); box.append(status);
    const b = button('Verificar atualizações', () => check(true)); b.disabled = checking || !registration || applying || !navigator.onLine;
    box.append(b);
    if (pending || readyToReload) box.append(button('Atualizar agora', updateNow, true));
    if (info && Array.isArray(info.notes)) {
      const details = make('details'); details.style.marginTop = '14px';
      details.append(make('summary','Histórico de novidades'));
      for (const note of info.notes) {
        details.append(make('p', note.version + ' — ' + note.text, 'description'));
      }
      box.append(details);
    }
    main.append(box);
  }
  function refresh() { settings(); banner(); }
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
        failure = 'Não foi possível preparar a nova versão. Tente novamente com internet.';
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
      if (force && !pending && !registration.installing && !readyToReload) failure = 'Você está usando a versão disponível.';
    } catch { failure = 'Não foi possível verificar agora. Tente novamente quando houver internet.'; }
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
        applying = false; failure = 'A atualização demorou. Tente novamente ou feche e abra o aplicativo.'; detect();
      }, 20000);
    } catch {
      applying = false; failure = 'Não foi possível aplicar a atualização.'; refresh();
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
  }).catch(() => { failure = 'Não foi possível iniciar o modo offline e as atualizações.'; refresh(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { detect(); check(true); }
  });
  window.addEventListener('online', () => check(true));
  window.addEventListener('focus', () => { detect(); check(); });
  setInterval(() => { if (document.visibilityState === 'visible') check(); }, CHECK_INTERVAL);
})();
