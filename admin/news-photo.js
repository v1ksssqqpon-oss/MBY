'use strict';
globalThis.NewsPhoto={
 value:'',pending:Promise.resolve(),version:0,
 set(value=''){this.version++;this.value=value;this.pending=Promise.resolve();document.getElementById('news-photo-file').value='';this.render();},
 render(){const image=document.getElementById('news-photo-preview');image.hidden=!this.value;if(this.value)image.src=this.value;else image.removeAttribute('src');document.getElementById('remove-news-photo').hidden=!this.value;},
 async read(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Выберите фотографию JPG, PNG или WebP.');
  if(file.size>15*1024*1024)throw Error('Выберите файл меньше 15 МБ.');
  const image=await createImageBitmap(file);try{
   let scale=Math.min(1,1600/Math.max(image.width,image.height));const canvas=document.createElement('canvas');let result='';
   for(let i=0;i<10;i++){canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);result=canvas.toDataURL('image/jpeg',.82);if(result.length<=410000)return result;scale*=.75;}
   throw Error('Не удалось уменьшить фотографию. Выберите другой файл.');
  }finally{image.close();}
 },
 async get(){await this.pending;return this.value;}
};
document.getElementById('news-photo-file').onchange=event=>{
 const file=event.target.files[0];if(!file)return;const version=++NewsPhoto.version;document.getElementById('news-photo-status').textContent='Подготовка фотографии…';
 NewsPhoto.pending=NewsPhoto.read(file).then(value=>{if(version!==NewsPhoto.version)return;NewsPhoto.value=value;NewsPhoto.render();document.getElementById('news-photo-status').textContent='Фотография готова. Нажмите «Сохранить новость».';}).catch(error=>{if(version===NewsPhoto.version){event.target.value='';document.getElementById('news-photo-status').textContent=error.message;}throw error;});
 NewsPhoto.pending.catch(()=>{});
};
document.getElementById('remove-news-photo').onclick=()=>{NewsPhoto.set();newsDirty=true;document.getElementById('news-photo-status').textContent='Фотография будет удалена после сохранения новости.';};
