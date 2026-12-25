const fs=require('fs'),{Resvg}=require('@resvg/resvg-js'),regions=require('./regions.cjs')
const cells=regions.map(([code],i)=>{
 const svg=fs.readFileSync('node_modules/flag-icons/flags/4x3/'+code+'.svg')
 const png=new Resvg(svg,{fitTo:{mode:'width',value:192}}).render().asPng()
 return '<image x="'+i%8*192+'" y="'+Math.floor(i/8)*144+'" width="192" height="144" href="data:image/png;base64,'+png.toString('base64')+'"/>'
})
fs.writeFileSync('atlas.png',new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1152">'+cells.join('')+'</svg>').render().asPng())
