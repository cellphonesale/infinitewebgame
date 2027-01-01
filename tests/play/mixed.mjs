import { browser, serve, w } from './lib.mjs';
// Yesterday's page with today's scripts, as in the minute when a new version goes out. The town must still start.
// node mixed.mjs <folder for the browser> <folder that holds public/> <port>   (also uses port + 500)
const [,,S,D,P]=process.argv, srv=await serve(+P+500,()=>D), b=await browser(S,+P); setTimeout(()=>process.exit(1),40000).unref();
await b.go(`http://127.0.0.1:${+P+500}/`); await w(2500); const r=await b.ev(`const tabs=document.querySelectorAll('#tabbar button').length; document.querySelector('#tabbar [data-tab="map"]')?.click(); await new Promise(r=>setTimeout(r,500)); return {tabs, map:!document.getElementById('tab-map').hidden, pins:!!document.querySelector('#wire-more button'), machine:!!document.getElementById('square-room')}`);
console.log(JSON.stringify({...r,broke:b.broke()})); await b.close(); srv.close(); process.exit(0);
