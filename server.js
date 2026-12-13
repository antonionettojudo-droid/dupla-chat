const express=require('express'),http=require('http'),fs=require('fs'),path=require('path'),webpush=require('web-push');
const {Server}=require('socket.io');
const app=express(),server=http.createServer(app),io=new Server(server,{maxHttpBufferSize:8e6});
app.use(express.static(path.join(__dirname,'public')));
const FILE=path.join(__dirname,'data.json');
let db={vapid:null,msgs:[],subs:{}};
try{db=JSON.parse(fs.readFileSync(FILE))}catch{}
db.vapid=db.vapid||webpush.generateVAPIDKeys();
const save=()=>fs.writeFile(FILE,JSON.stringify(db),()=>{});
save();
webpush.setVapidDetails('mailto:admin@example.com',db.vapid.publicKey,db.vapid.privateKey);
const online=new Map();let call=null;
function push(from,body){
  for(const [name,sub] of Object.entries(db.subs)) if(name!==from)
    webpush.sendNotification(sub,JSON.stringify({title:from,body}),{TTL:3600}).catch(e=>{
      if(e.statusCode===404||e.statusCode===410){delete db.subs[name];save();}});
}
const presence=()=>io.to('sala').emit('online',[...online.keys()]);
io.on('connection',s=>{
  let me=null;
  s.on('join',({name}={},ok)=>{
    if(typeof ok!=='function')return;
    name=String(name||'').trim().slice(0,20);
    if(!name)return ok({error:'Digite seu nome.'});
    if(!online.has(name)&&online.size>=2)return ok({error:'A sala já tem duas pessoas.'});
    online.get(name)?.disconnect(true);
    me=name;online.set(me,s);s.join('sala');
    ok({name:me,msgs:db.msgs,key:db.vapid.publicKey});
    presence();
    if(call&&call.from!==me)s.emit('signal',call);
  });
  s.on('subscribe',sub=>{if(me&&sub){db.subs[me]=sub;save();}});
  s.on('msg',(m={})=>{
    if(!me)return;
    const msg={from:me,at:Date.now(),text:String(m.text||'').slice(0,4000)};
    if(typeof m.file==='string'&&m.file.startsWith('data:')&&m.file.length<7e6){msg.file=m.file;msg.fileName=String(m.fileName||'arquivo').slice(0,80);}
    if(!msg.text&&!msg.file)return;
    db.msgs.push(msg);db.msgs=db.msgs.slice(-100);save();
    io.to('sala').emit('msg',msg);
    push(me,msg.text||'Enviou um arquivo');
  });
  s.on('typing',()=>me&&s.to('sala').emit('typing',me));
  s.on('signal',d=>{
    if(!me||!d)return;
    const data={...d,from:me};
    if(d.type==='invite'){call=data;push(me,d.video?'Chamada de vídeo':'Chamada de voz');}
    if(d.type==='accept'||d.type==='end')call=null;
    s.to('sala').emit('signal',data);
  });
  s.on('disconnect',()=>{
    if(!me||online.get(me)!==s)return;
    online.delete(me);if(call?.from===me)call=null;
    s.to('sala').emit('signal',{type:'end',from:me});presence();
  });
});
server.listen(process.env.PORT||3000,()=>console.log('Dupla rodando na porta '+(process.env.PORT||3000)));
