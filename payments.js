'use strict';
// Match tariff sections to their existing booking widgets; no prices or bank details are copied into a payment form.
globalThis.TariffPayment={
 targets:{'/payvskbas':['/chvv2'],'/paybasmet':['/basmet'],'/payaerobmet':['/aerobmet'],'/paybpce':['/bpce'],'/paybzce':['/bzce','/bzce206'],'/payizmet':['/gamemet'],'/payofpmet':['/ofpmet'],'/payopce':['/opce'],'/payopmet':['/opmet'],'/payppvsmet':['/ppvsmet','/ppvsmet2'],'/paytkce':['/tkce'],'/paytkmet':['/tkmet'],'/paytrenmet':['/tzmet'],'/payupce':['/upce'],'/payupltekst':['/sttekst'],'/payvlce':['/vpce'],'/payzhbas':['/zhvv2'],'/payzpce':['/zpce'],'/payzpmet':['/zpmet'],'/pled':['/led2'],'/page30428578.html':['/gzvv2']},
 render(path,pages,widgetHTML){
  if(path==='/subscription')return this.subscription();
  if(path==='/alloplata')return '<section class="tariff-payment"><h3>Выберите площадку</h3><p>Запись и оплата открываются здесь, через виджет Ледоката.</p><div id="payment-directory">Загрузка площадок…</div></section>';
  if(!/^\/(pay|pled|page30428578)/.test(path))return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const targets=this.targets[path]||[],entries=[];const used=new Set();
  for(const target of targets){const page=pages[target];if(!page)continue;for(const [i,id] of (page.widgets||[]).entries()){if(!/^[a-f0-9]{32}$/.test(id)||used.has(id))continue;used.add(id);entries.push({name:page.widgetLabels?.[i]||page.title,id});}}
  const subscriptions=['/payvskbas','/paybasmet'].includes(path)?this.subscription(path==='/payvskbas'?'s=9&sp=1':'s=10'):'';
  const widget=entries.length?widgetHTML({title:pages[path]?.title||'Запись и оплата',source:'',widgets:entries.map(x=>x.id),widgetLabels:entries.map(x=>x.name)}):'<a class="btn dark" href="#page=/alloplata">Выбрать площадку для оплаты</a>';
  return '<section class="tariff-payment"><h3>Запись и оплата</h3><p>Выберите сеанс или услугу в форме ниже. Итоговую стоимость подтверждает Ледокат.</p>'+widget+subscriptions+'</section>';
 },
 subscription(query=''){
  return '<section class="subscription-payment"><h3>Абонементы и услуги</h3><p>Выберите комплекс, абонемент и заполните данные в защищённой форме Ледоката.</p><iframe class="subscription-frame" src="subscription.html'+(query?'?'+query.replace(/&/g,'&amp;'):'')+'" title="Покупка абонемента"></iframe></section>';
 },
 async directory(){
  const root=document.getElementById('payment-directory');if(!root)return;
  try{const response=await fetch('ledokat-inventory.json');if(!response.ok)throw Error();const list=(await response.json()).filter(x=>!x.archive&&x.embed.version===3);
   const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   root.innerHTML=[...new Set(list.map(x=>x.group))].map(group=>'<h3>'+esc(group)+'</h3>'+list.filter(x=>x.group===group).map(x=>'<details class="payment-choice"><summary>'+esc(x.label)+' — запись и оплата</summary><iframe class="ledokat-frame" data-payment-src="widget-entry.html?id='+esc(x.id)+'" title="'+esc(x.label)+'"></iframe></details>').join('')).join('');
   root.querySelectorAll('details').forEach(item=>item.addEventListener('toggle',()=>{const frame=item.querySelector('iframe');if(item.open&&!frame.getAttribute('src'))frame.src=frame.dataset.paymentSrc;}));
  }catch{root.textContent='Не удалось загрузить список площадок. Обновите страницу.';}
 }
};
