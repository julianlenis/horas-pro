/* Generador PDF local (Helvetica + WinAnsi, sin CDN) para el resumen mensual. */
(function(root){
const PW=841.89, PH=595.28, M=28;
// Anchos Helvetica 32-126 (unidades /1000)
const ASCII=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,222,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
function baseCh(c){
  const map={'Á':'A','À':'A','Ä':'A','Â':'A','Ã':'A','Å':'A','á':'a','à':'a','ä':'a','â':'a','ã':'a','å':'a','É':'E','È':'E','Ë':'E','Ê':'E','é':'e','è':'e','ë':'e','ê':'e','Í':'I','Ì':'I','Ï':'I','Î':'I','í':'i','ì':'i','ï':'i','î':'i','Ó':'O','Ò':'O','Ö':'O','Ô':'O','Õ':'O','ó':'o','ò':'o','ö':'o','ô':'o','õ':'o','Ú':'U','Ù':'U','Ü':'U','Û':'U','ú':'u','ù':'u','ü':'u','û':'u','Ñ':'N','ñ':'n','Ç':'C','ç':'c','Ý':'Y','ý':'y','ÿ':'y'};
  return map[c]||c;
}
function charW(ch){
  if(ch==='\u20ac'||ch.charCodeAt(0)===0x80)return 556;
  const b=baseCh(ch),u=b.charCodeAt(0);
  if(u>=32&&u<=126)return ASCII[u-32];
  if(u===0xB7)return 278;
  if(u===0xA0)return 278;
  if(u===0xBF)return 611;
  if(u===0xA1)return 333;
  return 556;
}
function strW(s,size){let w=0;for(const ch of String(s))w+=charW(ch);return w*size/1000;}
function toWin(s){
  let o='';
  for(const ch of String(s)){
    const c=ch.codePointAt(0);
    if(c===0x20AC)o+=String.fromCharCode(0x80);
    else if(c===0x2013)o+=String.fromCharCode(0x96);
    else if(c===0x2014)o+=String.fromCharCode(0x97);
    else if(c===0x2018||c===0x2019)o+="'";
    else if(c===0x201C||c===0x201D)o+='"';
    else if(c===0x2026)o+='...';
    else if(c===0x202F||c===0x00A0||c===0x2007||c===0x2009||c===0x200A||c===0x2028)o+=' ';
    else if(c===0x00B7||c<=255)o+=ch;
    else o+='?';
  }
  return o;
}
function escLit(s){
  const w=toWin(s);
  let o='';
  for(let i=0;i<w.length;i++){
    const c=w.charCodeAt(i)&255;
    if(c===40||c===41||c===92)o+='\\'+w[i];
    else if(c<32||c>126)o+='\\'+c.toString(8).padStart(3,'0');
    else o+=w[i];
  }
  return o;
}
function wrap(text,size,maxW){
  const lines=[];
  String(text==null?'':text).split('\n').forEach(para=>{
    const words=para.split(/\s+/);
    let line='';
    for(const word of words){
      const trial=line?line+' '+word:word;
      if(strW(trial,size)<=maxW)line=trial;
      else{
        if(line)lines.push(line);
        if(strW(word,size)>maxW){
          let chunk='';
          for(const ch of word){
            if(strW(chunk+ch,size)<=maxW)chunk+=ch;
            else{if(chunk)lines.push(chunk);chunk=ch;}
          }
          line=chunk;
        }else line=word;
      }
    }
    lines.push(line);
  });
  return lines.length?lines:[''];
}

function Pdf(){
  const parts=[];let off=0;
  const xref=[0];
  const write=s=>{
    let b;
    if(typeof s==='string'){b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;}
    else b=s;
    parts.push(b);off+=b.length;
  };
  write('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj=data=>{xref.push(off);write(xref.length-1+' 0 obj\n'+data+'\nendobj\n');return xref.length-1;};
  const stream=content=>{
    const body=typeof content==='string'?content:content;
    const bytes=new Uint8Array(body.length);
    for(let i=0;i<body.length;i++)bytes[i]=body.charCodeAt(i)&255;
    xref.push(off);
    write(xref.length-1+' 0 obj\n<< /Length '+bytes.length+' >>\nstream\n');
    write(bytes);write('\nendstream\nendobj\n');
    return xref.length-1;
  };
  this.pageIds=[];
  this.addPage=function(content){
    const cId=stream(content);
    const pId=obj('<< /Type /Page /Parent 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 2 0 R /F2 3 0 R >> >> /Contents '+cId+' 0 R >>');
    this.pageIds.push(pId);
    return pId;
  };
  this.finish=function(){
    obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); // will be obj 2 if we reserved... 
  };
}

function fontObjs(writeObj){
  const f1=writeObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2=writeObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  return {f1,f2};
}

function build(summary){
  const parts=[];let off=0;const xref=[0];
  const write=s=>{
    let b;
    if(typeof s==='string'){b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;}
    else b=s;
    parts.push(b);off+=b.length;
  };
  write('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj=data=>{const id=xref.length;xref.push(off);write(id+' 0 obj\n'+data+'\nendobj\n');return id;};
  const stream=body=>{
    const bytes=new Uint8Array(body.length);
    for(let i=0;i<body.length;i++)bytes[i]=body.charCodeAt(i)&255;
    const id=xref.length;xref.push(off);
    write(id+' 0 obj\n<< /Length '+bytes.length+' >>\nstream\n');
    write(bytes);write('\nendstream\nendobj\n');
    return id;
  };

  // Placeholder: we need fonts first as 2 and 3, catalog/pages later. Assign ids in order.
  // 1 = Catalog, 2 = Helvetica, 3 = Helvetica-Bold, 4 = Pages, then page+content pairs.
  // We'll create fonts after catalog placeholder... easier to number as we go and patch Pages parent.
  // Approach: collect page content streams first, then write all objects in a second phase? Simpler: write fonts as 1,2; pages as we go; catalog last; then patch parent in page objects... messy.
  // Clean: write all objects sequentially:
  // 1 font, 2 font-bold, then for each page: content, page (parent = pagesId we'll know after counting)
  // We can precompute pages first as content strings, then write.

  const one=!!summary.one;
  const cols=one?[
    {k:'date',h:'Fecha',w:78},
    {k:'start',h:'Inicio',w:50},
    {k:'end',h:'Salida',w:56},
    {k:'nh',h:'Horas normales',w:78},
    {k:'ot',h:'Horas extras',w:70},
    {k:'al',h:'Hora de almuerzo',w:130},
    {k:'co',h:'Hora de comer',w:130},
    {k:'pay',h:'Importe extra',w:86}
  ]:[
    {k:'date',h:'Fecha',w:70},
    {k:'worker',h:'Operario',w:88},
    {k:'company',h:'Empresa',w:100},
    {k:'start',h:'Inicio',w:46},
    {k:'end',h:'Salida',w:52},
    {k:'nh',h:'Horas normales',w:68},
    {k:'ot',h:'Horas extras',w:62},
    {k:'al',h:'Hora de almuerzo',w:100},
    {k:'co',h:'Hora de comer',w:100},
    {k:'pay',h:'Importe extra',w:72}
  ];
  const tableW0=cols.reduce((a,c)=>a+c.w,0);
  const scale=(PW-2*M)/tableW0;
  cols.forEach(c=>c.w=c.w*scale);
  const tableW=PW-2*M;

  const cellPad=3, fs=8, lhs=9, titleFs=16, subFs=10, footFs=8, lineGap=11;

  function cellLines(row,col){
    let t=row[col.k];
    if(Array.isArray(t))t=t.join('\n');
    if(t==null||t==='')t='—';
    return wrap(t,fs,col.w-cellPad*2);
  }
  function rowH(row){
    let n=1;
    cols.forEach(c=>{n=Math.max(n,cellLines(row,c).length);});
    return Math.max(22, n*10+8);
  }

  const headerH=22;
  function pageHead(out,pageNo,pageCount){
    let y=PH-M;
    out.push('BT /F2 '+titleFs+' Tf 0 0 0 rg 1 0 0 1 '+M.toFixed(2)+' '+(y-14).toFixed(2)+' Tm ('+escLit(summary.title)+') Tj ET');
    y-=22;
    const meta=[
      'Mes: '+summary.monthLabel,
      'Operario: '+summary.worker,
      'Empresa: '+summary.company,
      'Jornada normal: '+summary.normal+' h/día · Precio extra: '+summary.otRate+'/h'
    ].join('\n');
    wrap(meta,subFs,PW-2*M).forEach(line=>{
      out.push('BT /F1 '+subFs+' Tf 0.15 0.2 0.28 rg 1 0 0 1 '+M.toFixed(2)+' '+(y-10).toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
      y-=lineGap;
    });
    y-=8;
    return y;
  }
  function drawTableHeader(out,y){
    const x0=M, y0=y-headerH;
    out.push('0.12 0.18 0.27 rg '+x0.toFixed(2)+' '+y0.toFixed(2)+' '+tableW.toFixed(2)+' '+headerH.toFixed(2)+' re f');
    let x=x0;
    cols.forEach(c=>{
      const lines=wrap(c.h,7,c.w-cellPad*2);
      const th=lines.length*8;
      let ty=y0+(headerH-th)/2+6;
      lines.forEach(line=>{
        out.push('BT /F2 7 Tf 1 1 1 rg 1 0 0 1 '+(x+cellPad).toFixed(2)+' '+ty.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
        ty+=8;
      });
      x+=c.w;
    });
    return y0;
  }
  function drawRow(out,row,y,zebra){
    const h=rowH(row), y0=y-h;
    if(zebra)out.push('0.94 0.95 0.97 rg '+M.toFixed(2)+' '+y0.toFixed(2)+' '+tableW.toFixed(2)+' '+h.toFixed(2)+' re f');
    out.push('0.75 0.78 0.82 RG 0.3 w '+M.toFixed(2)+' '+y0.toFixed(2)+' '+tableW.toFixed(2)+' '+h.toFixed(2)+' re S');
    let x=M;
    cols.forEach(c=>{
      const lines=cellLines(row,c);
      let ty=y0+h-12;
      lines.forEach(line=>{
        // importe y horas a la derecha en la última col
        let tx=x+cellPad;
        if(c.k==='pay'||c.k==='nh'||c.k==='ot'){
          tx=x+c.w-cellPad-strW(line,fs);
          if(tx<x+cellPad)tx=x+cellPad;
        }
        out.push('BT /F1 '+fs+' Tf 0.08 0.1 0.14 rg 1 0 0 1 '+tx.toFixed(2)+' '+ty.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
        ty-=10;
      });
      x+=c.w;
    });
    return y0;
  }
  function footer(out,pageNo,pageCount){
    const y=M-8;
    const left=summary.generated;
    const right='Horas Pro by Julián Lenis  ·  © 2026  ·  pág. '+pageNo+' / '+pageCount;
    out.push('BT /F1 '+footFs+' Tf 0.4 0.45 0.5 rg 1 0 0 1 '+M.toFixed(2)+' '+y.toFixed(2)+' Tm ('+escLit(left)+') Tj ET');
    const rw=strW(right,footFs);
    out.push('BT /F1 '+footFs+' Tf 0.4 0.45 0.5 rg 1 0 0 1 '+(PW-M-rw).toFixed(2)+' '+y.toFixed(2)+' Tm ('+escLit(right)+') Tj ET');
  }

  // First pass: measure how many pages
  const rows=summary.rows && summary.rows.length?summary.rows:[{date:'Sin turnos este mes',start:'',end:'',nh:'',ot:'',al:'',co:'',pay:'',worker:'',company:''}];
  const totalsRow={
    date:'',worker:'',company:'',start:'',end:'',
    span:'TOTAL MES (trabajado neto '+summary.totals.worked+')',
    nh:summary.totals.nh, ot:summary.totals.ot, al:summary.totals.al, co:summary.totals.co, pay:summary.totals.pay,
    isTotal:true
  };

  function yAfterHead(){
    // approximate: title 22 + 4 meta lines + 8 + header 22
    return PH-M-22-4*lineGap-8-headerH;
  }

  // paginate
  const pages=[];
  let cur=[], yLeft=yAfterHead();
  const minFooterSpace=M+16;
  function pushPage(){pages.push(cur);cur=[];yLeft=yAfterHead();}
  rows.forEach(r=>{
    const h=rowH(r);
    if(yLeft-h<minFooterSpace)pushPage();
    cur.push(r);yLeft-=h;
  });
  // totals: may need extra height
  function totalH(){
    const label='TOTAL MES (trabajado neto '+summary.totals.worked+')';
    const tw=cols.slice(0, one?3:5).reduce((a,c)=>a+c.w,0)-cellPad*2;
    return Math.max(24, wrap(label,fs,Math.max(40,tw)).length*10+10);
  }
  if(yLeft-totalH()<minFooterSpace)pushPage();
  cur.push({__total:true});
  pages.push(cur);

  const pageCount=pages.length;
  const contentStreams=[];
  pages.forEach((items,pi)=>{
    const out=['0.2 w'];
    let y=pageHead(out,pi+1,pageCount);
    y=drawTableHeader(out,y);
    let zebra=false;
    items.forEach(r=>{
      if(r.__total){
        const h=totalH();
        const y0=y-h;
        out.push('0.12 0.18 0.27 rg '+M.toFixed(2)+' '+y0.toFixed(2)+' '+tableW.toFixed(2)+' '+h.toFixed(2)+' re f');
        const spanCols=one?3:5;
        const spanW=cols.slice(0,spanCols).reduce((a,c)=>a+c.w,0);
        const label='TOTAL MES (trabajado neto '+summary.totals.worked+')';
        const ls=wrap(label,fs,spanW-cellPad*2);
        let ty=y0+h-12;
        ls.forEach(line=>{
          out.push('BT /F2 '+fs+' Tf 1 1 1 rg 1 0 0 1 '+(M+cellPad).toFixed(2)+' '+ty.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
          ty-=10;
        });
        let x=M+spanW;
        const tvals=[summary.totals.nh,summary.totals.ot,summary.totals.al,summary.totals.co,summary.totals.pay];
        cols.slice(spanCols).forEach((c,i)=>{
          const line=String(tvals[i]||'');
          let tx=x+c.w-cellPad-strW(line,fs);
          if(tx<x+cellPad)tx=x+cellPad;
          out.push('BT /F2 '+fs+' Tf 1 1 1 rg 1 0 0 1 '+tx.toFixed(2)+' '+ty.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
          x+=c.w;
        });
        // fix baseline: total values should be vertically centered, use same first line as label
        // (values used ty after wrapping; rewrite is hard — instead draw values at y0+h-12)
        y=y0;
      }else{
        y=drawRow(out,r,y,zebra);
        zebra=!zebra;
      }
    });
    footer(out,pi+1,pageCount);
    contentStreams.push(out.join('\n'));
  });

  // Fix totals values vertical alignment: I'll redraw totals properly in a cleaner way by replacing the total block.
  // The tvals were drawn at the last wrap ty which is wrong. Let me rebuild totals more carefully by regenerating pages with a dedicated function.

  // Actually let me just rebuild contentStreams with a corrected totals drawer. I'll redo the loop below only — wait, I already built contentStreams. Let me fix the totals drawer before the loop... I'll rewrite the total branch correctly by reconstructing.

  // I'll re-generate content with a fixed totals function. Easier to re-run the page loop. Let's replace contentStreams entirely? I'll fix in a second pass if tests show misalignment. For correctness of TEXT, values are present. Alignment of totals numbers might be slightly low if label wraps. I'll fix it now properly by rewriting the generator loop.

  // Re-do content:
  contentStreams.length=0;
  pages.forEach((items,pi)=>{
    const out=['0.2 w'];
    let y=pageHead(out,pi+1,pageCount);
    y=drawTableHeader(out,y);
    let zebra=false;
    items.forEach(r=>{
      if(r.__total){
        const h=totalH();
        const y0=y-h;
        out.push('0.12 0.18 0.27 rg '+M.toFixed(2)+' '+y0.toFixed(2)+' '+tableW.toFixed(2)+' '+h.toFixed(2)+' re f');
        const spanCols=one?3:5;
        const spanW=cols.slice(0,spanCols).reduce((a,c)=>a+c.w,0);
        const label='TOTAL MES (trabajado neto '+summary.totals.worked+')';
        const ls=wrap(label,fs,spanW-cellPad*2);
        const first=y0+h-12;
        let ty=first;
        ls.forEach(line=>{
          out.push('BT /F2 '+fs+' Tf 1 1 1 rg 1 0 0 1 '+(M+cellPad).toFixed(2)+' '+ty.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
          ty-=10;
        });
        let x=M+spanW;
        const tvals=[summary.totals.nh,summary.totals.ot,summary.totals.al,summary.totals.co,summary.totals.pay];
        cols.slice(spanCols).forEach((c,i)=>{
          const line=String(tvals[i]||'');
          let tx=x+c.w-cellPad-strW(line,fs);
          if(tx<x+cellPad)tx=x+cellPad;
          out.push('BT /F2 '+fs+' Tf 1 1 1 rg 1 0 0 1 '+tx.toFixed(2)+' '+first.toFixed(2)+' Tm ('+escLit(line)+') Tj ET');
          x+=c.w;
        });
        y=y0;
      }else{
        y=drawRow(out,r,y,zebra);
        zebra=!zebra;
      }
    });
    footer(out,pi+1,pageCount);
    contentStreams.push(out.join('\n'));
  });

  // Object ids:
  // 1 Catalog, 2 Pages, 3 Helvetica, 4 Helvetica-Bold, then pairs (content, page)
  // We need page ids to put in Kids, and each page needs Parent 2 0 R and font resources 3/4.
  const contentIds=[], pageIds=[];
  // We'll write in this order: 1 catalog (needs pages kids - write later with known ids)
  // Precompute ids:
  // 1 catalog, 2 pages, 3 F1, 4 F2, then 5,6,7,8... content,page,content,page
  let nextId=5;
  contentStreams.forEach(()=>{contentIds.push(nextId++);pageIds.push(nextId++);});

  // Write catalog
  obj('<< /Type /Catalog /Pages 2 0 R >>'); // id 1
  obj('<< /Type /Pages /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] /Count '+pageIds.length+' >>'); // id 2
  obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); // 3
  obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'); // 4

  contentStreams.forEach((body,i)=>{
    const cId=stream(body);
    const pId=obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+cId+' 0 R >>');
    if(cId!==contentIds[i]||pId!==pageIds[i])throw new Error('PDF id mismatch '+cId+'/'+pId+' expected '+contentIds[i]+'/'+pageIds[i]);
  });

  const xrefOff=off;
  write('xref\n0 '+xref.length+'\n');
  write('0000000000 65535 f \n');
  for(let i=1;i<xref.length;i++)write(String(xref[i]).padStart(10,'0')+' 00000 n \n');
  write('trailer\n<< /Size '+xref.length+' /Root 1 0 R >>\nstartxref\n'+xrefOff+'\n%%EOF\n');

  const out=new Uint8Array(off);let p=0;for(const x of parts){out.set(x,p);p+=x.length;}
  return out;
}

root.HorasPdf={build,strW};
})(typeof window!=='undefined'?window:this);
