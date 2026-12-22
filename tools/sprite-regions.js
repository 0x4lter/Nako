/* Detect transparent gutters instead of assuming generated grid centres. */
'use strict';
function bands(counts, minSize) {
  const out=[]; let start=-1,last=-1;
  for(let i=0;i<=counts.length+7;i++) {
    if(counts[i]>2){if(start<0)start=i;last=i;}
    if(start>=0&&i-last>6){if(last-start+1>=minSize)out.push({start,end:last+1});start=-1;}
  }
  return out;
}
function regions(image, columns, rows=2, alpha=110) {
  const ys=new Uint32Array(image.height);
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++)if(image.data[(y*image.width+x)*4+3]>alpha)ys[y]++;
  const rowBands=bands(ys,50);
  if(rowBands.length!==rows)throw new Error('Expected '+rows+' separated sprite rows; got '+rowBands.length);
  return rowBands.flatMap(row=>{
    const xs=new Uint32Array(image.width);
    for(let y=row.start;y<row.end;y++)for(let x=0;x<image.width;x++)if(image.data[(y*image.width+x)*4+3]>alpha)xs[x]++;
    const cols=bands(xs,20);
    if(cols.length!==columns)throw new Error('Expected '+columns+' separated sprites in row; got '+cols.length);
    return cols.map(c=>({x:Math.max(0,c.start-3),y:row.start,w:Math.min(image.width,c.end+3)-Math.max(0,c.start-3),h:row.end-row.start}));
  });
}
module.exports={regions};
