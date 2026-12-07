import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'

// Local, UI-driven export of the same deterministic models shown on the homepage.
function configureServer(server) {
server.middlewares.use('/__city-posters',async(req,res)=>{
  try {
    if(req.method!=='POST') {res.writeHead(405).end();return}
    let body=''
    for await(const chunk of req) {
      body+=chunk
      if(body.length>3_000_000) throw new Error('Export too large')
    }
    const {index,data}=JSON.parse(body)
    if(!Number.isInteger(index)||index<1||index>24||!/^data:image\/webp;base64,/.test(data)) throw new Error('Invalid city poster')
    const directory=new URL('../public/brand/city/',import.meta.url)
    await mkdir(directory,{recursive:true})
    const filename=`house-${String(index).padStart(2,'0')}.webp`
    await writeFile(new URL(filename,directory),Buffer.from(data.split(',')[1],'base64'))
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({filename}))
  } catch(error) {res.writeHead(400).end(error.message)}
})
server.middlewares.use('/render-city',(_req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>Панорама построек</title>
    <style>body{margin:0;font:16px system-ui;background:#ffed00}header{position:sticky;top:0;z-index:2;background:#fff;padding:16px;display:flex;gap:12px;align-items:center}button{min-height:44px;font:inherit}#scene{width:1536px;height:1152px}canvas{display:block}</style>
    <header><button id="render-city">Перерендерить 24 постройки</button><span id="status" role="status">Готово к рендеру</span></header>
    <div id="scene"></div><script type="module" src="/scripts/render-city-client.js"></script></html>`)
})
server.middlewares.use('/__home-posters',async(req,res)=>{
  try {
    if(req.method!=='POST') {res.writeHead(405).end();return}
    let body=''
    for await(const chunk of req) {
      body+=chunk
      if(body.length>12_000_000) throw new Error('Export too large')
    }
    const {name,width,data}=JSON.parse(body)
    if(!['bakery','cafe','house'].includes(name)||![1280,2560].includes(width)||!/^data:image\/webp;base64,/.test(data)) throw new Error('Invalid poster')
    const filename=`home-${name}${width===2560?'-large':''}.webp`
    await writeFile(new URL('../public/brand/'+filename,import.meta.url),Buffer.from(data.split(',')[1],'base64'))
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({filename,width}))
  } catch(error) {res.writeHead(400).end(error.message)}
})
server.middlewares.use('/render-home',(_req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>Рендеры главной</title>
    <style>body{margin:0;font:16px system-ui;background:#657071;color:#fff}header{position:sticky;top:0;z-index:2;background:#23241d;padding:16px;display:flex;gap:12px;align-items:center}button,select{min-height:44px;font:inherit}#scene{width:2560px;height:1920px}canvas{display:block}#status{max-width:450px}</style>
    <header><label>Модель <select id="model"><option value="0">Пекарня</option><option value="1">Кафе</option><option value="2">Жилой дом</option></select></label><button id="render">Перерисовать</button><button id="save" disabled>Сохранить оба размера</button><span id="status" role="status">Загрузка</span></header>
    <div id="scene"></div><script type="module" src="/scripts/render-home-client.js"></script></html>`)
})
}
const server=await createServer({server:{host:'127.0.0.1',port:5174,strictPort:true},
  plugins:[{name:'homepage-poster-export',configureServer}]})
await server.listen()
console.log('Poster export: http://127.0.0.1:5174/render-home')
