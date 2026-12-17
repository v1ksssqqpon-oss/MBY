'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
(async()=>{
 if(Number(process.versions.node.split('.')[0])<20)throw Error('Установите Node.js 20 или новее.');
 try{const text=await fs.readFile(path.join(__dirname,'.env'),'utf8');for(const line of text.split(/\r?\n/)){const m=line.match(/^([A-Z_]+)=(.*)$/);if(m&&!Object.hasOwn(process.env,m[1]))process.env[m[1]]=m[2].replace(/^(['"])(.*)\1$/,'$2');}}catch{}
 const state=path.join(path.resolve(process.env.DATA_DIR||path.join(__dirname,'.server-data')),'state.json');
 let first=false;try{await fs.access(state);}catch(error){if(error.code!=='ENOENT')throw error;first=true;}
 if(first&&!process.env.ADMIN_PASSWORD){
  process.env.ADMIN_USER=process.env.ADMIN_USER||'admin';process.env.ADMIN_PASSWORD=crypto.randomBytes(18).toString('base64url');
  console.log('\nПервый запуск. Сохраните данные для входа в /admin:');
  console.log('Логин: '+process.env.ADMIN_USER);console.log('Пароль: '+process.env.ADMIN_PASSWORD);
  console.log('Пароль показывается только при первом запуске. Общего пароля по умолчанию нет.\n');
 }
 const port=Number(process.env.PORT)||3000;
 console.log('Сайт: http://localhost:'+port+'/');console.log('Админка: http://localhost:'+port+'/admin/');
 console.log('Откройте именно этот адрес. Не запускайте python -m http.server для рабочей версии.');
 console.log('Оставьте это окно открытым, пока работаете с сайтом.\n');
 require('./server.cjs');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
