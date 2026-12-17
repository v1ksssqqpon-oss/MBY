'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const venues=[
{id:'vskvim',type:'ВОДНО-СПОРТИВНЫЙ КОМПЛЕКС',name:'«Вымпел»',address:'Октябрьский бульвар, д. 10',hours:'07:00 — 23:00',tags:['water','ice','team','fitness','outdoor'],image:'assets/vskbas0.jpg',label:'Вода · спорт · движение'},
{id:'met',type:'ВОДНО-СПОРТИВНЫЙ КОМПЛЕКС',name:'«Металлист»',address:'ул. Орджоникидзе, д. 6',hours:'07:00 — 23:00',tags:['water','team','fitness','outdoor'],image:'assets/met1.jpg',label:'Вместе — к победе'},
{id:'led',type:'ЛЕДОВАЯ АРЕНА',name:'им. А. В. Касатонова',address:'Октябрьский бульвар, д. 10',hours:'06:30 — 24:00',tags:['ice','fitness'],image:'assets/ice.jpg',label:'На лёд круглый год'},
{id:'tekst',type:'КОМПЛЕКС СПОРТИВНЫХ ПЛОЩАДОК',name:'«Текстильщик»',address:'мкр. Текстильщик, ул. Советская, д. 7',hours:'07:00 — 22:00',tags:['team','outdoor'],image:'assets/home2.jpg',label:'Спорт на свежем воздухе'}];
let data={},loadError=false;const loaded=SiteData.load('api/content','content.json',d=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.values(d).every(p=>p&&typeof p.title==='string'&&Array.isArray(p.blocks))).then(d=>{
 data=d;renderContentSections();return data;
}).catch(()=>{loadError=true;for(const id of ['object-groups','tariff-groups','document-links']){const root=document.getElementById(id);if(root){root.replaceChildren();const text=document.createElement('p');text.textContent='Не удалось получить данные сайта. Проверьте запуск сервера через START.cmd или npm start.';const retry=document.createElement('button');retry.className='btn dark';retry.textContent='Повторить загрузку';retry.onclick=()=>location.reload();root.append(text,retry);}}return {};});
const panel=$('#panel');const content=$('#panel-content');let lastFocus=null;
function renderVenues(filter='all'){$('#venue-grid').innerHTML=venues.filter(v=>filter==='all'||v.tags.includes(filter)).map((v,i)=>`<a class="venue-card ${v.id==='led'?'ice-card':''}" style="animation-delay:${i*65}ms" href="#page=/${v.id}"><div class="venue-image"><img src="${v.image}" loading="lazy" alt="${esc(v.type+' '+v.name)}"><span class="venue-tag">${v.label}</span></div><div class="venue-body"><small>${v.type}</small><h3>${v.name}</h3><div class="venue-address">↗ ${v.address}</div><div class="venue-meta"><i class="status-dot"></i> ${v.hours} <span>· ежедневно</span></div><div class="venue-foot">Подробнее о площадке <span>↗</span></div></div></a>`).join('')}
renderVenues();
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{$$('[data-filter]').forEach(c=>c.classList.toggle('active',c===b));renderVenues(b.dataset.filter)}));
$('#menu-toggle').addEventListener('click',()=>{const open=$('nav').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open))});
$$('nav a,nav button').forEach(a=>a.addEventListener('click',()=>{$('nav').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false')}));
$('#accessibility').addEventListener('click',()=>{document.body.classList.toggle('large-text');localStorage.setItem('sport-large-text',document.body.classList.contains('large-text')?'1':'0');$('#accessibility').setAttribute('aria-pressed',String(document.body.classList.contains('large-text')))});
try{if(localStorage.getItem('sport-large-text')==='1')document.body.classList.add('large-text')}catch{}
function openPanel(){if(!panel.open){lastFocus=document.activeElement;panel.showModal();document.body.style.overflow='hidden'}panel.scrollTop=0;$('#panel-back').hidden=!(location.hash.startsWith('#page=')||location.hash.startsWith('#booking'));panel.classList.toggle('wide-panel',location.hash.startsWith('#booking')||!!content.querySelector('.ledokat-frame,.subscription-frame'));}
function closePanel(){panel.close();document.body.style.overflow='';if(/^(#page=|#search|#catalog|#schedule|#booking)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);document.title='Спорт Королёв — территория движения';lastFocus?.focus?.()}
$('#panel-close').addEventListener('click',closePanel);panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});$('#panel-back').addEventListener('click',()=>{if(location.hash.startsWith('#booking')){location.hash=SportsBooking.back(location.hash);return;}const p=decodeURIComponent(location.hash.slice(6));location.hash=isTariff(p)?'tariffs':isInstitution(p)?'documents':'objects'});$('.panel-home').addEventListener('click',()=>closePanel());
$$('[data-action]').forEach(b=>b.addEventListener('click',()=>location.hash=b.dataset.action));
function localLink(url){try{const u=new URL(url);if(u.hostname.replace('www.','')==='sportkorolev.ru'&&u.pathname==='/page30440020.html')return '#page=/subscription';if(u.hostname.replace('www.','')==='sportkorolev.ru'&&data[u.pathname])return u.pathname==='/subscription'?'#page=/subscription':'#page='+u.pathname;return url}catch{return url}}
function linkHTML(l){let url=localLink(l.url),external=!url.startsWith('#')&&!url.startsWith('tel:')&&!url.startsWith('mailto:');return `<a href="${esc(url)}" ${external?'target="_blank" rel="noopener"':''}>${esc(l.text)}<span>${external?'↗':'→'}</span></a>`}
function heading(s){return `<div class="reader-heading">${esc(s)}</div>`}
const categories=[{label:'Площадки и залы',test:p=>!/^\/(pay|paya|pled|privacy|offer|about|contakts|plansm|gto|vacant|postanovleniya|subscription|alloplata)/.test(p)},{label:'Тарифы и абонементы',test:p=>/^\/(pay|pled|subscription|alloplata|page304)/.test(p)},{label:'Об учреждении и документы',test:p=>/^\/(privacy|offer|about|contakts|plansm|gto|vacant|postanovleniya)/.test(p)}];
function catalog(search=false){content.innerHTML=`<div class="panel-content"><div class="eyebrow muted">ВСЯ ИНФОРМАЦИЯ В ОДНОМ МЕСТЕ</div><h2>${search?'Что будем искать?':'Объекты, услуги и документы'}</h2><label for="catalog-search" class="sr-only">Поиск по названию, виду спорта или адресу</label><input class="search-input" id="catalog-search" type="search" placeholder="Плавание, тарифы, ГТО…" autocomplete="off"><div class="catalog-count" id="catalog-count"></div><div id="catalog-results"></div></div>`;const input=$('#catalog-search');function update(){const q=input.value.toLocaleLowerCase('ru').trim(),entries=Object.entries(data).filter(([p,d])=>p!=='/'&&(!q||[d.title,...d.blocks].join(' ').toLocaleLowerCase('ru').includes(q)));$('#catalog-count').textContent=q?`Найдено разделов: ${entries.length}`:`${entries.length} разделов · разделы сайта`;$('#catalog-results').innerHTML=entries.length?categories.map(cat=>{const list=entries.filter(([p])=>cat.test(p));return list.length?`${heading(cat.label)}<div class="catalog-list">${list.map(([p,d])=>`<a class="catalog-item" href="#page=${esc(p)}"><span>${esc(d.title)}</span><span>↗</span></a>`).join('')}</div>`:''}).join(''):'<div class="empty">Ничего не нашли. Попробуйте «бассейн», «тарифы» или название площадки.</div>'}input.addEventListener('input',update);update();openPanel();if(search)setTimeout(()=>input.focus(),70)}
function booking(){content.innerHTML=SportsBooking.render(location.hash,data,ledokatHTML);openPanel();}
function tableHTML(t){return `<div class="table-wrap" tabindex="0" role="region" aria-label="Таблица услуг и тарифов"><table>${t.head.some(Boolean)?`<thead><tr>${t.head.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead>`:''}<tbody>${t.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function renderPage(path){
 const original=data[path];if(!original){content.innerHTML='<div class="panel-content"><h2>Раздел недоступен</h2><a class="btn dark" href="#booking">Выбрать занятие</a></div>';openPanel();return;}
 const d=path==='/alloplata'?{...original,blocks:[],links:[],tables:[],flow:[],images:[]}:original;
 document.title=d.title+' — Спорт Королёв';
 const facility=!isTariff(path)&&!isInstitution(path)&&!['/subscription','/alloplata','/ledokat-catalog','/'].includes(path);
 const title=d.title,escText=t=>'<p>'+esc(t)+'</p>';
 const flow=d.flow||[...(d.blocks||[]).map(text=>({text})),...(d.tables||[]).map(table=>({table}))];
 const meaningful=flow.filter(item=>item.table||(item.text&&item.text.toLowerCase()!==title.toLowerCase()&&item.text!=='Онлайн запись и оплата'));
 const important=item=>item.text&&/справк|не более|меньше 18|возврат|санитарн/i.test(item.text);
 const renderItems=items=>items.map(item=>item.table?tableHTML(item.table):escText(item.text)).join('');
 const intro=facility?renderItems(meaningful.filter(important)):renderItems(meaningful);
 const details=facility&&meaningful.filter(item=>!important(item)).length?'<details class="venue-details"><summary>О площадке и администрации</summary><div>'+renderItems(meaningful.filter(item=>!important(item)))+'</div></details>':'';
 const links=(d.links||[]).filter(l=>!['НАЗАД','Назад','наверх'].includes(l.text));
 const actionLinks=links.filter(l=>localLink(l.url).startsWith('#')&&!/Правила|Положени|Политик|соглашени/i.test(l.text));
 const docLinks=links.filter(l=>!actionLinks.includes(l));
 let images=(d.images||[]).filter(u=>!u.includes('.svg')).slice(0,4);if(path==='/led')images=['assets/ice.jpg',...images].slice(0,3);if(path==='/tekst')images=['assets/home2.jpg'];
 const gallery=images.length?'<div class="reader-gallery">'+images.map(u=>'<img src="'+esc(u)+'" alt="'+esc(title)+'" loading="lazy">').join('')+'</div>':'';
 const widget=ledokatHTML(d)+TariffPayment.render(path,data,ledokatHTML);
 const choose=facility&&!d.widgets?.length?'<a class="btn dark venue-choose" href="'+SportsBooking.url('','',SportsBooking.group(path))+'">Выбрать занятие и время →</a>':'';
 content.innerHTML='<article class="panel-content"><div class="eyebrow muted">СПОРТ КОРОЛЁВ / '+(isTariff(path)?'ТАРИФЫ':facility?'ПЛОЩАДКА':'ИНФОРМАЦИЯ')+'</div><h2>'+esc(title)+'</h2>'+choose+intro+widget+(actionLinks.length?'<div class="reader-links">'+actionLinks.map(linkHTML).join('')+'</div>':'')+gallery+details+(docLinks.length?'<details class="venue-details"><summary>Документы и контакты</summary><div class="reader-links">'+docLinks.map(linkHTML).join('')+'</div></details>':'')+'</article>';
 openPanel();if(path==='/alloplata')TariffPayment.directory();
}

async function route(){await loaded;let h=location.hash;if(loadError&&/^#(page=|catalog|search|schedule|booking)/.test(h)){content.innerHTML='<div class="panel-content"><h2>Не удалось загрузить информацию</h2><p>Проверьте соединение и обновите страницу.</p><button class="btn dark" onclick="location.reload()">Повторить загрузку</button></div>';openPanel();return}if(h.startsWith('#page='))renderPage(decodeURIComponent(h.slice(6)));else if(h==='#search'||h==='#catalog')catalog(h==='#search');else if(h==='#schedule'||h.startsWith('#booking'))booking();else if(panel.open){panel.close();document.body.style.overflow=''}}
window.addEventListener('hashchange',route);route();

function isTariff(p){return /^\/(pay|pled|page30428578)/.test(p)}
function isInstitution(p){return ['/privacy','/offer','/about','/contakts','/plansm','/gto','/vacant','/postanovleniya'].includes(p)}
function venueGroup(p){if(['/led','/led2','/sz2','/bzr','/pled'].includes(p))return 'ice';if(p.includes('met'))return 'met';if(p.includes('tekst'))return 'tekst';return 'vympel'}
const sectionVenues=[{id:'vympel',name:'ВСК «Вымпел»',path:'/vskvim',label:'Бассейн, залы и открытые площадки',icon:'≈'}, {id:'met',name:'ВСК «Металлист»',path:'/met',label:'Игровые виды, плавание и фитнес',icon:'↗'}, {id:'ice',name:'Ледовая арена',path:'/led',label:'Им. А. В. Касатонова',icon:'✳'}, {id:'tekst',name:'КСП «Текстильщик»',path:'/tekst',label:'Спорт на свежем воздухе',icon:'⚑'}];
function shortPageTitle(p,d){const labels={'/pled':'Ледовая арена','/payvskbas':'Бассейн','/paybasmet':'Бассейн','/paybpce':'Баскетбольные площадки','/paybzce':'Борцовские залы','/payopce':'Основное футбольное поле','/paytkce':'Теннисные корты','/payupce':'Универсальная площадка · лёд','/payvlce':'Волейбольные площадки','/payzece':'Залы единоборств','/payzhbas':'Зал хореографии','/payzpce':'Запасное футбольное поле','/page30428578.html':'Игровой зал','/payaerobmet':'Зал аэробики','/payizmet':'Игровой зал','/payofpmet':'Зал ОФП','/payopmet':'Основное футбольное поле','/payppvsmet':'Площадки для пляжных видов спорта','/paytkmet':'Теннисные корты','/paytrenmet':'Тренажёрный зал','/payzpmet':'Запасное футбольное поле','/payupltekst':'Универсальная спортивная площадка'};if(labels[p])return labels[p];const title=d.title.replace(/^Спортивное сооружение /i,'').replace(/\s+(?:ВСК|ФОК|КСП)\s*[«"].*$/i,'');return title.charAt(0).toUpperCase()+title.slice(1)}
function sectionRow([p,d]){return `<a class="section-row" href="#page=${esc(p)}"><span>${esc(shortPageTitle(p,d))}</span><span aria-hidden="true">↗</span></a>`}
function renderContentSections(){
 const entries=Object.entries(data).filter(([p])=>p!=='/');
 const objects=entries.filter(([p])=>!isTariff(p)&&!isInstitution(p)&&!['/subscription','/alloplata'].includes(p));
 $('#object-groups').innerHTML=sectionVenues.map(v=>{const list=objects.filter(([p])=>venueGroup(p)===v.id&&p!==v.path);return `<div class="object-group"><div class="group-heading"><span class="group-symbol">${v.icon}</span><div><h3>${v.name}</h3><p>${v.label}</p></div><a class="group-home" href="#page=${v.path}" aria-label="Подробнее: ${v.name}">↗</a></div><details class="group-details" name="object-list"><summary>Объекты и спортивные залы <span>${list.length} <b>+</b></span></summary><div class="group-list">${list.map(sectionRow).join('')}</div></details></div>`}).join('');
 $('#tariff-groups').innerHTML=sectionVenues.map(v=>{const list=entries.filter(([p])=>isTariff(p)&&venueGroup(p)===v.id);return `<details class="tariff-group" name="tariff-list"><summary><span class="tariff-icon">${v.icon}</span><span><b>${v.name}</b><small>${list.length} ${list.length===1?'раздел':'разделов'} с тарифами</small></span><span class="expand-sign">+</span></summary><div class="group-list">${list.map(sectionRow).join('')}</div></details>`}).join('');
 const official=[{text:'Договор-оферта',url:'https://sportkorolev.ru/offer'},{text:'Политика конфиденциальности',url:'https://sportkorolev.ru/privacy'},{text:'Реквизиты и контакты',url:'https://sportkorolev.ru/contakts'},{text:'Меры поддержки участников СВО и их семей',url:'https://sportkorolev.ru/postanovleniya'}];
 const rules=sectionVenues.map(v=>{const d=data[v.id==='vympel'?'/vskbas':v.id==='ice'?'/led':v.path];const rule=d?.links.find(l=>/Правила посещения/i.test(l.text));return rule?{text:'Правила посещения · '+v.name,url:rule.url}:null}).filter(Boolean);
 $('#document-links').innerHTML=[...official,...rules].map(linkHTML).join('');
}

function ledokatHTML(page){
 if(page.widgetDirectory){setTimeout(loadLedokatDirectory,0);return '<div id="ledokat-directory" role="status">Загрузка списка…</div>';}

 const arenaSchedule=page.source==='https://sportkorolev.ru/led2'
  ? '<section class="ledokat-section" aria-label="Полное расписание ледовой арены"><h3>Полное расписание ледовой арены</h3><p><a class="text-link" href="https://ledokat.ru/widget/514" target="_blank" rel="noopener">Открыть полное расписание в отдельном окне ↗</a></p><iframe class="ledokat-frame" src="https://ledokat.ru/widget/514" title="Полное расписание ледовой арены имени А. В. Касатонова" loading="lazy"></iframe></section>'
  : '';
 const ids=[...new Set(page.widgets||[])].filter(id=>/^[a-f0-9]{32}$/.test(id));
 if(!ids.length)return arenaSchedule;
 const query=new URLSearchParams();query.append('id',ids[0]);
 const labels=page.widgetLabels||ids.map((_,i)=>'Площадка '+(i+1));
 const tabs=ids.length>1?'<div class="schedule-tabs" role="tablist" aria-label="Выбор площадки">'+ids.map((id,i)=>'<button type="button" role="tab" id="schedule-tab-'+i+'" aria-controls="schedule-frame" aria-selected="'+(i===0)+'" tabindex="'+(i===0?'0':'-1')+'" data-schedule-id="'+esc(id)+'" data-schedule-label="'+esc(labels[i])+'">'+esc(labels[i])+'</button>').join('')+'</div>':'';
 return arenaSchedule+'<section class="ledokat-section" aria-label="Расписание и онлайн-запись"><h3>'+(arenaSchedule?'Онлайн-запись и оплата':'Расписание и онлайн-запись')+'</h3>'+tabs+'<div'+(tabs?' role="tabpanel" aria-labelledby="schedule-tab-0"':'')+'><iframe id="schedule-frame" class="ledokat-frame" src="ledokat.html?'+esc(query.toString())+'" title="'+esc(ids.length>1?labels[0]:'Расписание: '+page.title)+'"></iframe></div><p class="hint">Запись и оплата через защищённый сервис Ледоката.</p></section>';
}

async function loadLedokatDirectory(){
 const root=document.getElementById('ledokat-directory');if(!root)return;
 try{const response=await fetch('ledokat-inventory.json');if(!response.ok)throw Error();const list=await response.json();
 const render=entries=>[...new Set(entries.map(x=>x.group))].map(group=>'<h3>'+esc(group)+'</h3>'+entries.filter(x=>x.group===group).map(x=>'<details class="widget-choice"><summary>'+esc(x.label)+'</summary><p><a class="text-link" href="'+esc(x.url)+'" target="_blank" rel="noopener">Открыть в Ледокате ↗</a></p><iframe class="ledokat-frame" data-widget-src="'+esc('widget-entry.html?id='+x.id)+'" title="'+esc(group+' — '+x.label)+'"></iframe></details>').join('')).join('');
 root.innerHTML=render(list.filter(x=>!x.archive))+'<details class="archive-widgets"><summary>Старые и дополнительные варианты расписаний</summary><p>Варианты из личного кабинета Ледоката. Их актуальность уточняйте у администратора площадки.</p>'+render(list.filter(x=>x.archive))+'</details>';
 root.querySelectorAll('.widget-choice').forEach(item=>item.addEventListener('toggle',()=>{const frame=item.querySelector('iframe');if(item.open&&!frame.getAttribute('src'))frame.src=frame.dataset.widgetSrc;}));
 }catch{root.textContent='Не удалось загрузить список. Обновите страницу.';}
}

function selectScheduleTab(button){
 const section=button.closest('.ledokat-section'),frame=section.querySelector('#schedule-frame');
 section.querySelectorAll('[data-schedule-id]').forEach(tab=>{const selected=tab===button;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
 frame.src='ledokat.html?'+new URLSearchParams({id:button.dataset.scheduleId});
 frame.title=button.dataset.scheduleLabel;frame.parentElement.setAttribute('aria-labelledby',button.id);
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-schedule-id]');if(button)selectScheduleTab(button);});
document.addEventListener('keydown',event=>{
 const button=event.target.closest('[data-schedule-id]');if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 const tabs=[...button.parentElement.querySelectorAll('[data-schedule-id]')],index=tabs.indexOf(button);
 const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
 event.preventDefault();selectScheduleTab(tabs[next]);tabs[next].focus();
});
