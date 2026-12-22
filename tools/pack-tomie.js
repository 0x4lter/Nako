'use strict';
const fs=require('fs'),path=require('path'),{decode,encode}=require('./png');
const root=path.resolve(__dirname,'..'),src=decode(fs.readFileSync(path.join(root,'assets/tomie-src.png'))),A=110;
let left=src.width,right=0,top=src.height,bottom=0;
for(let y=0;y<src.height;y++)for(let x=0;x<src.width;x++)if(src.data[(y*src.width+x)*4+3]>A){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
const scale=124/(bottom-top+1),w=Math.round((right-left+1)*scale),dx=Math.floor((128-w)/2),dy=3;
const data=Buffer.alloc(128*128*4);let sx=0,sy=0,count=0;
for(let y=0;y<124;y++)for(let x=0;x<w;x++){
 const p=((top+Math.floor(y/scale))*src.width+left+Math.floor(x/scale))*4;
 if(src.data[p+3]<=A)continue;
 const q=((y+dy)*128+x+dx)*4;src.data.copy(data,q,p,p+3);data[q+3]=255;
 if(x<w*.4&&y<65&&data[q]>data[q+1]*1.35&&data[q]>data[q+2]*1.25&&data[q]>60){sx+=x+dx;sy+=y+dy;count++;}
}
if(!count)throw new Error('Crimson rose focus not found');
const meta={character:'Tomie Kawakami',source:'tomie-src.png',size:128,focus:{x:sx/count/128,y:sy/count/128},sourceBounds:{left,right,top,bottom}};
fs.writeFileSync(path.join(root,'assets/tomie-128.png'),encode({width:128,height:128,data}));
fs.writeFileSync(path.join(root,'assets/tomie.json'),JSON.stringify(meta,null,2)+'\n');
console.log('Tomie full figure packed without stretching',meta.focus);
