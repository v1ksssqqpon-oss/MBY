'use strict';
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=__dirname,MAX=10*1024*1024,DAY=8*3600*1000;
let state,dir,store;const sessions=new Map(),attempts=new Map();let queue=Promise.resolve();
async function atomic(file,value){const tmp=file+'.'+crypto.randomUUID()+'.tmp';try{await fs.writeFile(tmp,JSON.stringify(value),{mode:0o600});await fs.rename(tmp,file);}catch(error){await fs.unlink(tmp).catch(()=>{});throw error;}}
function bad(message,status=400){const error=new Error(message);error.status=status;throw error;}
function validate(pages,news){
 if(!pages||Array.isArray(pages)||typeof pages!=='object'||!Object.keys(pages).length)bad('В копии нет страниц.');
 for(const [key,p] of Object.entries(pages)){
  if(!key.startsWith('/')||!p||typeof p.title!=='string'||!Array.isArray(p.blocks)||p.blocks.some(x=>typeof x!=='string')||!Array.isArray(p.links)||p.links.some(l=>!l||typeof l.text!=='string'||typeof l.url!=='string'||! /^(https?:\/\/|mailto:|tel:|#)/i.test(l.url)))bad('Неверные данные страницы '+key);
  if(p.source&&!/^https?:\/\//i.test(p.source))bad('Неверный источник страницы.');
  if(p.widgets&&(!Array.isArray(p.widgets)||p.widgets.some(x=>! /^[a-f0-9]{32}$/.test(x))))bad('Неверный ID виджета.');
  for(const t of [...(p.tables||[]),...(p.flow||[]).filter(x=>x.table).map(x=>x.table)])if(!t||!Array.isArray(t.head)||!Array.isArray(t.rows)||t.rows.some(r=>!Array.isArray(r)))bad('Неверная таблица.');
 }
 if(!Array.isArray(news)||news.length>1000)bad('Неверный список новостей.');const ids=new Set();
 for(const n of news){if(!n||typeof n.id!=='string'||!n.id||ids.has(n.id)||typeof n.title!=='string'||!n.title.trim()||typeof n.text!=='string'||!['draft','published'].includes(n.status)||!/^\d{4}-\d{2}-\d{2}$/.test(n.date))bad('Неверная новость.');ids.add(n.id);const date=new Date(n.date+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==n.date)bad('Неверная дата новости.');
  if(n.image){if(typeof n.image!=='string'||n.image.length>410000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(n.image))bad('Неверный формат фотографии.');const bytes=Buffer.from(n.image.slice(23),'base64');if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)bad('Неверный файл фотографии.');}
 }
}
function copyOf(){return {format:'sportkorolev-backup',version:1,createdAt:new Date().toISOString(),pages:state.pages,news:state.news};}
function snapshot(){return {pages:state.pages,news:state.news,revision:state.revision,backups:state.backups};}
function checkpoint(next,label){next.backups=[{id:crypto.randomUUID(),label,copy:copyOf()},...state.backups].slice(0,5);}
async function commit(next){await atomic(store,next);state=next;}
function json(res,value,status=200){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
function session(req,res){
 const match=(req.headers.cookie||'').match(/(?:^|;\s*)sport_session=([a-f0-9]{64})/);let id=match?.[1],s=sessions.get(id);
 if(!s||s.expires<Date.now()){if(id)sessions.delete(id);id=crypto.randomBytes(32).toString('hex');s={csrf:crypto.randomBytes(32).toString('hex'),expires:Date.now()+DAY,authenticated:false};sessions.set(id,s);
 const secure=req.socket.encrypted||(process.env.TRUST_PROXY==='1'&&req.headers['x-forwarded-proto']==='https');res.setHeader('Set-Cookie','sport_session='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'+(secure?'; Secure':''));}
 return {id,s};
}
async function body(req){let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>MAX)bad('Файл превышает 10 МБ.',413);chunks.push(chunk);}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{bad('Некорректный JSON.');}}
async function api(req,res,url){
 const {id,s}=session(req,res),action=url.searchParams.get('action')||'status';
 if(req.method==='GET'&&action==='status'){json(res,{authenticated:s.authenticated,csrf:s.csrf});return;}
 if(req.method==='GET'&&action==='snapshot'){if(!s.authenticated)bad('Войдите в админку.',401);json(res,snapshot());return;}
 if(req.method!=='POST')bad('Метод не поддерживается.',405);
 if(req.headers['x-csrf-token']!==s.csrf)bad('Обновите страницу и повторите действие.',403);
 const input=await body(req);
 if(action==='login'){
  const ip=req.socket.remoteAddress,previous=attempts.get(ip);const limit=previous&&previous.until>Date.now()?previous:{count:0,until:Date.now()+15*60*1000};
  if(limit.count>=10)bad('Слишком много попыток. Повторите через 15 минут.',429);
  const password=typeof input.password==='string'?input.password:'';
  if(password.length>1024)bad('Неверный логин или пароль.',401);
  const actual=await new Promise((resolve,reject)=>crypto.scrypt(password,state.admin.salt,64,(error,key)=>error?reject(error):resolve(key)));
  if(input.login!==state.admin.login||!crypto.timingSafeEqual(actual,Buffer.from(state.admin.hash,'hex'))){limit.count++;attempts.set(ip,limit);bad('Неверный логин или пароль.',401);}
  attempts.delete(ip);sessions.delete(id);const fresh=session({socket:req.socket,headers:{...req.headers,cookie:''}},res);fresh.s.authenticated=true;json(res,{authenticated:true,csrf:fresh.s.csrf});return;
 }
 if(!s.authenticated)bad('Войдите в админку.',401);
 if(action==='logout'){sessions.delete(id);res.setHeader('Set-Cookie','sport_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');json(res,{ok:true});return;}
 const work=async()=>{
  if(input.revision!==state.revision)bad('Данные изменились в другой вкладке. Обновите админку перед сохранением.',409);
  const next=JSON.parse(JSON.stringify(state));
  if(action==='page'){
   if(typeof input.path!=='string'||!Object.hasOwn(state.pages,input.path))bad('Страница не найдена.',404);
   next.pages[input.path]=input.page;validate(next.pages,next.news);checkpoint(next,'Перед изменением страницы');
  }else if(action==='news'){
   next.news=input.news;validate(next.pages,next.news);checkpoint(next,'Перед изменением новостей');
  }else if(action==='backup')checkpoint(next,'Ручная копия');
  else if(action==='restore'){
   const copy=input.copy;if(!copy||copy.format!=='sportkorolev-backup'||copy.version!==1)bad('Неверный формат резервной копии.');
   validate(copy.pages,copy.news);checkpoint(next,'Перед восстановлением');next.pages=copy.pages;next.news=copy.news;
  }else bad('Неизвестное действие.',404);
  next.revision++;await commit(next);json(res,snapshot());
 };
 const pending=queue.then(work);queue=pending.catch(()=>{});await pending;
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2'};
async function handle(req,res){
 try{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  const url=new URL(req.url,'http://localhost');let pathname=decodeURIComponent(url.pathname);
  if(pathname==='/admin/api')return await api(req,res,url);
  if(!['GET','HEAD'].includes(req.method))bad('Метод не поддерживается.',405);
  if(pathname==='/api/health'){json(res,{ok:true,service:'sportkorolev',version:'1.0.1'});return;}
  if(pathname==='/api/news'||pathname==='/news.json'){json(res,state.news.filter(x=>x.status==='published').sort((a,b)=>b.date.localeCompare(a.date)));return;}
  if(pathname==='/api/content'||pathname==='/content.json'){json(res,state.pages);return;}
  if(pathname==='/admin'){res.writeHead(302,{Location:'/admin/'});res.end();return;}
  if(pathname==='/'||pathname.endsWith('/'))pathname+='index.html';
  const ext=path.extname(pathname).toLowerCase();if(!types[ext]||pathname.split('/').some(x=>x.startsWith('.'))||pathname.includes('\\'))bad('Не найдено.',404);
  // Only serve the public application files; server configuration and data are never public.
  if(!(pathname.startsWith('/assets/')||pathname.startsWith('/admin/')||['/index.html','/app.js','/style.css','/news.js','/payments.js','/booking.js','/booking.css','/subscription.html','/subscription.js','/site-data.js','/ledokat.html','/ledokat.js','/widget-entry.html','/widget-entry.js','/ledokat-inventory.json'].includes(pathname)))bad('Не найдено.',404);
  const file=path.resolve(ROOT,'.'+pathname);if(!file.startsWith(ROOT+path.sep))bad('Не найдено.',404);
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[ext],'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:data);
 }catch(error){if(!res.headersSent)json(res,{error:error.status?error.message:'Ошибка сервера. Проверьте доступ на запись к каталогу данных.'},error.status||(error.code==='ENOENT'?404:500));else res.end();}
}
async function start(){
 try{const env=await fs.readFile(path.join(ROOT,'.env'),'utf8');for(const line of env.split(/\r?\n/)){const m=line.match(/^([A-Z_]+)=(.*)$/);if(m&&!Object.hasOwn(process.env,m[1]))process.env[m[1]]=m[2].replace(/^(['"])(.*)\1$/,'$2');}}catch{}
 dir=path.resolve(process.env.DATA_DIR||path.join(ROOT,'.server-data'));store=path.join(dir,'state.json');await fs.mkdir(dir,{recursive:true,mode:0o700});
 try{state=JSON.parse(await fs.readFile(store,'utf8'));validate(state.pages,state.news);if(!state.admin?.hash)throw Error('Повреждены данные администратора.');}
 catch(error){if(error.code!=='ENOENT')throw error;
  const login=process.env.ADMIN_USER,password=process.env.ADMIN_PASSWORD;
  if(!login||!password||password.length<12)throw Error('При первом запуске задайте ADMIN_USER и ADMIN_PASSWORD (пароль от 12 символов) в .env или переменных окружения.');
  const salt=crypto.randomBytes(32).toString('hex'),hash=crypto.scryptSync(password,salt,64).toString('hex');
  const pages=JSON.parse(await fs.readFile(path.join(ROOT,'content.json'),'utf8')),news=JSON.parse(await fs.readFile(path.join(ROOT,'news.json'),'utf8'));validate(pages,news);
  state={admin:{login,salt,hash},pages,news,backups:[],revision:1};await atomic(store,state);
 }
 delete process.env.ADMIN_PASSWORD;
 const server=http.createServer((req,res)=>{handle(req,res);});server.requestTimeout=30000;server.headersTimeout=15000;
 setInterval(()=>{const now=Date.now();for(const [id,s] of sessions)if(s.expires<now)sessions.delete(id);for(const [id,a] of attempts)if(a.until<now)attempts.delete(id);},60000).unref();
 server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Порт занят. Закройте уже запущенный сервер или задайте другой PORT в .env.':error.message);process.exitCode=1;});
 server.listen(Number(process.env.PORT)||3000,process.env.HOST||'127.0.0.1',()=>console.log('Sport Korolev server listening on port '+server.address().port));
}
start().catch(error=>{console.error(error.message);process.exitCode=1;});
