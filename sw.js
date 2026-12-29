const F=["./", "index.html", "app.js", "ocr.js", "xlsx.js", "manifest.json", "icon-192.png", "icon-512.png", "ind.traineddata.gz", "tesseract.min.js", "tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "worker.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open('kas-v5').then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=='kas-v5').map(n=>caches.delete(n))))));
