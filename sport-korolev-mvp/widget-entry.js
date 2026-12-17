'use strict';
async function mountWidget(){
 const status=document.getElementById('status'),root=document.getElementById('widget');
 try{
  const id=new URLSearchParams(location.search).get('id');
  const response=await fetch('ledokat-inventory.json');if(!response.ok)throw Error();
  const items=await response.json(),item=items.find(x=>x.id===id);
  if(!item?.embed)throw Error();
  document.title=item.group+' — '+item.label;
  const config=item.embed;
  if(config.version==='link'){
   const frame=document.createElement('iframe');frame.src=config.url;frame.title=document.title;root.append(frame);
   status.textContent='Если расписание не появилось, откройте его по ссылке в каталоге.';return;
  }
  if(![1,2,3].includes(config.version))throw Error();
  if(config.version===1||config.version===3){
   const button=document.createElement('button');button.type='button';
   button.className=config.version===1?'ledokat-widget-btn':'ledokat-widget-3-btn ledokat-widget-3-btn_style_1';
   button.textContent=config.version===1?'Онлайн-запись':'Онлайн запись и оплата';
   if(config.version===3){button.dataset.id=config.hash;button.style.backgroundColor=config.color;}
   root.append(button);
  }
  if(config.version===2||config.version===3){
   const schedule=document.createElement('div');schedule.className=config.version===2?'ledokat-widget-2':'ledokat-widget-3-schedule';
   if(config.version===3)schedule.dataset.id=config.hash;
   root.append(schedule);
  }
  const script=document.createElement('script');script.async=true;
  script.src='https://ledokat.ru/js/widget/'+config.version+'/main.js';
  if(config.version!==3){script.dataset.url='//api.ledokat.ru';script.dataset.ledokatToken=config.token;}
  const timer=setTimeout(()=>{status.textContent='Загрузка занимает больше времени. Можно открыть Ледокат по ссылке в каталоге.';},15000);
  script.onload=()=>{clearTimeout(timer);status.textContent='Если виджет не появился, откройте Ледокат по ссылке в каталоге.';};
  script.onerror=()=>{clearTimeout(timer);status.textContent='Не удалось загрузить Ледокат. Откройте его по ссылке в каталоге.';};
  document.body.append(script);
 }catch{status.textContent='Не удалось найти или загрузить виджет. Обновите страницу.';}
}
mountWidget();
