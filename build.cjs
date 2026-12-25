const f=require('fs'),e=require('esbuild')
const js=e.buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,loader:{'.glb':'binary'}}).outputFiles[0].text
f.writeFileSync('index.html',f.readFileSync('shell.html','utf8').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script')))
