const F=["./", "index.html", "app.js", "ocr.js", "xlsx.js", "manifest.json", "icon-192.png", "icon-512.png", "ocr/ind.traineddata.gz", "ocr/tesseract.min.js", "ocr/tesseract-core-lstm.wasm.js", "ocr/tesseract-core-simd-lstm.wasm.js", "ocr/worker.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open('kas-v2').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=='kas-v2').map(n=>caches.delete(n))))));
