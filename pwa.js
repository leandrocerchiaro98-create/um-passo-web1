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
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Modo offline indisponível:',e));
})();
