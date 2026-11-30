const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startServer } = require('../src/server');
test('Starting Soon publishes separately, validates images and survives restart', async t => {
 const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'floyd-starting-'));
 let service=await startServer({port:0,dataDir});
 t.after(async()=>{await new Promise(r=>service.server.close(r));fs.rmSync(dataDir,{recursive:true,force:true})});
 const get=async route=>(await fetch(service.url+route)).json();
 const send=async body=>fetch(service.url+'/api/starting-soon',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const before=await get('/api/state');
 const match={school:'Example School',primary:'#123abc',secondary:'#f01822',logo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/ZwkAAAAASUVORK5CYII='};
 assert.equal((await send(match)).status,200);
 assert.deepEqual(await get('/api/starting-soon'),match);
 assert.deepEqual(await get('/api/state'),before);
 assert.equal((await send({...match,logo:'data:image/svg+xml;base64,PHN2Zz4='})).status,400);
 assert.equal((await send({...match,primary:'red'})).status,400);
 assert.equal((await fetch(service.url+'/overlay/starting-soon')).status,200);
 const foreign=await fetch(service.url+'/api/starting-soon',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://example.com'},body:JSON.stringify(match)});
 assert.equal(foreign.status,403);
 await new Promise(r=>service.server.close(r));service=await startServer({port:0,dataDir});
 assert.deepEqual(await get('/api/starting-soon'),match);
});

