'use strict';
globalThis.SiteData={
 async load(api,file,valid){
  async function get(url){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const response=await fetch(url,{cache:'no-store',signal:controller.signal});if(response.status===404||response.status===405)return null;if(!response.ok)throw Error('HTTP '+response.status);if((response.headers.get('content-type')||'').includes('text/html'))return null;const data=await response.json();if(!valid(data))throw Error('Неверные данные');return data;}finally{clearTimeout(timer);}}
  const live=await get(api);if(live!==null)return live;
  const data=await get(file);if(data===null)throw Error('Данные сайта не найдены');
  this.showStaticNotice();return data;
 },
 showStaticNotice(){
  if(document.getElementById('server-notice'))return;
  const notice=document.createElement('aside');notice.id='server-notice';notice.setAttribute('role','status');notice.style.cssText='padding:14px 24px;background:#fff2d6;color:#022049;font:14px/1.6 Arial,sans-serif';
  notice.textContent='Открыта статическая копия сайта. Для работы админки и публикации новостей запустите START.cmd или npm start и откройте адрес из окна сервера.';document.body.prepend(notice);
 }
};
