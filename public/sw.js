// sw.js — browser push for Marathon-OS.
// Payload (JSON) sent by the API (api_server/server/v1/cadViewer/webPush.helper.js):
//   { title, message, url, icon?, tag?, actions?: [{ action: 'open' | 'close', title }] }
// Used for "CAD file ready" and for feedback asks ("Rate now" / "Dismiss").

const DEFAULT_ICON = '/favicon-192.png';
const DEFAULT_ACTIONS = [
    { action: 'open', title: 'Open File' },
    { action: 'close', title: 'Close' },
];

// Take over open tabs straight away, so an updated sw.js applies without closing every tab.
self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(self.clients.claim());
});

function readPayload(event) {
    if (!event.data) return {};
    try {
        return event.data.json() || {};
    } catch (e) {
        return { message: event.data.text() };
    }
}

self.addEventListener('push', function (event) {
    const data = readPayload(event);
    const actions = Array.isArray(data.actions) && data.actions.length
        ? data.actions.slice(0, 2)
        : DEFAULT_ACTIONS;
    const options = {
        body: data.message || 'Your CAD file is ready.',
        icon: data.icon || DEFAULT_ICON,
        badge: DEFAULT_ICON,
        data: { url: data.url || '/' },
        actions: actions,
    };
    if (data.tag) {
        // Same tag replaces an older notification for the same job instead of stacking.
        options.tag = data.tag;
    }

    event.waitUntil(
        self.registration.showNotification(data.title || 'Marathon-OS', options)
    );
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();

    // "Close" / "Dismiss" only closes; the body or the first button opens the link.
    if (event.action === 'close') return;

    const url = (event.notification.data && event.notification.data.url) || '/';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
            for (const client of clientList) {
                if (client.url === url && 'focus' in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(url);
            }
            return undefined;
        })
    );
});
