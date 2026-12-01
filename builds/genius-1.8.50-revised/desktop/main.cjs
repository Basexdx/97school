const {app,BrowserWindow,shell,session}=require('electron')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {createApiProxy}=require('./api-proxy.cjs')

const MIME={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg',
  '.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'
}

let server

function staticRoot(){return path.join(__dirname,'..','out')}

function startStaticServer(){
  const root=staticRoot()
  const configFile=path.join(root,'native-api.json')
  const apiOrigin=fs.existsSync(configFile)?JSON.parse(fs.readFileSync(configFile,'utf8')).origin:''
  if(apiOrigin&&new URL(apiOrigin).protocol!=='https:')throw new Error('Native API origin must use HTTPS')
  const proxy=createApiProxy(apiOrigin)
  server=http.createServer((req,res)=>{
    try{
      const url=new URL(req.url,'http://127.0.0.1')
      if(url.pathname.startsWith('/api/')){proxy(req,res);return}
      let pathname=decodeURIComponent(url.pathname)
      if(pathname.endsWith('/'))pathname+='index.html'
      const relative=pathname.replace(/^\/+/, '')
      let file=path.resolve(root,relative)
      if(file!==path.resolve(root)&&!file.startsWith(path.resolve(root)+path.sep))throw new Error('unsafe_path')
      if(!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(root,'index.html')
      const ext=path.extname(file).toLowerCase()
      res.writeHead(200,{
        'content-type':MIME[ext]||'application/octet-stream',
        'cache-control':url.pathname.startsWith('/_next/static/')?'public, max-age=31536000, immutable':'no-store',
        'x-content-type-options':'nosniff',
      })
      fs.createReadStream(file).pipe(res)
    }catch{
      res.writeHead(404,{'content-type':'text/plain; charset=utf-8'})
      res.end('Not found')
    }
  })
  return new Promise((resolve,reject)=>{
    server.once('error',reject)
    server.listen(28697,'127.0.0.1',()=>resolve(server.address().port))
  })
}

async function createWindow(){
  const port=await startStaticServer()
  const localOrigin=`http://127.0.0.1:${port}`
  const win=new BrowserWindow({
    width:1440,height:920,minWidth:980,minHeight:680,
    backgroundColor:'#071525',show:false,autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'preload.cjs')}
  })
  win.removeMenu()
  win.once('ready-to-show',()=>{win.maximize();win.show()})
  win.webContents.setWindowOpenHandler(({url})=>{
    if(!url.startsWith(localOrigin))shell.openExternal(url)
    return {action:'deny'}
  })
  win.webContents.on('will-navigate',(event,url)=>{
    if(!url.startsWith(localOrigin)){event.preventDefault();shell.openExternal(url)}
  })
  await win.loadURL(localOrigin)
}

const gotLock=app.requestSingleInstanceLock()
if(!gotLock)app.quit()
else{
  app.setAppUserModelId('school.genius.physics')
  app.whenReady().then(async()=>{
    session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false))
    await Promise.all([
      session.defaultSession.clearCache(),
      session.defaultSession.clearStorageData({storages:['serviceworkers','cachestorage']})
    ])
    await createWindow()
    app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})
  })
  app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})
  app.on('before-quit',()=>{try{server?.close()}catch{}})
}
