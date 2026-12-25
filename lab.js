const parts=[
{title:'Công nghệ',img:'phuoc.png',t:181,h:'Tính năng mới hay kết quả đáng tin?',p:'Nhóm bạn đang thử một công cụ AI phân tích video bán hàng. Cùng một video, hai lần chạy lại cho hai nhận xét khác nhau. Bạn còn một tuần trước buổi giới thiệu.',options:[
['Thêm chức năng so sánh video','Bạn có thêm thứ để trình diễn, nhưng kết quả so sánh cũng phụ thuộc vào hai lần phân tích. Hãy kiểm tra xem thứ hạng có đảo khi chạy lại hay không.','Kiểm tra thứ hạng khi phân tích lại.'],
['Kiểm tra độ ổn định trước','Bạn có thể phải hoãn tính năng mới. Hãy chọn một nhóm video, giữ nguyên điều kiện và ghi lại phần nhận xét nào thay đổi sau mỗi lần chạy.','Lặp lại phép thử trên cùng một bộ video.'],
['Mời người làm nội dung đánh giá','Bạn sẽ biết lỗi nào ảnh hưởng đến quyết định sửa video. Tuy nhiên, một người có thể bỏ qua lỗi người khác gặp. Hãy yêu cầu họ chỉ ra đoạn phim làm căn cứ.','Tìm lỗi khiến người dùng thay đổi quyết định.']]},
{title:'Người dùng',img:'broll.png',t:278,h:'Một lời khen đã đủ chưa?',p:'Người thử đầu tiên thích phần phân tích lời mở đầu. Khi tự sửa video tiếp theo, họ vẫn làm theo cách cũ. Bạn sẽ tìm hiểu nguyên nhân thế nào?',options:[
['Hỏi họ muốn bổ sung tính năng gì','Bạn thu được đề xuất mới. Để biết vấn đề thực sự, hãy hỏi thêm lần gần nhất họ gặp khó khăn khi dựng video.','Ghi lại một tình huống có thật trước khi thêm tính năng.'],
['Quan sát họ sửa một video thật','Bạn có thể thấy chính xác lúc họ bỏ qua gợi ý. Xin phép trước khi quan sát và để họ tự thao tác, kể cả khi họ chọn công cụ khác.','Xác định thao tác đầu tiên khiến người dùng bỏ cuộc.'],
['Cho một nhóm khác dùng thử','Bạn sẽ có thêm góc nhìn. Hãy giao cùng một nhiệm vụ để phân biệt khác biệt do công việc với khác biệt do sản phẩm.','So sánh cách nhiều người xử lý cùng một video.']]},
{title:'Nguồn lực',img:'tien.png',t:422,h:'Bạn sẽ dành thời gian cho việc gì?',p:'Chia 100 điểm cho đợt phát triển tiếp theo. Tăng một mục sẽ dùng phần dự phòng trước. Bạn có thể giảm mục khác để lấy lại điểm.'},
{title:'Thị trường',img:'event_pisi2.jpg',t:551,h:'Điều gì xảy ra sau buổi giới thiệu?',p:'Một số khách ghé gian hàng đã xin dùng thử. Sau sự kiện, bạn cần biết công cụ có giá trị lâu dài hay chỉ khiến họ tò mò.',options:[
['Mời họ làm video thứ hai','Lần sử dụng tiếp theo giúp bạn xem công cụ có đi vào quy trình thường ngày. Hãy phân biệt người tự quay lại với người chỉ dùng sau khi được nhắc.','Theo dõi lần sử dụng tiếp theo và lý do quay lại.'],
['Tìm một đơn vị cùng thử nghiệm','Một đối tác có thể cung cấp công việc thật. Hãy thống nhất trước điều gì được coi là có ích, chẳng hạn người dựng tìm được đoạn cần sửa.','Chốt một tiêu chí đánh giá với đối tác.'],
['Mở rộng giới thiệu ở các cuộc thi','Bạn có thể tìm thêm người thử. Đừng chỉ đếm lượt ghé gian hàng. Hãy hẹn một buổi trao đổi sau khi họ đã dùng công cụ với video của mình.','Liên hệ lại sau lần thử trên video riêng.']]}];
const names=['Độ tin cậy của AI','Thử với người dùng','Vận hành nhóm','Tiếp cận thị trường'],colors=['#1754ff','#00a598','#7738cd','#ee7d21'];
const initial=()=>({step:0,choices:[null,null,null,null],points:[25,25,25,25]});
let state=initial(),key='bti-v3';
try{let obj=JSON.parse(localStorage.getItem(key));if(obj&&obj.points?.length===4&&obj.choices?.length===4)state=obj}catch(e){}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
const total=()=>state.points.reduce((a,b)=>a+b,0);
function note(){
let v=state.points,min=Math.min(...v),max=Math.max(...v),hi=names.filter((n,i)=>v[i]===max).join(', '),lo=names.filter((n,i)=>v[i]===min).join(', ');
return !total()?'Bạn chưa dùng điểm nào. Chọn ít nhất một việc cần thực hiện.':min===max?'Chia đều giúp cả bốn việc cùng tiến triển. Nếu phát sinh lỗi khẩn cấp, bạn sẽ tạm dừng việc nào?':'Bạn ưu tiên '+hi+'. Phần ít điểm nhất là '+lo+'. Hãy xác định một việc tối thiểu cần giữ lại ở phần này.'}
function allocation(){return '<div class="budget"><div class="dial"><span></span></div><div class="sliders">'+names.map((s,i)=>'<label><span><i style="background:'+colors[i]+'"></i>'+s+'<b></b></span><input aria-label="'+s+'" type="range" min="0" max="100" step="5" value="'+state.points[i]+'" style="accent-color:'+colors[i]+'"></label>').join('')+'</div></div><button class="link" id="equal">Chia đều 100 điểm</button>'}
function update(){
let stops=[],a=0;
all('.sliders input').forEach((el,i)=>{let v=state.points[i];el.value=v;el.previousElementSibling.lastElementChild.textContent=v;stops.push(colors[i]+' '+a+'% '+(a+v)+'%');a+=v});
$('.dial').style.background='conic-gradient('+stops.join(',')+',#e1e8f3 '+a+'% 100%)';$('.dial span').innerHTML='<b>'+ (100-a)+'</b>dự phòng';
$('#feedback').textContent=note();$('#continue').disabled=!a;save()}
function go(n){state.step=n;save();render();window.scrollTo({top:0,behavior:'instant'})}
function render(){
let n=state.step,d=parts[n],sel=state.choices[n];$('.steps').innerHTML=parts.map((s,i)=>'<button '+(i>n&&state.choices[i-1]===null?'disabled':'')+' class="'+(i===n?'active':'')+'">'+(state.choices[i]!==null&&n!==i?'✓':pad(i+1))+' <span>'+s.title+'</span></button>').join('');
all('.steps button').forEach((b,i)=>b.onclick=()=>go(i));
if(n===4)return result();
$('#stage').innerHTML='<div class="visual"><img src="media/'+d.img+'" alt=""><div><small>PHÓNG SỰ　/　'+time(d.t)+'</small><button data-film="'+d.t+'"><b class="play"></b> Xem góc nhìn thực tế</button></div></div><section class="question"><div class="kicker blue">'+pad(n+1)+' / 04　'+d.title+'</div><h3>'+d.h+'</h3><p>'+d.p+'</p>'+(n===2?allocation():d.options.map(([title],i)=>'<button class="option" aria-pressed="'+(sel===i)+'"><span>'+['A','B','C'][i]+'</span>'+title+'</button>').join(''))+'<p id="feedback" aria-live="polite">'+(n!==2&&sel!==null?d.options[sel][1]:'')+'</p><div class="row"><button id="backStep" class="link">'+(n?'← Quay lại':'← Trang chính')+'</button><button id="continue" class="btn" '+(sel===null?'disabled':'')+'>'+(n===3?'Xem tổng kết':'Tiếp tục')+' →</button></div></section>';
all('.option').forEach((b,i)=>b.onclick=()=>{state.choices[n]=i;all('.option').forEach(a=>a.setAttribute('aria-pressed',a===b));$('#feedback').textContent=d.options[i][1];$('#continue').disabled=false;save()});
if(n===2){all('.sliders input').forEach((el,i)=>el.oninput=()=>{state.points[i]=Math.min(+el.value,100-total()+state.points[i]);if(!total())state.choices[2]=null;update()});$('#equal').onclick=()=>{state.points=[25,25,25,25];update()};update()}
$('#continue').onclick=()=>{if(n===2)state.choices[2]=1;go(n+1)};$('#backStep').onclick=()=>n?go(n-1):location.href='index.html'}
function result(){
let list=parts.map((v,i)=>i===2?[names.map((s,j)=>s+' '+state.points[j]).join(' · ')+' · Dự phòng '+(100-total()),note()]:[v.options[state.choices[i]][0],v.options[state.choices[i]][2]]);
$('#stage').innerHTML='<section class="summary"><div class="kicker blue">Tổng kết hành trình</div><h2>Bước tiếp theo của bạn</h2>'+list.map(([a,b],i)=>'<article><b>'+parts[i].title+'</b><div><strong>'+a+'</strong><p>'+b+'</p></div><button class="link" data-film="'+parts[i].t+'">▶︎ '+time(parts[i].t)+'</button></article>').join('')+'<div class="actions"><button class="btn" id="download">Lưu kế hoạch ↓</button><button class="link" data-film="0">Xem toàn bộ phóng sự ↗︎</button></div></section>';
$('#download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFFBEYOND THE IDEA\nKế hoạch thử nghiệm của tôi\n\n'+list.map(([a,b],i)=>parts[i].title+'\n'+a+'\n'+b).join('\n\n')+'\n\nPhóng sự Khởi nghiệp thời AI\n'+fb],{type:'text/plain;charset=utf-8'}));a.download='Ke-hoach-thu-nghiem.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}
$('#reset').onclick=()=>{if(confirm('Xóa các lựa chọn và bắt đầu lại từ đầu?')){state=initial();go(0)}};render()
