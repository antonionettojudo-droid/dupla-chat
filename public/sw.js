self.addEventListener('push',e=>{
  const d=e.data.json();
  e.waitUntil(clients.matchAll({type:'window'}).then(list=>{
    if(list.some(c=>c.visibilityState==='visible'))return;
    return registration.showNotification(d.title,{body:d.body,tag:'dupla',renotify:true,vibrate:[200,100,200]});
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('/')));
});
