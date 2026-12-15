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
        data: {
            url: data.url || '/',
            tag: data.tag || '',
        },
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

function withClickParam(url, action) {
    try {
        const resolved = new URL(url, self.location.origin);
        resolved.searchParams.set('push_click', action || 'body');
        return resolved.toString();
    } catch (e) {
        return url;
    }
}

function notifyClientsOfClick(payload) {
    return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
        clientList.forEach(function (client) {
            try {
                client.postMessage(payload);
            } catch (e) {
                /* ignore closed clients */
            }
        });
        return clientList;
    });
}

/** Focus/navigate an existing same-origin tab, or open a new window with ?push_click= for tracking. */
function openOrFocusUrl(url, action) {
    return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
        let targetOrigin = '';
        try {
            targetOrigin = new URL(url, self.location.origin).origin;
        } catch (e) {
            targetOrigin = self.location.origin;
        }

        for (const client of clientList) {
            let sameOrigin = false;
            try {
                sameOrigin = new URL(client.url).origin === targetOrigin;
            } catch (e) {
                sameOrigin = false;
            }
            if (!sameOrigin) continue;

            if ('navigate' in client && typeof client.navigate === 'function') {
                return client.navigate(url).then(function (navigated) {
                    if (navigated && 'focus' in navigated) return navigated.focus();
                    if ('focus' in client) return client.focus();
                    return navigated;
                }).catch(function () {
                    if ('focus' in client) return client.focus();
                    return undefined;
                });
            }
            if ('focus' in client) {
                return client.focus();
            }
        }
        if (self.clients.openWindow) {
            // New tab: stamp push_click so the page can fire analytics on load.
            return self.clients.openWindow(withClickParam(url, action));
        }
        return undefined;
    });
}

self.addEventListener('notificationclick', function (event) {
    event.notification.close();

    const action = event.action || 'body';
    const data = (event.notification && event.notification.data) || {};
    const url = data.url || '/';
    const tag = data.tag || event.notification.tag || '';

    // "Close" / "Dismiss" only closes; body click or open/view/rate actions navigate.
    if (action === 'close') {
        event.waitUntil(
            notifyClientsOfClick({
                type: 'PUSH_NOTIFICATION_CLICK',
                action: 'close',
                url: url,
                tag: tag,
            })
        );
        return;
    }

    event.waitUntil(
        notifyClientsOfClick({
            type: 'PUSH_NOTIFICATION_CLICK',
            action: action,
            url: url,
            tag: tag,
        }).then(function () {
            // Existing tab already got postMessage analytics; open/focus without a second stamp.
            // If there was no same-origin client, openOrFocusUrl adds ?push_click= on openWindow.
            return openOrFocusUrl(url, action);
        })
    );
});
