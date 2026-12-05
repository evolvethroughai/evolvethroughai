import assert from 'node:assert/strict';
import {createServer, preview} from 'vite';
for (const mode of ['dev','preview']) {
 const server = mode === 'dev' ? await createServer({server:{port:0,host:'127.0.0.1'}}) : await preview({build:{outDir:'TEMP/evolve-step7d-dist'},preview:{port:0,host:'127.0.0.1'}});
 try {
  if(mode === 'dev') await server.listen();
  const http = mode === 'dev' ? server.httpServer : server.httpServer;
  const port = http.address().port;
  for (const route of ['/','/about','/fonts/inter-latin.woff2']) {
   const response = await fetch(`http://127.0.0.1:${port}${route}`);
   assert.equal(response.status,200);
   assert.equal(response.headers.get('x-frame-options'),'DENY');
   assert.equal(response.headers.get('x-content-type-options'),'nosniff');
   assert.equal(response.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
   assert.equal(response.headers.get('content-security-policy'),"frame-ancestors 'none'");
   const csp=response.headers.get('content-security-policy-report-only');
   for(const part of ['https://www.google.com','https://www.gstatic.com','https://*.firebaseapp.com',"media-src 'self' blob:","style-src 'self' 'unsafe-inline'",'https://fonts.gstatic.com']) assert.ok(csp.includes(part));
   assert.equal(response.headers.get('cross-origin-opener-policy'),null);
   assert.equal(response.headers.get('strict-transport-security'),null);
   console.log(`PASS ${mode} ${route}: headers, auth/media/font allowances and no COOP/HSTS`);
  }
 } finally { if(mode==='dev')await server.close();else await new Promise(r=>server.httpServer.close(r)); }
}
