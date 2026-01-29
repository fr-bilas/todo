
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "Smart To-Do Alert";
  const options = {
    body: data.body || "You have a new task reminder.",
    icon: "https://cdn-icons-png.flaticon.com/512/906/906334.png",
    badge: "https://cdn-icons-png.flaticon.com/512/906/906334.png",
    vibrate: [200, 100, 200],
    tag: 'smart-todo-push',
    data: {
      url: self.registration.scope
    }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        let client = clientList[0];
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      return clients.openWindow(event.notification.data?.url || '/');
    })
  );
});
