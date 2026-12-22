/* Pack the generated full sleigh, preserving aspect and the complete silhouette. */
'use strict';
const fs=require('fs'),path=require('path'),{decode,encode}=require('./png');
const root=path.resolve(__dirname,'..'),src=decode(fs.readFileSync(path.join(root,'assets/santa-sleigh-source.png')));
let left=src.width,right=0,top=src.height,bottom=0;
for(let y=0;y<src.height;y++)for(let x=0;x<src.width;x++)if(src.data[(y*src.width+x)*4+3]>110){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
if(left<2||top<2||right>=src.width-2||bottom>=src.height-2)throw new Error('Santa artwork touches the source edge');
const width=1024,height=Math.round((bottom-top+1)/(right-left+1)*width),data=Buffer.alloc(width*height*4);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
 const sx=left+Math.floor(x*(right-left+1)/width),sy=top+Math.floor(y*(bottom-top+1)/height),p=(sy*src.width+sx)*4,q=(y*width+x)*4;
 if(src.data[p+3]<=110)continue;src.data.copy(data,q,p,p+3);data[q+3]=255;
}
fs.writeFileSync(path.join(root,'assets/santa-sleigh.png'),encode({width,height,data}));
console.log('Packed complete Santa sleigh:',width,height);
