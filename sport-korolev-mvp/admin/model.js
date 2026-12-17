'use strict';
globalThis.AdminModel={
 validateNews(items){
  if(!Array.isArray(items)||items.length>1000)throw Error('Неверный список новостей.');
  const ids=new Set();
  return items.map(item=>{
   if(!item||typeof item.id!=='string'||!item.id||ids.has(item.id)||typeof item.title!=='string'||!item.title.trim()||typeof item.text!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(item.date)||!['draft','published'].includes(item.status))throw Error('Проверьте заголовок, дату и статус новости.');
   const day=new Date(item.date+'T00:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==item.date)throw Error('Неверная дата новости.');
   const image=item.image||'';if(typeof image!=='string'||(image&&(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)||image.length>410000)))throw Error('Фотография не прошла проверку. Выберите JPG, PNG или WebP через поле загрузки.');
   ids.add(item.id);return {id:item.id,title:item.title.trim(),text:item.text,date:item.date,status:item.status,...(image?{image}:{})};
  });
 },
 validatePages(pages){
  if(!pages||Array.isArray(pages)||typeof pages!=='object'||!Object.keys(pages).length)throw Error('В копии нет страниц.');
  for(const [path,page] of Object.entries(pages)){
   if(!path.startsWith('/')||!page||typeof page.title!=='string'||!Array.isArray(page.blocks)||page.blocks.some(x=>typeof x!=='string')||!Array.isArray(page.links)||page.links.some(x=>!x||typeof x.text!=='string'||typeof x.url!=='string'||! /^(https?:\/\/|mailto:|tel:|#)/i.test(x.url)))throw Error('Неверные данные страницы '+path);
   if(page.widgets&&(!Array.isArray(page.widgets)||page.widgets.some(x=>! /^[a-f0-9]{32}$/.test(x))))throw Error('Неверные виджеты страницы '+path);
  }
  return JSON.parse(JSON.stringify(pages));
 },
 backup(pages,news){return {format:'sportkorolev-backup',version:1,createdAt:new Date().toISOString(),pages:this.validatePages(pages),news:this.validateNews(news)};},
 restore(input){
  if(!input||input.format!=='sportkorolev-backup'||input.version!==1)throw Error('Выберите резервную копию Спорт Королёв версии 1.');
  return {pages:this.validatePages(input.pages),news:this.validateNews(input.news)};
 },
 update(original,title,texts,links,idsText){
  if(!title.trim())throw Error('Введите заголовок.');
  const ids=idsText.split(/\s+/).filter(Boolean);
  if(ids.some(id=>!(/^[a-f0-9]{32}$/).test(id)))throw Error('ID виджета должен содержать 32 символа: цифры и буквы a–f.');
  for(const link of links){
   if(!link.text.trim()||!link.url.trim())throw Error('Заполните название и адрес каждой ссылки.');
   if(!/^(https?:\/\/|mailto:|tel:|#)/i.test(link.url))throw Error('В ссылках разрешены https, http, mailto, tel и якоря #.');
  }
  const page=JSON.parse(JSON.stringify(original));page.title=title.trim();
  const replacements=new Map((original.blocks||[]).map((text,index)=>[text,texts[index]??text]));
  page.blocks=(original.blocks||[]).map(text=>replacements.get(text));
  if(page.flow)page.flow=page.flow.map(item=>item.text!==undefined?{...item,text:replacements.get(item.text)??item.text}:item);
  page.links=links;page.widgets=[...new Set(ids)];
  if(page.widgetLabels&&JSON.stringify(page.widgets)!==JSON.stringify(original.widgets))delete page.widgetLabels;
  return page;
 }
};
