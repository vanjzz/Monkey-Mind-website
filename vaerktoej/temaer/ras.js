const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--force-color-profile=srgb']});
const p=await b.newPage({viewport:{width:1600,height:900},deviceScaleFactor:1.375});
for(const n of (process.argv[2]||'lava,jungle,neonby,dybhav,sort,dag').split(','))for(const l of[1,2]){const s=fs.readFileSync(`svg/${n}-${l}.svg`,'utf8');
await p.setContent(`<style>body{margin:0}svg{display:block}</style>${s}`);await p.screenshot({path:`png/${n}-${l}.png`,omitBackground:true})}
await b.close()})()
