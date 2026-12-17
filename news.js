'use strict';
(async function renderNews(){
 const root=document.getElementById('news-feed');if(!root)return;
 try{
  let items=await SiteData.load('api/news','news.json',Array.isArray);
  if(!Array.isArray(items))throw Error();
  const visible=items.filter(x=>x&&x.status==='published'&&typeof x.title==='string'&&typeof x.text==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)).sort((a,b)=>b.date.localeCompare(a.date));
  root.replaceChildren();if(!visible.length){root.textContent='Новые публикации скоро появятся.';return;}
  for(const item of visible){
   const article=document.createElement('article');article.className='news-card';
   if(typeof item.image==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(item.image)&&item.image.length<=410000){const image=document.createElement('img');image.src=item.image;image.alt=item.title;image.loading='lazy';image.decoding='async';article.append(image);}
   const date=document.createElement('time');date.dateTime=item.date;date.textContent=new Date(item.date+'T00:00:00Z').toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
   const title=document.createElement('h3');title.textContent=item.title;
   const text=document.createElement('p');text.textContent=item.text;
   article.append(date,title,text);root.append(article);
  }
 }catch{root.textContent='Не удалось получить новости. Проверьте запуск сервера через START.cmd или npm start.';const retry=document.createElement('button');retry.className='btn dark';retry.textContent='Повторить загрузку';retry.onclick=()=>location.reload();root.append(retry);}
})();
