/**
 * 极简工具箱 - 完整应用
 */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

let state = { currentPage: 'home' };

const TOOLS = [
  { id:'compress', name:'图片压缩', icon:'🗜️', desc:'减小体积实时对比', page:'pageCompress', cat:'image' },
  { id:'crop', name:'图片裁剪', icon:'✂️', desc:'自由裁剪比例锁定', page:'pageCrop', cat:'image' },
  { id:'resize', name:'尺寸调整', icon:'📐', desc:'修改尺寸锁定比例', page:'pageResize', cat:'image' },
  { id:'convert', name:'格式转换', icon:'🔄', desc:'PNG↔JPG↔WebP', page:'pageConvert', cat:'image' },
  { id:'rotate', name:'旋转翻转', icon:'🔄', desc:'旋转角度水平翻转', page:'pageRotate', cat:'image' },
  { id:'filter', name:'图片滤镜', icon:'🎨', desc:'灰度复古模糊调色', page:'pageFilter', cat:'image' },
  { id:'watermark', name:'添加水印', icon:'💧', desc:'文字水印保护作品', page:'pageWatermark', cat:'image' },
  { id:'qrcode', name:'二维码设计', icon:'📱', desc:'颜色圆角渐变SVG', page:'pageQRCode', cat:'qrcode' },
  { id:'base64', name:'Base64 编解码', icon:'🔐', desc:'文本图片Base64互转', page:'pageBase64', cat:'dev' },
  { id:'json', name:'JSON 格式化', icon:'📝', desc:'格式化压缩验证', page:'pageJSON', cat:'dev' },
  { id:'hash', name:'哈希计算', icon:'#️⃣', desc:'SHA-256/512 哈希', page:'pageHash', cat:'dev' },
  { id:'uuid', name:'UUID 生成器', icon:'🔢', desc:'批量生成UUID', page:'pageUUID', cat:'dev' },
  { id:'markdown', name:'Markdown 预览', icon:'📋', desc:'MD实时渲染预览', page:'pageMarkdown', cat:'dev' },
];

// ============ 初始化 ============
function init() {
  console.log('✅ init started');
  try {
    renderToolCards();
    console.log('✅ cards rendered');
    bindGlobal();
    console.log('✅ global bound');
    bindImageTools();
    console.log('✅ image tools bound');
    bindQRCode();
    console.log('✅ qr bound');
    bindDevTools();
    console.log('✅ dev tools bound');
  } catch(e) {
    console.error('❌ Init error:', e);
    document.body.innerHTML += '<div style="position:fixed;top:0;left:0;right:0;background:red;color:#fff;padding:10px;z-index:9999;text-align:center">JS Error: '+e.message+'</div>';
  }
}

// ============ 路由 ============
function navigateTo(pageId){
  // 移除所有 active
  $$('.tool-page').forEach(p=>p.classList.remove('active'));
  const home=$('#pageHome');if(home)home.classList.remove('active');
  if(pageId==='home'){
    if(home)home.classList.add('active');
    state.currentPage='home';
  }else{
    const p=$('#'+pageId);
    if(p){p.classList.add('active');state.currentPage=pageId;}
  }
  window.scrollTo({top:0});
}

// ============ 全局事件 ============
function bindGlobal(){
  $('#btnHome').addEventListener('click',()=>navigateTo('home'));
  document.addEventListener('click',e=>{
    const card=e.target.closest('.tool-card');
    if(card){const t=TOOLS.find(x=>x.id===card.dataset.tool);if(t)navigateTo(t.page);}
  });
}

function renderToolCards(){
  const card=t=>`<div class="tool-card" data-tool="${t.id}"><span class="tool-icon">${t.icon}</span><div class="tool-name">${t.name}</div><div class="tool-desc">${t.desc}</div></div>`;
  $('#imageToolGrid').innerHTML=TOOLS.filter(t=>t.cat==='image').map(card).join('');
  $('#qrcodeToolGrid').innerHTML=TOOLS.filter(t=>t.cat==='qrcode').map(card).join('');
  $('#devToolGrid').innerHTML=TOOLS.filter(t=>t.cat==='dev').map(card).join('');
}

// ============ 工具函数 ============
function toast(m,t='info'){const c=$('#toastContainer'),d=document.createElement('div');d.className=`toast ${t}`;d.textContent=m;c.appendChild(d);setTimeout(()=>{d.style.opacity='0';d.style.transition='opacity .3s';setTimeout(()=>d.remove(),300);},2800);}
function debounce(fn,d){let t;return function(...a){clearTimeout(t);t=setTimeout(()=>fn.apply(this,a),d);};}
function formatSize(b){return b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';}
function downloadBlob(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(u);}
function hexToRgb(h){return{r:parseInt(h.slice(1,3),16),g:parseInt(h.slice(3,5),16),b:parseInt(h.slice(5,7),16)};}
function loadImage(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=e=>{const i=new Image();i.onload=()=>resolve({img:i,dataUrl:e.target.result});i.onerror=reject;i.src=e.target.result;};r.onerror=reject;r.readAsDataURL(file);});}

function setupUpload(dzId,fiId,sbId,onFile){
  const dz=$('#'+dzId),fi=$('#'+fiId),sb=$('#'+sbId);
  sb.addEventListener('click',e=>{e.stopPropagation();fi.click();});
  dz.addEventListener('click',()=>fi.click());
  dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag-over');});
  dz.addEventListener('dragleave',()=>dz.classList.remove('drag-over'));
  dz.addEventListener('drop',e=>{e.preventDefault();dz.classList.remove('drag-over');const f=e.dataTransfer.files[0];if(f&&f.type.startsWith('image/'))onFile(f);else toast('请上传图片','error');});
  fi.addEventListener('change',()=>{const f=fi.files[0];if(f)onFile(f);});
}

// ============ 图片压缩 ============
function bindImageTools(){
  let compressImg=null;
  setupUpload('compressDropZone','compressFileInput','compressSelectBtn',async f=>{
    const{img}=await loadImage(f);compressImg=img;
    $('#compressDropZone').style.display='none';$('#compressPreview').style.display='block';
    $('#compressOrig').src=URL.createObjectURL(f);$('#compressOrigInfo').textContent=`${img.width}×${img.height} | ${formatSize(f.size)}`;
    doCompress();
  });
  function doCompress(){
    if(!compressImg)return;
    const q=parseInt($('#compressQuality').value)/100,fmt=$('#compressFormat').value;
    const c=document.createElement('canvas');c.width=compressImg.width;c.height=compressImg.height;
    c.getContext('2d').drawImage(compressImg,0,0);
    c.toBlob(b=>{$('#compressResult').src=URL.createObjectURL(b);$('#compressResultInfo').textContent=`${compressImg.width}×${compressImg.height} | ${formatSize(b.size)}`;},fmt,q);
  }
  $('#compressQuality').addEventListener('input',()=>{$('#compressQualityLabel').textContent=$('#compressQuality').value+'%';doCompress();});
  $('#compressFormat').addEventListener('change',doCompress);
  $('#compressDownload').addEventListener('click',()=>{
    if(!compressImg)return;
    const q=parseInt($('#compressQuality').value)/100,fmt=$('#compressFormat').value;
    const c=document.createElement('canvas');c.width=compressImg.width;c.height=compressImg.height;
    const ctx=c.getContext('2d');ctx.drawImage(compressImg,0,0);
    c.toBlob(b=>downloadBlob(b,`compressed.${fmt.split('/')[1]}`),fmt,q);
  });

  // ============ 图片裁剪 ============
  let cropImg=null,isDragging=false,startX=0,startY=0,cropX=0,cropY=0,cropW=200,cropH=200;
  setupUpload('cropDropZone','cropFileInput','cropSelectBtn',async f=>{
    const{img}=await loadImage(f);cropImg=img;
    $('#cropDropZone').style.display='none';$('#cropWorkspace').style.display='block';
    initCrop();
  });
  function initCrop(){
    const cv=$('#cropCanvas');const mw=Math.min(cropImg.width,700);const sc=mw/cropImg.width;
    cv.width=mw;cv.height=cropImg.height*sc;cropW=cv.width*.5;cropH=cv.height*.5;
    cropX=(cv.width-cropW)/2;cropY=(cv.height-cropH)/2;drawCrop();
  }
  function drawCrop(){
    const cv=$('#cropCanvas'),ctx=cv.getContext('2d');
    ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(cropImg,0,0,cv.width,cv.height);
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.clearRect(cropX,cropY,cropW,cropH);ctx.drawImage(cropImg,cropX,cropY,cropW,cropH,cropX,cropY,cropW,cropH);
    ctx.strokeStyle='#6366f1';ctx.lineWidth=2;ctx.strokeRect(cropX,cropY,cropW,cropH);
  }
  $('#cropCanvas').addEventListener('mousedown',e=>{
    const r=$('#cropCanvas').getBoundingClientRect();const mx=e.clientX-r.left,my=e.clientY-r.top;
    startX=mx-cropX;startY=my-cropY;
    if(mx>=cropX&&mx<=cropX+cropW&&my>=cropY&&my<=cropY+cropH)isDragging=true;
  });
  $('#cropCanvas').addEventListener('mousemove',e=>{
    if(!isDragging)return;const r=$('#cropCanvas').getBoundingClientRect();
    cropX=Math.max(0,Math.min($('#cropCanvas').width-cropW,e.clientX-r.left-startX));
    cropY=Math.max(0,Math.min($('#cropCanvas').height-cropH,e.clientY-r.top-startY));
    drawCrop();
  });
  $('#cropCanvas').addEventListener('mouseup',()=>{isDragging=false;});
  $('#cropCanvas').addEventListener('mouseleave',()=>{isDragging=false;});
  $('#cropRatio').addEventListener('change',()=>{
    const r=$('#cropRatio').value;if(r==='free')return;
    const[rw,rh]=r.split(':').map(Number);const cv=$('#cropCanvas');
    const md=Math.min(cv.width,cv.height)*.8;
    if(rw>=rh){cropW=md;cropH=md*rh/rw;}else{cropH=md;cropW=md*rw/rh;}
    cropX=(cv.width-cropW)/2;cropY=(cv.height-cropH)/2;drawCrop();
  });
  $('#cropDownload').addEventListener('click',()=>{
    const cv=$('#cropCanvas'),sc=cropImg.width/cv.width;
    const oc=document.createElement('canvas');oc.width=cropW*sc;oc.height=cropH*sc;
    const ctx=oc.getContext('2d');ctx.drawImage(cropImg,cropX*sc,cropY*sc,cropW*sc,cropH*sc,0,0,oc.width,oc.height);
    oc.toBlob(b=>downloadBlob(b,'cropped.png'));
  });

  // ============ 尺寸调整 ============
  let resizeImg=null,resizeOrigW=0,resizeOrigH=0;
  setupUpload('resizeDropZone','resizeFileInput','resizeSelectBtn',async f=>{
    const{img}=await loadImage(f);resizeImg=img;resizeOrigW=img.width;resizeOrigH=img.height;
    $('#resizeDropZone').style.display='none';$('#resizeWorkspace').style.display='block';
    $('#resizeWidth').value=img.width;$('#resizeHeight').value=img.height;updateResize();
  });
  function updateResize(){
    if(!resizeImg)return;const w=parseInt($('#resizeWidth').value)||100,h=parseInt($('#resizeHeight').value)||100;
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(resizeImg,0,0,w,h);
    c.toBlob(b=>{$('#resizePreview').src=URL.createObjectURL(b);$('#resizePreviewInfo').textContent=`${w}×${h} | ${formatSize(b.size)}`;});
  }
  $('#resizeWidth').addEventListener('input',()=>{if($('#resizeLock').checked&&resizeOrigW){$('#resizeHeight').value=Math.round($('#resizeWidth').value*resizeOrigH/resizeOrigW);}updateResize();});
  $('#resizeHeight').addEventListener('input',()=>{if($('#resizeLock').checked&&resizeOrigH){$('#resizeWidth').value=Math.round($('#resizeHeight').value*resizeOrigW/resizeOrigH);}updateResize();});
  $$('.preset-btn').forEach(b=>b.addEventListener('click',()=>{$('#resizeWidth').value=b.dataset.w;$('#resizeHeight').value=b.dataset.h;updateResize();}));
  $('#resizeDownload').addEventListener('click',()=>{
    if(!resizeImg)return;const w=parseInt($('#resizeWidth').value)||100,h=parseInt($('#resizeHeight').value)||100;
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(resizeImg,0,0,w,h);
    c.toBlob(b=>downloadBlob(b,'resized.png'));
  });

  // ============ 格式转换 ============
  let convImg=null,convFmt='image/png';
  setupUpload('convertDropZone','convertFileInput','convertSelectBtn',async f=>{
    const{img}=await loadImage(f);convImg=img;
    $('#convertDropZone').style.display='none';$('#convertWorkspace').style.display='block';
    $('#convertPreview').src=URL.createObjectURL(f);
    $('#convertFileInfo').textContent=`${img.width}×${img.height} | ${formatSize(f.size)} | ${f.name.split('.').pop().toUpperCase()}`;
    doConvert();
  });
  function doConvert(){
    if(!convImg)return;const c=document.createElement('canvas');c.width=convImg.width;c.height=convImg.height;
    c.getContext('2d').drawImage(convImg,0,0);c.toBlob(()=>{},convFmt,.92);
  }
  document.querySelectorAll('#formatBtns .format-btn').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('#formatBtns .format-btn').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');convFmt=b.dataset.fmt;doConvert();
  }));
  $('#convertDownload').addEventListener('click',()=>{
    if(!convImg)return;const c=document.createElement('canvas');c.width=convImg.width;c.height=convImg.height;
    const ctx=c.getContext('2d');ctx.drawImage(convImg,0,0);
    c.toBlob(b=>downloadBlob(b,`converted.${convFmt.split('/')[1]}`),convFmt,.92);
  });

  // ============ 水印 ============
  let wmImg=null,wmApplied=false;
  setupUpload('watermarkDropZone','watermarkFileInput','watermarkSelectBtn',async f=>{
    const{img}=await loadImage(f);wmImg=img;
    $('#watermarkDropZone').style.display='none';$('#watermarkWorkspace').style.display='block';drawWM();
  });
  function drawWM(){
    if(!wmImg)return;const cv=$('#watermarkCanvas'),mw=Math.min(wmImg.width,600);
    cv.width=mw;cv.height=wmImg.height*(mw/wmImg.width);
    const ctx=cv.getContext('2d');ctx.drawImage(wmImg,0,0,cv.width,cv.height);
    if(wmApplied)drawWMText(ctx,cv.width,cv.height);
  }
  function drawWMText(ctx,w,h){
    const text=$('#watermarkText').value.trim();if(!text)return;
    const op=parseInt($('#watermarkOpacity').value)/100,pos=$('#watermarkPos').value;
    const fs=Math.max(14,Math.min(w,h)*.06);ctx.font=`${fs}px "Noto Sans SC",sans-serif`;
    ctx.fillStyle=`rgba(255,255,255,${op})`;ctx.strokeStyle=`rgba(0,0,0,${op*.5})`;ctx.lineWidth=2;
    const m=ctx.measureText(text),tw=m.width,th=fs,pad=20;
    if(pos==='tiled'){
      ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-25*Math.PI/180);
      const sp=Math.max(tw,th)*3;
      for(let i=-w;i<w+h;i+=sp)for(let j=-h;j<h+w;j+=sp){ctx.strokeText(text,i-w/2,j-h/2);ctx.fillText(text,i-w/2,j-h/2);}
      ctx.restore();
    }else{
      let x,y;
      switch(pos){case'bottom-right':x=w-tw-pad;y=h-pad;break;case'bottom-left':x=pad;y=h-pad;break;case'top-right':x=w-tw-pad;y=th+pad;break;case'top-left':x=pad;y=th+pad;break;case'center':x=(w-tw)/2;y=(h+th)/2;break;}
      ctx.strokeText(text,x,y);ctx.fillText(text,x,y);
    }
  }
  $('#watermarkText').addEventListener('input',()=>{wmApplied=true;drawWM();});
  $('#watermarkOpacity').addEventListener('input',()=>{wmApplied=true;drawWM();});
  $('#watermarkPos').addEventListener('change',()=>{wmApplied=true;drawWM();});
  $('#watermarkApply').addEventListener('click',()=>{wmApplied=true;drawWM();$('#watermarkDownload').style.display='inline-flex';});
  $('#watermarkDownload').addEventListener('click',()=>{
    if(!wmImg)return;const c=document.createElement('canvas');c.width=wmImg.width;c.height=wmImg.height;
    const ctx=c.getContext('2d');ctx.drawImage(wmImg,0,0);drawWMText(ctx,c.width,c.height);
    c.toBlob(b=>downloadBlob(b,'watermarked.png'));
  });
}

// ============ 二维码 ============
function bindQRCode(){
  $('#qrcodeText').addEventListener('input',debounce(genQR,500));
  $('#qrcodeFgColor').addEventListener('input',genQR);
  $('#qrcodeBgColor').addEventListener('input',genQR);
  $('#qrcodeMargin').addEventListener('input',()=>{$('#marginVal').textContent=$('#qrcodeMargin').value;debounce(genQR,200)();});
  $('#qrcodeRadius').addEventListener('input',()=>{$('#radiusVal').textContent=$('#qrcodeRadius').value;debounce(genQR,200)();});
  $('#qrcodeGradient').addEventListener('change',genQR);
  $('#qrcodeGenerate').addEventListener('click',genQR);
  $('#qrcodeDownload').addEventListener('click',()=>{const cv=document.querySelector('#qrcodeStage canvas');if(!cv){toast('请先生成二维码','error');return;}cv.toBlob(b=>downloadBlob(b,'qrcode.png'));});
  $('#qrcodeDownloadSVG').addEventListener('click',()=>{const cv=document.querySelector('#qrcodeStage canvas');if(!cv){toast('请先生成二维码','error');return;}exportSVG(cv);});
}

function genQR(){
  const text=$('#qrcodeText').value.trim();if(!text)return;
  const stage=$('#qrcodeStage'),fg=$('#qrcodeFgColor').value,bg=$('#qrcodeBgColor').value;
  const margin=parseInt($('#qrcodeMargin').value)||15,radius=parseInt($('#qrcodeRadius').value)||0;
  const gradient=$('#qrcodeGradient').value;
  stage.innerHTML='';
  const SZ=256,oc=document.createElement('canvas');oc.width=SZ;oc.height=SZ;stage.appendChild(oc);
  const octx=oc.getContext('2d');octx.fillStyle=bg;octx.fillRect(0,0,SZ,SZ);
  const qa=Math.max(40,SZ-margin*2);
  const tmp=document.createElement('div');tmp.style.cssText='position:fixed;left:-9999px;top:-9999px;';document.body.appendChild(tmp);
  try{
    new QRCode(tmp,{text:text,width:qa,height:qa,colorDark:'#000',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.H});
    setTimeout(()=>{
      const sc=tmp.querySelector('canvas');if(!sc){document.body.removeChild(tmp);return;}
      const off=Math.floor((SZ-qa)/2);octx.drawImage(sc,off,off,qa,qa);
      if(radius>0||gradient!=='none')postProcessQR(oc,fg,bg,off,qa,radius,gradient);
      else recolorQR(oc,fg,bg);
      document.body.removeChild(tmp);
    },30);
  }catch(e){document.body.removeChild(tmp);toast('二维码生成失败','error');}
}

function recolorQR(cv,fh,bh){
  const ctx=cv.getContext('2d'),img=ctx.getImageData(0,0,cv.width,cv.height),d=img.data;
  const f=hexToRgb(fh),b=hexToRgb(bh);
  for(let i=0;i<d.length;i+=4){if(d[i]<128){d[i]=f.r;d[i+1]=f.g;d[i+2]=f.b;}else{d[i]=b.r;d[i+1]=b.g;d[i+2]=b.b;}}
  ctx.putImageData(img,0,0);
}

function postProcessQR(cv,fh,bh,off,qa,radius,gradient){
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,img=ctx.getImageData(0,0,w,h),d=img.data;
  const f=hexToRgb(fh),b=hexToRgb(bh);
  let gd=null;
  if(gradient!=='none'){const gc=document.createElement('canvas');gc.width=w;gc.height=h;const gctx=gc.getContext('2d');makeGradient(gctx,gradient,w);gd=gctx.getImageData(0,0,w,h).data;}
  let ms=0;const sx=off+Math.floor(qa*.1),sy=off+Math.floor(qa/2);let pd=d[(sy*w+sx)*4]<128;
  for(let x=sx+1;x<off+qa;x++){if((d[(sy*w+x)*4]<128)!==pd){ms=x-sx;break;}}
  if(ms===0)ms=Math.floor(qa/25);
  const modules=Math.floor(qa/ms),cr=Math.floor(radius/100*ms*.48);
  const mm=new Uint8Array(modules*modules);
  for(let my=0;my<modules;my++)for(let mx=0;mx<modules;mx++){const sx2=off+Math.floor((mx+.5)*ms),sy2=off+Math.floor((my+.5)*ms);mm[my*modules+mx]=d[(sy2*w+sx2)*4]<128?1:0;}
  for(let py=off;py<off+qa;py++)for(let px=off;px<off+qa;px++){
    const pi=(py*w+px)*4,mx=Math.floor((px-off)/ms),my=Math.floor((py-off)/ms);
    if(mx>=modules||my>=modules)continue;
    if(!mm[my*modules+mx]){d[pi]=b.r;d[pi+1]=b.g;d[pi+2]=b.b;continue;}
    if(cr>0){const dx=px-off-mx*ms,dy=py-off-my*ms,sz=ms;const hT=my>0&&mm[(my-1)*modules+mx],hB=my<modules-1&&mm[(my+1)*modules+mx],hL=mx>0&&mm[my*modules+(mx-1)],hR=mx<modules-1&&mm[my*modules+(mx+1)];let cl=false;if(dx<cr&&dy<cr&&!hT&&!hL)cl=Math.sqrt((dx-cr)**2+(dy-cr)**2)>cr;else if(dx>=sz-cr&&dy<cr&&!hT&&!hR)cl=Math.sqrt((dx-(sz-cr))**2+(dy-cr)**2)>cr;else if(dx<cr&&dy>=sz-cr&&!hB&&!hL)cl=Math.sqrt((dx-cr)**2+(dy-(sz-cr))**2)>cr;else if(dx>=sz-cr&&dy>=sz-cr&&!hB&&!hR)cl=Math.sqrt((dx-(sz-cr))**2+(dy-(sz-cr))**2)>cr;if(cl){d[pi]=b.r;d[pi+1]=b.g;d[pi+2]=b.b;continue;}}
    if(gd){d[pi]=gd[pi];d[pi+1]=gd[pi+1];d[pi+2]=gd[pi+2];}else{d[pi]=f.r;d[pi+1]=f.g;d[pi+2]=f.b;}
  }
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){if(px>=off&&px<off+qa&&py>=off&&py<off+qa)continue;const pi=(py*w+px)*4;d[pi]=b.r;d[pi+1]=b.g;d[pi+2]=b.b;}
  ctx.putImageData(img,0,0);
}

function makeGradient(ctx,type,size){
  let g;
  switch(type){case'warm':g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,'#ff512f');g.addColorStop(1,'#f09819');break;case'cool':g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,'#4facfe');g.addColorStop(1,'#00f2fe');break;case'neon':g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,'#f857a6');g.addColorStop(1,'#ff5858');break;case'gold':g=ctx.createLinearGradient(0,0,size,0);g.addColorStop(0,'#bf953f');g.addColorStop(.5,'#fcf6ba');g.addColorStop(1,'#b38728');break;}
  if(g){ctx.fillStyle=g;ctx.fillRect(0,0,size,size);}
  return g;
}

function exportSVG(cv){
  const w=cv.width,h=cv.height,ctx=cv.getContext('2d'),img=ctx.getImageData(0,0,w,h),d=img.data;
  let ms=4;for(let x=1;x<w;x++){if((d[x*4]<128)!==(d[0]<128)){ms=x;break;}}
  const mods=Math.floor(w/ms);
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${rgbToHex(d[0],d[1],d[2])}"/>`;
  for(let my=0;my<mods;my++)for(let mx=0;mx<mods;mx++){const si=Math.floor((my+.5)*ms),sj=Math.floor((mx+.5)*ms);if(d[(si*w+sj)*4]<128)svg+=`<rect x="${mx*ms}" y="${my*ms}" width="${ms}" height="${ms}" fill="${rgbToHex(d[(si*w+sj)*4],d[(si*w+sj)*4+1],d[(si*w+sj)*4+2])}"/>`;}
  svg+='</svg>';downloadBlob(new Blob([svg],{type:'image/svg+xml'}),'qrcode.svg');
}

function rgbToHex(r,g,b){return'#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');}

// ============ 开发者工具 ============
function bindDevTools(){
  // ===== Base64 =====
  $('#base64Encode').addEventListener('click',()=>{
    const v=$('#base64Input').value;try{$('#base64Output').value=btoa(unescape(encodeURIComponent(v)));}catch(e){$('#base64Output').value=btoa(v);}
  });
  $('#base64Decode').addEventListener('click',()=>{
    try{const d=atob($('#base64Input').value.trim());try{$('#base64Output').value=decodeURIComponent(escape(d));}catch(e){$('#base64Output').value=d;}}catch(e){toast('无效的 Base64 字符串','error');}
  });
  $('#base64Clear').addEventListener('click',()=>{$('#base64Input').value='';$('#base64Output').value='';});
  $('#base64Copy').addEventListener('click',()=>{copyText($('#base64Output').value);});

  // ===== JSON =====
  $('#jsonFormat').addEventListener('click',()=>{
    try{const o=JSON.parse($('#jsonInput').value);$('#jsonOutput').value=JSON.stringify(o,null,2);$('#jsonStatus').textContent='✅ 有效';$('#jsonStatus').style.color='#22c55e';}catch(e){$('#jsonOutput').value='❌ '+e.message;$('#jsonStatus').textContent='❌ 无效';$('#jsonStatus').style.color='#ef4444';}
  });
  $('#jsonMinify').addEventListener('click',()=>{
    try{const o=JSON.parse($('#jsonInput').value);$('#jsonOutput').value=JSON.stringify(o);$('#jsonStatus').textContent='✅ 有效';$('#jsonStatus').style.color='#22c55e';}catch(e){$('#jsonOutput').value='❌ '+e.message;$('#jsonStatus').textContent='❌ 无效';$('#jsonStatus').style.color='#ef4444';}
  });
  $('#jsonClear').addEventListener('click',()=>{$('#jsonInput').value='';$('#jsonOutput').value='';$('#jsonStatus').textContent='';});
  $('#jsonCopy').addEventListener('click',()=>{copyText($('#jsonOutput').value);});

  // ===== Hash =====
  async function doHash(algo){
    const v=$('#hashInput').value;if(!v)return;
    const buf=await crypto.subtle.digest(algo,new TextEncoder().encode(v));
    $('#hashOutput').value=Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
    $('#hashAlgoLabel').textContent='('+algo+')';
  }
  $('#hashSHA256').addEventListener('click',()=>doHash('SHA-256'));
  $('#hashSHA512').addEventListener('click',()=>doHash('SHA-512'));
  $('#hashClear').addEventListener('click',()=>{$('#hashInput').value='';$('#hashOutput').value='';$('#hashAlgoLabel').textContent='';});
  $('#hashCopy').addEventListener('click',()=>{copyText($('#hashOutput').value);});

  // ===== UUID =====
  $('#uuidGenerate').addEventListener('click',()=>{
    const n=Math.min(100,Math.max(1,parseInt($('#uuidCount').value)||1));
    const up=$('#uuidUppercase').checked;
    const uuids=[];
    for(let i=0;i<n;i++){const u=crypto.randomUUID();uuids.push(up?u.toUpperCase():u);}
    $('#uuidOutput').value=uuids.join('\n');
  });
  $('#uuidCopy').addEventListener('click',()=>{copyText($('#uuidOutput').value);});

  // ===== Markdown =====
  const mdInput=$('#mdInput'),mdPreview=$('#mdPreview');
  let mdReady=false;
  // 动态加载 marked，不阻塞其他功能
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/marked/marked.min.js';
  script.onload=()=>{mdReady=true;renderMD();};
  script.onerror=()=>{mdPreview.innerHTML='<p style="color:var(--error)">marked.js 加载失败</p>';};
  document.head.appendChild(script);
  const renderMD=()=>{
    if(!mdReady){mdPreview.innerHTML='<p style="color:var(--text-muted)">加载中...</p>';return;}
    mdPreview.innerHTML=marked.parse(mdInput.value);
  };
  mdInput.addEventListener('input',renderMD);
  renderMD();

  // ===== 旋转翻转 =====
  let rotImg=null;
  setupUpload('rotateDropZone','rotateFileInput','rotateSelectBtn',async f=>{
    const{img}=await loadImage(f);rotImg=img;
    $('#rotateDropZone').style.display='none';$('#rotateWorkspace').style.display='block';
    $('#rotateOrig').src=URL.createObjectURL(f);
    applyRotate();
  });
  function applyRotate(){
    if(!rotImg)return;
    const a=parseInt($('#rotateAngle').value),fl=$('#rotateFlip').value;
    let w=rotImg.width,h=rotImg.height;
    if(a===90||a===270)[w,h]=[h,w];
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    ctx.translate(w/2,h/2);
    if(fl==='horizontal'||fl==='both')ctx.scale(-1,1);
    if(fl==='vertical'||fl==='both')ctx.scale(1,-1);
    ctx.rotate(a*Math.PI/180);
    ctx.drawImage(rotImg,-rotImg.width/2,-rotImg.height/2);
    $('#rotateResult').src=c.toDataURL();
  }
  $('#rotateAngle').addEventListener('change',applyRotate);
  $('#rotateFlip').addEventListener('change',applyRotate);
  $('#rotateDownload').addEventListener('click',()=>{
    if(!rotImg)return;const a=parseInt($('#rotateAngle').value),fl=$('#rotateFlip').value;
    let w=rotImg.width,h=rotImg.height;if(a===90||a===270)[w,h]=[h,w];
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    ctx.translate(w/2,h/2);if(fl==='horizontal'||fl==='both')ctx.scale(-1,1);if(fl==='vertical'||fl==='both')ctx.scale(1,-1);
    ctx.rotate(a*Math.PI/180);ctx.drawImage(rotImg,-rotImg.width/2,-rotImg.height/2);
    c.toBlob(b=>downloadBlob(b,'rotated.png'));
  });

  // ===== 滤镜 =====
  let fltImg=null;
  setupUpload('filterDropZone','filterFileInput','filterSelectBtn',async f=>{
    const{img}=await loadImage(f);fltImg=img;
    $('#filterDropZone').style.display='none';$('#filterWorkspace').style.display='block';
    $('#filterOrig').src=URL.createObjectURL(f);
    applyFilter();
  });
  function applyFilter(){
    if(!fltImg)return;
    const c=document.createElement('canvas');c.width=fltImg.width;c.height=fltImg.height;const ctx=c.getContext('2d');
    ctx.drawImage(fltImg,0,0);
    const imgData=ctx.getImageData(0,0,c.width,c.height),d=imgData.data;
    const type=$('#filterType').value,str=parseInt($('#filterStrength').value)/100;
    const bri=parseInt($('#brightnessVal').value)/100,con=parseInt($('#contrastVal').value)/100;
    for(let i=0;i<d.length;i+=4){
      let r=d[i],g=d[i+1],b=d[i+2];
      // 对比度
      r=(r-128)*con+128;g=(g-128)*con+128;b=(b-128)*con+128;
      // 亮度
      r*=bri;g*=bri;b*=bri;
      // 滤镜
      if(type==='grayscale'){const gray=r*.299+g*.587+b*.114;r=g=b=gray*str+r*(1-str);}
      else if(type==='sepia'){const sr=r*.393+g*.769+b*.189,sg=r*.349+g*.686+b*.168,sb=r*.272+g*.534+b*.131;r=sr*str+r*(1-str);g=sg*str+g*(1-str);b=sb*str+b*(1-str);}
      else if(type==='invert'){const ir=255-r,ig=255-g,ib=255-b;r=ir*str+r*(1-str);g=ig*str+g*(1-str);b=ib*str+b*(1-str);}
      else if(type==='blur'){/* done below */}
      d[i]=Math.max(0,Math.min(255,r));d[i+1]=Math.max(0,Math.min(255,g));d[i+2]=Math.max(0,Math.min(255,b));
    }
    ctx.putImageData(imgData,0,0);
    if(type==='blur'){stackBlurCanvas(c,Math.floor(str*20));}
    $('#filterResult').src=c.toDataURL();
  }
  $('#filterType').addEventListener('change',()=>{
    const t=$('#filterType').value;
    $('#brightnessContrastRow').style.display=(t==='blur')?'none':'flex';
    applyFilter();
  });
  $('#filterStrength').addEventListener('input',()=>{$('#filterStrengthLabel').textContent=$('#filterStrength').value+'%';applyFilter();});
  $('#brightnessVal').addEventListener('input',()=>{$('#brightnessLabel').textContent=$('#brightnessVal').value+'%';applyFilter();});
  $('#contrastVal').addEventListener('input',()=>{$('#contrastLabel').textContent=$('#contrastVal').value+'%';applyFilter();});
  $('#filterDownload').addEventListener('click',()=>{
    if(!fltImg)return;const c=document.createElement('canvas');c.width=fltImg.width;c.height=fltImg.height;const ctx=c.getContext('2d');ctx.drawImage(fltImg,0,0);
    const imgData=ctx.getImageData(0,0,c.width,c.height),d=imgData.data;
    const type=$('#filterType').value,str=parseInt($('#filterStrength').value)/100;
    const bri=parseInt($('#brightnessVal').value)/100,con=parseInt($('#contrastVal').value)/100;
    for(let i=0;i<d.length;i+=4){
      let r=d[i],g=d[i+1],b=d[i+2];
      r=(r-128)*con+128;g=(g-128)*con+128;b=(b-128)*con+128;r*=bri;g*=bri;b*=bri;
      if(type==='grayscale'){const gray=r*.299+g*.587+b*.114;r=g=b=gray*str+r*(1-str);}
      else if(type==='sepia'){const sr=r*.393+g*.769+b*.189,sg=r*.349+g*.686+b*.168,sb=r*.272+g*.534+b*.131;r=sr*str+r*(1-str);g=sg*str+g*(1-str);b=sb*str+b*(1-str);}
      else if(type==='invert'){const ir=255-r,ig=255-g,ib=255-b;r=ir*str+r*(1-str);g=ig*str+g*(1-str);b=ib*str+b*(1-str);}
      d[i]=Math.max(0,Math.min(255,r));d[i+1]=Math.max(0,Math.min(255,g));d[i+2]=Math.max(0,Math.min(255,b));
    }
    ctx.putImageData(imgData,0,0);if(type==='blur')stackBlurCanvas(c,Math.floor(str*20));
    c.toBlob(b=>downloadBlob(b,'filtered.png'));
  });
}

// 简易 Stack Blur
function stackBlurCanvas(canvas,radius){
  if(radius<1)return;const ctx=canvas.getContext('2d');
  // 多次小半径模糊近似
  const w=canvas.width,h=canvas.height;
  for(let p=0;p<radius;p+=2){
    ctx.filter=`blur(${Math.min(2,radius-p)}px)`;
    ctx.drawImage(canvas,0,0);
  }
  ctx.filter='none';
}

function copyText(text){
  if(!text)return;
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(()=>toast('已复制','success')).catch(()=>fallbackCopy(text));}
  else{fallbackCopy(text);}
}
function fallbackCopy(text){
  const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');toast('已复制','success');}catch(e){toast('复制失败','error');}
  document.body.removeChild(ta);
}

// ============ 启动 ============
document.addEventListener('DOMContentLoaded',init);
