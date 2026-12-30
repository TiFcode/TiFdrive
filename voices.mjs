// Regenerate offline with eSpeak NG (Romanian) and ffmpeg.
import {lines,passing} from './dialogue.mjs'
import {execFileSync as run} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const clips={}
for(const text of new Set([...lines.flat(),...passing])){
 const wav=run('espeak-ng',['-v','ro','-s','156','--stdout',text])
 const mp3=run('ffmpeg',['-loglevel','error','-i','pipe:0','-ar','22050','-b:a','40k','-f','mp3','pipe:1'],{input:wav})
 clips[text]=mp3.toString('base64')
}
writeFileSync('voices.json',JSON.stringify(clips))
console.log(Object.keys(clips).length)
