/* Pack eight complete walk drawings. Only trim/scale/align: never splice limbs. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {decode,encode}=require('./png');
const ROOT=path.resolve(__dirname,'..');
const source='chibi-walk-sheet-v3.png',src=decode(fs.readFileSync(path.join(ROOT,'assets',source)));
const restSource='chibi-walk-rest-v3.png',rest=decode(fs.readFileSync(path.join(ROOT,'assets',restSource)));
const COLS=4,ROWS=2,A=110,HEIGHT=210,FW=144,FH=218,BASE=214,PAD=2;
const width=PAD+9*(FW+PAD),height=FH+2*PAD,out=Buffer.alloc(width*height*4);
const manifest={version:1,character:'Thảo Nguyên',source,restSource,reference:'portrait.jpg',
  type:'whole-sprite-walk-cycle',width,height,frameWidth:FW,frameHeight:FH,footBaseline:BASE,
  frameOrder:Array.from({length:8},(_,i)=>'walk'+i),frames:{},alignment:[]};
for(let i=0;i<9;i++) {
  const image=i<8?src:rest,name=i<8?'walk'+i:'rest';
  const col=i%COLS,row=Math.floor(i/COLS),x0=i<8?Math.round(col*image.width/COLS):0,x1=i<8?Math.round((col+1)*image.width/COLS):image.width,y0=i<8?Math.round(row*image.height/ROWS):0,y1=i<8?Math.round((row+1)*image.height/ROWS):image.height;
  let left=x1,right=-1,top=y1,bottom=-1;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(image.data[(y*image.width+x)*4+3]>A){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
  if(right<left)throw new Error('Empty walk cell '+i);
  const box={x:left,y:top,w:right-left+1,h:bottom-top+1};
  // Stabilise by the head rather than the changing extents of swinging shoes.
  let total=0,sumX=0;
  for(let y=top;y<top+box.h*.28;y++)for(let x=left;x<=right;x++)if(image.data[(y*image.width+x)*4+3]>A){sumX+=x;total++;}
  const headX=sumX/total,scale=HEIGHT/box.h,bw=Math.round(box.w*scale);
  const dx=Math.round(FW/2-(headX-left)*scale),dy=BASE-HEIGHT;
  if(dx<2||dx+bw>FW-2)throw new Error('Walk pose exceeds its canvas; inspect cell '+i);
  const fx=PAD+i*(FW+PAD),fy=PAD;
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<bw;x++) {
    const sy=top+Math.min(box.h-1,Math.floor((y+.5)*box.h/HEIGHT)),sx=left+Math.min(box.w-1,Math.floor((x+.5)*box.w/bw)),s=(sy*image.width+sx)*4;
    if(image.data[s+3]<=A)continue;
    const d=((fy+dy+y)*width+fx+dx+x)*4;
    out[d]=image.data[s];out[d+1]=image.data[s+1];out[d+2]=image.data[s+2];out[d+3]=255;
  }
  manifest.frames[name]={x:fx,y:fy,w:FW,h:FH};
  manifest.alignment.push({cell:i,source:box,headX,packedHeadX:dx+(headX-left)*scale});
  console.log(name,JSON.stringify(box),'head',manifest.alignment.at(-1).packedHeadX.toFixed(2));
}
fs.writeFileSync(path.join(ROOT,'assets/chibi-walk-frames.png'),encode({width,height,data:out}));
fs.writeFileSync(path.join(ROOT,'assets/chibi-walk-frames.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Packed eight walking poses + matching settled pose:',width+'x'+height);
