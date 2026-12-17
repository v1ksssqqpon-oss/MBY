'use strict';
globalThis.SportsBooking={
 sports:[
  {id:'football',name:'Футбол',icon:'⚽',note:'Поля и мини-футбол',paths:['/opmet','/zpmet','/opce','/zpce','/gamemet','/gzvv2']},
  {id:'basketball',name:'Баскетбол',icon:'◉',note:'Открытые площадки',paths:['/bpmet','/bpce','/bp4z']},
  {id:'swimming',name:'Плавание',icon:'≈',note:'Бассейн и свободное плавание',paths:['/chvv2','/basmet']},
  {id:'tennis',name:'Теннис',icon:'◌',note:'Выбор корта и времени',paths:['/tkce','/tk4z','/tkmet']},
  {id:'volleyball',name:'Волейбол',icon:'◎',note:'Площадки и игровые залы',paths:['/vpmet','/vpce','/gamemet','/gzvv2']},
  {id:'ice',name:'Катание на коньках',icon:'✳',note:'Массовое катание и ледовые площадки',paths:['/led2','/hkmet','/hocktekst','/upce']},
  {id:'hockey',name:'Хоккей',icon:'↗',note:'Лёд, коробки и бросковая зона',paths:['/led2','/hkmet','/hocktekst','/bzr']},
  {id:'fitness',name:'Фитнес и ОФП',icon:'✦',note:'Тренажёрные залы и подготовка',paths:['/tzmet','/sz2','/ofpmet','/workoutmet','/aerobmet']},
  {id:'martial',name:'Единоборства',icon:'◇',note:'Борцовские залы',paths:['/ze4z','/bzce','/bzce206']},
  {id:'table-tennis',name:'Настольный теннис',icon:'↔',note:'Выбор стола',paths:['/table_tennis']},
  {id:'padel',name:'Падел-теннис',icon:'◒',note:'Площадка «Металлиста»',paths:['/upmet']},
  {id:'beach',name:'Пляжный спорт',icon:'☀',note:'Площадки №1 и №2',paths:['/ppvsmet','/ppvsmet2']}
 ],
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 group(path){if(['/led','/led2','/sz2','/bzr','/pled'].includes(path))return 'ice';if(path.includes('met'))return 'met';if(path.includes('tekst'))return 'tekst';return 'vympel';},
 complexes:{met:{name:'«Металлист»',address:'ул. Орджоникидзе, д. 6'},vympel:{name:'«Вымпел»',address:'Октябрьский бульвар, д. 10'},ice:{name:'Арена им. А. В. Касатонова',address:'Октябрьский бульвар, д. 10'},tekst:{name:'«Текстильщик»',address:'мкр. Текстильщик, ул. Советская, д. 7'}},
 labels:{'/opmet':'Основное футбольное поле','/zpmet':'Запасное футбольное поле','/opce':'Основное футбольное поле','/zpce':'Запасное футбольное поле','/gamemet':'Игровой зал · мини-футбол и волейбол','/gzvv2':'Игровой зал бассейна','/chvv2':'Бассейн «Вымпел»','/basmet':'Бассейн ФОК «Металлист»','/bpmet':'Баскетбольная площадка','/bpce':'Баскетбольные площадки центрального ядра','/bp4z':'Баскетбольная площадка у 4-зального корпуса','/tkce':'Теннисные корты №1–5','/tk4z':'Теннисные корты №6–10','/tkmet':'Теннисный корт','/led2':'Ледовая арена','/hkmet':'Хоккейная коробка','/hocktekst':'Хоккейная площадка','/upce':'Универсальная площадка · лёд'},
 url(sport='',place='',complex=''){const q=new URLSearchParams({booking:sport});if(place)q.set('place',place);if(complex)q.set('complex',complex);return '#'+q;},
 parse(hash){const p=new URLSearchParams(hash.slice(1));return {sport:p.get('booking')||'',place:p.get('place')||'',complex:p.get('complex')||''};},
 back(hash){const p=this.parse(hash);return this.url(p.place?p.sport:'','',p.complex);},
 available(sport,pages,complex){return sport.paths.filter(path=>pages[path]?.widgets?.length&&(!complex||this.group(path)===complex));},
 render(hash,pages,widgetHTML){
  const {sport:id,place,complex:raw}=this.parse(hash),complex=this.complexes[raw]?raw:'',sport=this.sports.find(s=>s.id===id),esc=this.esc;
  const paths=sport?this.available(sport,pages,complex):[];const selected=paths.includes(place)?place:null;const step=selected?3:sport?2:1;
  const steps='<ol class="booking-steps">'+['Вид спорта','Площадка','Время и оплата'].map((name,i)=>'<li'+(i+1===step?' aria-current="step"':'')+'><span>0'+(i+1)+'</span>'+name+'</li>').join('')+'</ol>';
  let html='';
  if(!sport){html='<div class="eyebrow muted">ТВОЁ ВРЕМЯ ДЛЯ СПОРТА</div><h2>Чем займёмся?</h2><p class="booking-lead">Выберите вид спорта'+(complex?' в комплексе '+esc(this.complexes[complex].name):'')+'. Подскажем, где можно записаться.</p><div class="sport-grid">'+this.sports.filter(s=>this.available(s,pages,complex).length).map(s=>'<a class="sport-choice" href="'+this.url(s.id,'',complex)+'"><span class="sport-icon" aria-hidden="true">'+s.icon+'</span><h3>'+s.name+'</h3><p>'+s.note+'</p><span class="sport-arrow" aria-hidden="true">→</span></a>').join('')+'</div><div class="booking-secondary"><a href="#page=/subscription">Купить абонемент →</a><a href="#page=/alloplata">Все площадки →</a></div>';}
  else if(!selected){html='<a class="booking-back" href="'+this.url('','',complex)+'">← Виды спорта</a><h2>'+esc(sport.name)+': где удобно?</h2><p class="booking-lead">Выберите площадку. Свободное время и стоимость увидите на следующем шаге.</p><div class="booking-places">'+paths.map(path=>{const c=this.complexes[this.group(path)];return '<a class="booking-place" href="'+this.url(sport.id,path,complex)+'"><span class="place-complex">'+esc(c.name)+'</span><h3>'+esc(this.labels[path]||pages[path].title)+'</h3><p>'+esc(c.address)+'</p><span class="btn dark">Выбрать время <span aria-hidden="true">→</span></span></a>';}).join('')+'</div>';if(!paths.length)html+='<p>Запись по этому направлению пока недоступна.</p>';}
  else{const page=pages[selected],c=this.complexes[this.group(selected)],label=this.labels[selected]||page.title;const warnings=(page.blocks||[]).filter(t=>/справк|не более|меньше 18|возврат|санитарн/i.test(t));html='<a class="booking-back" href="'+this.url(sport.id,'',complex)+'">← Другие площадки</a><div class="booking-selected"><div><div class="eyebrow muted">'+esc(sport.name)+' / '+esc(c.name)+'</div><h2>'+esc(label)+'</h2><p>'+esc(c.address)+'</p></div><a class="text-link" href="#page='+selected+'">О площадке →</a></div>'+warnings.map(t=>'<p class="booking-important">'+esc(t)+'</p>').join('')+widgetHTML({...page,source:''});}
  return '<div class="panel-content booking-content">'+steps+html+'</div>';
 }
};
