'use strict';
const subscriptionStatus=document.getElementById('subscription-status');
const subscriptionTimer=setTimeout(()=>{subscriptionStatus.textContent='Каталог загружается дольше обычного. Обновите страницу или обратитесь к администратору площадки.';},15000);
function subscriptionLoadFinished(){subscriptionStatus.textContent='Если каталог не появился, обновите страницу или обратитесь к администратору площадки.';}
function subscriptionLoadFailed(){clearTimeout(subscriptionTimer);subscriptionStatus.textContent='Не удалось подключиться к Ледокату. Повторите попытку позже.';}
const subscriptionObserver=new MutationObserver(()=>{if(document.querySelector('.ledokat-subscription__list, .ledokat-subscription__contentContainer form')){clearTimeout(subscriptionTimer);subscriptionStatus.hidden=true;}});
subscriptionObserver.observe(document.querySelector('.ledokat-subscription'),{childList:true,subtree:true});
