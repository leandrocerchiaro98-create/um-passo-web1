// A cada publicação que altera o app, incremente RELEASE e adicione uma entrada a NOTES.
const RELEASE = '3.14.0';
const NOTES = [
  { version: RELEASE, text: 'Seletores com busca e atividades agrupadas por turno no foco.', en: 'Searchable choices and focus activities grouped by time of day.' },
  { version: '3.13.3', text: 'Planejar em grade e rotina organizada em manhã, tarde e noite.', en: 'Planning grid and morning, afternoon and evening routines.' },
  { version: '3.13.2', text: 'Ajuste de tipografia do cronômetro.', en: 'Timer typography refinement.' },
  { version: '3.13.1', text: 'Módulos em grade, modo foco simplificado, evolução integrada e planejamento atento a períodos e compromissos.', en: 'Module grid, simpler focus, integrated progress and schedule-aware planning.' },
  { version: '3.13.0', text: 'Minha rotina unificada, planejamento por tempo e disposição, alarmes mais claros, módulos personalizáveis e acabamento visual.', en: 'Unified routine, time and energy planning, clearer alarms, customizable modules and refined layouts.' },
  { version: '3.12.6', text: 'Refinamento visual de Perfil, backups, diagnóstico e atualizações. Mais espaço, hierarquia e listas de ações.', en: 'Refined Profile, backups, diagnostics and updates with clearer spacing, hierarchy and action rows.' },
  { version: '3.12.4', text: 'Exclusão de medicamentos, configuração de rotina simplificada e retirada da caixa de pensamentos.', en: 'Delete medications, simplified routine setup and removal of the thought box.' },
  { version: '3.12.3', text: 'Encerramento cinematográfico: a escada do Um Passo, reflexão editorial e uma identidade própria.', en: 'Cinematic day completion: the Um Passo stairs, an editorial reflection and a distinctive identity.' },
  { version: '3.12.2', text: 'Novo encerramento do dia: tela imersiva, destaque do progresso e reflexão em um visual mais elegante.', en: 'New day completion: immersive screen, clear progress and an elegant reflection.' },
  { version: '3.12.1', text: 'Dia concluído: reconhecimento e reflexão diária bilíngue ao chegar a 100% dos passos e tarefas.', en: 'Day complete: recognition and a bilingual daily reflection when all steps and tasks are complete.' },
  { version: '3.12.0', text: 'Interface 3.12.0, temas e personalização, português e inglês, energia e prioridades, novos relatórios, módulos e atualizador.', en: '3.12.0 interface, themes and customization, Portuguese and English, energy and priorities, new reports, modules and updater.' },
  { version: '4.0-beta.2.1', text: 'Atualizador inteligente e acesso offline.', en: 'Smart updater and offline access.' },
  { version: '4.0-beta.2', text: 'Primeira versão PWA com acesso offline.', en: 'First PWA version with offline access.' }
];
const PREFIX = 'um-passo-web-';
const CACHE = PREFIX + RELEASE;
const SHELL = ['./','./index.html','./style.css','./app.js','./reflections313.js','./reward-stairs315.webp','./pwa.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];

// Instale o conjunto completo antes de disponibilizar uma atualização.
// O cache anterior permanece funcionando se algum download falhar.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(SHELL.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' })));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  const type = event.data && event.data.type;
  if (type === 'UMPASSO_VERSION' && event.ports[0]) {
    event.ports[0].postMessage({ version: RELEASE, notes: NOTES });
  }
  if (type === 'UMPASSO_ACTIVATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const shell = SHELL.find(path => new URL(path, self.registration.scope).pathname === url.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') return (await cache.match(new URL('./index.html', self.registration.scope))) || fetch(request);
    if (shell) return (await cache.match(new URL(shell, self.registration.scope))) || fetch(request);
    return fetch(request);
  })());
});
