(()=>{'use strict';
const $=s=>document.querySelector(s), els=s=>[...document.querySelectorAll(s)], nf=new Intl.NumberFormat('vi-VN'), initial=window.BTI_INITIAL;
const normalize=w=>String(w).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi-VN');
function toTerms(rows){let m=new Map();rows.flat().forEach(w=>{w=normalize(w);m.set(w,(m.get(w)||0)+1)});return [...m].map(([word,count])=>({word,count}))}
const initTerms=toTerms(initial);
// Dữ liệu demo chỉ tồn tại trong bộ nhớ JavaScript của trang hiện tại.
let latest={participants:0,terms:[]}, scope='all', expanded=false, selected=null, hits=[], hovered=null, layouts=[], fontReady=false;
const canvas=$('#cloud'),ctx=canvas.getContext('2d'),form=$('#wordForm'),submit=$('#submitWords'),status=$('#wordStatus');
const fmt=n=>nf.format(n);
const fmtWord=w=>w.charAt(0).toLocaleUpperCase('vi-VN')+w.slice(1);
const sorted=t=>[...t].sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word,'vi'));
function combine(){let m=new Map();for(const {word,count} of [...initTerms,...latest.terms]){let w=normalize(word);m.set(w,(m.get(w)||0)+Number(count))}return sorted([...m].map(([word,count])=>({word,count})))}
function list(){return scope==='initial'?sorted(initTerms):scope==='new'?sorted(latest.terms):combine()}
function scopePeople(){return scope==='initial'?initial.length:scope==='new'?latest.participants:initial.length+latest.participants}
function updateStats(){let all=combine(),p=initial.length+latest.participants,sum=all.reduce((a,t)=>a+t.count,0);$('#participants').textContent=fmt(p);$('#totalWords').textContent=fmt(sum);$('#distinctWords').textContent=fmt(all.length);$('#newPeople').textContent=fmt(latest.participants);$('#mode-note').textContent='Chỉ trong phiên trình diễn';$('#cloudMode').textContent=fmt(scopePeople())+' LƯỢT THAM GIA';$('#resetWords').disabled=latest.participants===0;}
function resetScope(){scope='all';expanded=false;selected=null;hovered=null;$('#findTerm').value='';els('[data-scope]').forEach(b=>{b.classList.toggle('active',b.dataset.scope==='all');b.setAttribute('aria-pressed',b.dataset.scope==='all')});$('#selectedWord').textContent='Chọn một từ khóa';$('#selectedDetail').textContent='Kích thước chữ thể hiện tần suất đóng góp. Bấm vào từ khóa hoặc chọn trong bảng tần suất để tìm hiểu.';$('#relatedContent').href='index.html#realtalk';$('#relatedContent').textContent='Khám phá REAL TALK ↗';}
function fitLayout(terms,w,h){
 const max=terms[0]?.count||1;const min=terms[terms.length-1]?.count||1;
 const calc=(count,scale)=>Math.max(10,scale*((w<580?13:16)+(w<580?50:86)*Math.pow(count/max,.79)));
 const rects=[];let scale=1,left=[],layout=[];
 for(let attempt=0;attempt<13;attempt++,scale*=.89){rects.length=0;layout=[];left=[];
 for(let i=0;i<terms.length;i++){let t=terms[i],text=t.word.toLocaleUpperCase('vi-VN'),size=calc(t.count,scale);ctx.font='800 '+size+'px Phudu, Be, sans-serif';let m=ctx.measureText(text);let tw=Math.ceil(m.width)+10,th=Math.ceil(size*1.24)+7; if(tw>w-20){size*= (w-20)/tw;ctx.font='800 '+size+'px Phudu, Be, sans-serif';tw=Math.ceil(ctx.measureText(text).width)+10;th=Math.ceil(size*1.24)+7}
 let okay=false;for(let j=0;j<3600;j++){let angle=j*.47+i*.74,r=1.7*Math.sqrt(j)*3.9;let cx=w/2+Math.cos(angle)*r*(w/h)*1.03,cy=h/2+Math.sin(angle)*r;let x=cx-tw/2,y=cy-th/2;
 if(x<8||x+tw>w-8||y<5||y+th>h-5)continue;
 if(rects.some(o=>x<o.x+o.w&&x+tw>o.x&&y<o.y+o.h&&y+th>o.y))continue;
 rects.push({x,y,w:tw,h:th});layout.push({...t,x,y,w:tw,h:th,size,txt:text});okay=true;break}
 if(!okay)left.push(t);
 }
 if(!left.length)return layout;
 }
 return layout
}
function drawCloud(recalculate=true,exportCtx=null,ew=0,eh=0){
 const box=canvas.getBoundingClientRect();if(!box.width)return;const w=Math.max(250,box.width), h=Math.max(285,box.height),dpr=Math.min(2,devicePixelRatio||1);
 if(recalculate){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);layouts=fitLayout(list().slice(0,110),w,h)}
 ctx.clearRect(0,0,w,h);hits=[];
 const max=list()[0]?.count||1;
 for(let t of layouts){ctx.font='800 '+t.size+'px Phudu, Be, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 let active=t.word===selected||t.word===hovered;
 let g=ctx.createLinearGradient(0,t.y,0,t.y+t.h);g.addColorStop(0,active?'#8ef3ff':t.count>=max*.68?'#ffffff':'#d8ecff');g.addColorStop(1,active?'#1ed7ff':t.count>=max*.68?'#a6caff':'#77a9f5');ctx.fillStyle=g;
 if(active){ctx.shadowColor='#6ae6ff';ctx.shadowBlur=13}else{ctx.shadowBlur=0}
 ctx.fillText(t.txt,t.x+t.w/2,t.y+t.h/2+1);ctx.shadowBlur=0;hits.push(t)}
 if(!layouts.length){ctx.font='bold 16px Be';ctx.textAlign='center';ctx.fillStyle='#b9d0f4';ctx.fillText('Chưa có lượt gửi qua website.',w/2,h/2)}
}
function select(word){selected=word;const item=list().find(t=>t.word===word)||combine().find(t=>t.word===word);if(!item)return;
 $('#selectedWord').textContent=fmtWord(word)+' · '+fmt(item.count)+' lượt';
 const links=[{words:['dữ liệu','công nghệ','bảo mật','thuật toán','chính xác','phân tích','niềm tin'],id:'rt01',txt:'Xem REAL TALK 01 — Độ tin cậy AI'},{words:['thực thi','nguồn lực','tài chính','vốn','tốc độ','năng lực','đội ngũ'],id:'rt02',txt:'Xem REAL TALK 02 — Ưu tiên nguồn lực'},{words:['giá trị','khác biệt','sáng tạo','tầm nhìn','đổi mới','chất lượng'],id:'rt03',txt:'Xem REAL TALK 03 — Từ cuộc thi đến thực tế'},{words:['khách hàng','thị trường','nhu cầu','trải nghiệm','phản hồi','cải tiến','thích ứng'],id:'rt04',txt:'Xem REAL TALK 04 — Kết nối thị trường'}];
 let l=links.find(x=>x.words.includes(word));$('#selectedDetail').textContent='Từ khóa được nhắc '+fmt(item.count)+' lần trong phạm vi dữ liệu đang xem.';$('#relatedContent').href='index.html#'+(l?l.id:'realtalk');$('#relatedContent').textContent=l?l.txt+' ↗':'Khám phá REAL TALK ↗';drawCloud(false);
}
function renderTable(){const q=normalize($('#findTerm').value||'');let data=list().map((t,i)=>({...t,rank:i+1})).filter(t=>t.word.includes(q)),show=expanded?data:data.slice(0,12),max=list()[0]?.count||1;let tbody=$('#termRows');tbody.replaceChildren();for(const t of show){const row=document.createElement('tr');for(const txt of [t.rank,fmtWord(t.word),fmt(t.count)]){let td=document.createElement('td');td.textContent=txt;row.append(td)}let td=document.createElement('td'),line=document.createElement('span');line.className='rank-bar';let i=document.createElement('i');i.style.width=(t.count/max*100)+'%';line.append(i);td.append(line);row.append(td);row.tabIndex=0;row.addEventListener('click',()=>select(t.word));row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(t.word)}});tbody.append(row)}if(!show.length){let tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.textContent='Chưa có từ khóa phù hợp.';tr.append(td);tbody.append(tr)}
 $('#rankMeta').textContent='Hiển thị '+show.length+' / '+data.length+' từ khóa';$('#showAll').hidden=data.length<=12;$('#showAll').textContent=expanded?'Thu gọn':'Xem toàn bộ';}
function render(){updateStats();drawCloud();renderTable()}
function hit(e){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return hits.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h)}
canvas.addEventListener('pointermove',e=>{let t=hit(e);const tip=$('#cloudTooltip');canvas.style.cursor=t?'pointer':'default';if(t){tip.hidden=false;tip.textContent=fmtWord(t.word)+' · '+t.count;let r=$('#cloudStage').getBoundingClientRect();tip.style.left=Math.min(e.clientX-r.left+12,r.width-135)+'px';tip.style.top=(e.clientY-r.top+14)+'px'}else tip.hidden=true;if((t?.word||null)!==hovered){hovered=t?.word||null;drawCloud(false)}})
canvas.addEventListener('pointerleave',()=>{hovered=null;$('#cloudTooltip').hidden=true;drawCloud(false)})
canvas.addEventListener('click',e=>{let t=hit(e);if(t)select(t.word)})
form.addEventListener('submit',e=>{e.preventDefault();let words=els('.word-inputs input').map(i=>normalize(i.value));let valid=w=>w.length>=2&&w.length<=36&&/\p{L}/u.test(w)&&/^[\p{L}\p{N} -]+$/u.test(w)&&!/[0-9]{5,}/.test(w);
 if(words.length!==3||words.some(w=>!valid(w))||new Set(words).size!==3){status.textContent='Vui lòng nhập ba từ khóa khác nhau, dài 2–36 ký tự, không chứa thông tin liên hệ.';return}
 const m=new Map(latest.terms.map(t=>[t.word,t.count]));
 for(const w of words)m.set(w,(m.get(w)||0)+1);
 latest={participants:latest.participants+1,terms:[...m].map(([word,count])=>({word,count}))};
 form.reset();status.textContent='Đã cộng 1 lượt tham gia và 3 từ khóa trong phiên trình diễn. Bạn có thể nhập lượt tiếp theo.';resetScope();render();
 $('#cloudStage').classList.add('updated');setTimeout(()=>$('#cloudStage').classList.remove('updated'),800);$('#cloudStage').scrollIntoView({behavior:'smooth',block:'center'});
});
$('#resetWords').onclick=()=>{latest={participants:0,terms:[]};form.reset();resetScope();status.textContent='Đã đặt lại về 79 lượt tham gia và 237 lượt từ khóa ban đầu.';render();};
els('[data-scope]').forEach(b=>b.onclick=()=>{scope=b.dataset.scope;selected=null;expanded=false;els('[data-scope]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});render()});
$('#findTerm').oninput=renderTable;$('#showAll').onclick=()=>{expanded=!expanded;renderTable()};
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('#exportCsv').onclick=()=>download(new Blob(['\uFEFFtừ_khóa,lượt_đóng_góp,nguồn\n'+list().map(t=>'"'+t.word.replace(/"/g,'""')+'",'+t.count+','+scope).join('\n')],{type:'text/csv;charset=utf-8'}),'BeyondTheWords_keyword_frequency.csv');
$('#exportCloud').onclick=()=>{let c=document.createElement('canvas'),a=c.getContext('2d'),w=1600,h=1240;c.width=w;c.height=h;let g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#061a48');g.addColorStop(1,'#0b3e9f');a.fillStyle=g;a.fillRect(0,0,w,h);a.fillStyle='#a4cbff';a.font='bold 23px Be';a.fillText('BEYOND THE IDEA / COMMUNITY',92,75);a.fillStyle='#fff';a.font='800 81px Phudu';a.fillText('BEYOND THE WORDS',92,165);a.fillStyle='#b4d5ff';a.font='27px Be';a.fillText(fmt(scopePeople())+' lượt tham gia  •  '+fmt(list().reduce((s,t)=>s+t.count,0))+' lượt từ khóa',92,224);const r=canvas.getBoundingClientRect();let sc=Math.min((w-100)/r.width, (h-350)/r.height);let dw=r.width*sc,dh=r.height*sc;a.drawImage(canvas,(w-dw)/2,258,dw,dh);a.fillStyle='#a4cbff';a.font='23px Be';a.fillText('Khởi nghiệp thời AI · '+(scope==='initial'?'Dữ liệu nhóm cung cấp':'Dữ liệu phiên trình diễn')+' · '+new Date().toLocaleDateString('vi-VN'),92,h-60);c.toBlob(b=>download(b,'BeyondTheWords_Community.png'),'image/png')};
$('#fullCloud').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#cloudStage').requestFullscreen()}catch(e){$('#cloudStage').classList.toggle('pseudo-full');drawCloud()}};
let tt;new ResizeObserver(()=>{clearTimeout(tt);tt=setTimeout(()=>drawCloud(),120)}).observe(canvas);
document.addEventListener('fullscreenchange',()=>setTimeout(()=>drawCloud(),120));document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#cloudStage').classList.remove('pseudo-full')});
document.fonts.ready.then(()=>{fontReady=true;render()});render();
})();
