'use strict';
if ('serviceWorker' in navigator) { const old = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => old && toast('وصل تحديث. أغلق التطبيق وافتحه.')); }
