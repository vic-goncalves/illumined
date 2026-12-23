// Opens the real page in a browser at each reference, and fails on any error or missing file.
//   node tools/page-load.js DIR MAT.9 LUK.1 ...
const path=require('path');let pw;for(const p of ['playwright','playwright-core','/opt/node22/lib/node_modules/playwright','/opt/node22/lib/node_modules/playwright-core'])try{pw=require(p);break}catch{}
(async()=>{const [dir,...refs]=process.argv.slice(2);const b=await pw.chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:720}});let bad=0;pg.on('pageerror',e=>{bad++;console.log('ERROR',e.message)});pg.on('requestfailed',r=>{if(r.url().startsWith('file')){bad++;console.log('MISSING',r.url())}});
for(const r of refs){await pg.goto('file://'+path.resolve(dir,'index.html')+'#'+r);await pg.reload();await pg.waitForTimeout(2500);const ink=await pg.evaluate(()=>[...document.querySelectorAll('canvas')].map(c=>c.width+'x'+c.height).join(' '));console.log(r,'canvases:',ink);await pg.screenshot({path:'/tmp/load-'+r+'.png'})}
await b.close();console.log(bad?bad+' problems':'no errors');process.exit(bad?1:0)})();
