const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
// node shot.js outdir w n query frames...  |  frames: a-b/step ou liste de secondes
(async()=>{const [out,w,n,q,...fr]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((r,s)=>{const f=path.join(__dirname,decodeURIComponent(r.url.split('?')[0]));fs.readFile(f,(e,d)=>{s.writeHead(e?404:200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});s.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?w=${w}&n=${n}&${q}`);await p.evaluate(()=>window.ready);
let L=[];for(const f of fr){const m=f.match(/^(\d+)-(\d+)\/(\d+)$/);if(m)for(let i=+m[1];i<+m[2];i+=+m[3])L.push(i);else L.push(Math.round(f*24))}
const t0=Date.now();for(const i of L){const o=`${out}/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(o)&&fs.statSync(o).size)continue;const d=await p.evaluate(t=>{frame(t);return document.querySelector('canvas').toDataURL('image/jpeg',.96)},i/24);fs.writeFileSync(o,Buffer.from(d.split(',')[1],'base64'))}
console.log(L.length,'images',((Date.now()-t0)/1000/L.length).toFixed(2),'s/img');await b.close();srv.close()})()
