(function(){
'use strict';
const A=window.AgentCenter, $=id=>document.getElementById(id), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const HISTORY_KEY='aac-v10-history',PROJECT_KEY='aac-v10-projects',MAX_HISTORY=80;
let mode='AUTO',agent='00',team=['01','02'],history=[],projects={},activeId=null,page='work';
const read=(key,fallback)=>{try{const v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v);}catch{return fallback;}};
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function notify(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function record(x){if(!x||typeof x!=='object'||typeof x.id!=='string'||!x.id||x.id.length>100||typeof x.task!=='string'||!x.task.trim())return null;const t=new Date(x.updated);return {...A.normalize(x),id:x.id,updated:Number.isNaN(t.getTime())?new Date().toISOString():t.toISOString()};}
function cleanRecords(list){if(!Array.isArray(list))return [];const byId=new Map();for(const item of list.map(record).filter(Boolean)){if(!byId.has(item.id)||item.updated>byId.get(item.id).updated)byId.set(item.id,item);}return Array.from(byId.values()).sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,MAX_HISTORY);}
history=cleanRecords(read(HISTORY_KEY,[]));
const stored=read(PROJECT_KEY,{});if(stored&&typeof stored==='object')for(const key of ['default',...A.agents.map(a=>a.id)]){const v=A.projectUrl(stored[key]);if(v)projects[key]=v;}
if(!projects.default){try{const old=A.projectUrl(localStorage.getItem('project'));if(old)projects.default=old;}catch{}}
function getState(){return A.normalize({mode,agent,team,task:$('task').value,context:$('context').value,format:$('format').value,review:$('review').checked,result:$('result').value});}
function setState(obj){const s=A.normalize(obj);mode=s.mode;agent=s.agent;team=s.team; $('task').value=s.task;$('context').value=s.context;$('format').value=s.format;$('review').checked=s.review;$('result').value=s.result;render();}
function displayPage(name){page=name;document.querySelectorAll('.page').forEach(s=>s.hidden=s.id!==name);document.querySelectorAll('.tab').forEach(b=>{const yes=b.dataset.page===name;b.classList.toggle('active',yes);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});if(name==='history')renderHistory();if(name==='settings')renderProject();notify('');window.scrollTo({top:0,behavior:'instant'});}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>displayPage(b.dataset.page)));
for(const f of A.formats){const option=el('option',f);option.value=f;$('format').append(option);}
for(const m of A.modes){const b=el('button',A.modeLabels[m]);b.type='button';b.dataset.mode=m;b.addEventListener('click',()=>{mode=m;if(m==='SINGLE'&&['00','07'].includes(agent))agent='01';if(m==='REVIEW')agent='07';if(m==='AUTO')agent='00';render();});$('modes').append(b);}
const helps={AUTO:'Điều phối chọn chuyên môn phù hợp trong ChatGPT.',SINGLE:'Chỉ sử dụng vai trò Agent được chọn.',TEAM:'Chọn ít nhất hai Agent để phối hợp trong cùng cuộc trò chuyện.',REVIEW:'Rà soát sản phẩm theo yêu cầu và tài liệu đã cung cấp.'};
function render(){
 document.querySelectorAll('#modes button').forEach(b=>{const yes=b.dataset.mode===mode;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes));});
 $('modeHelp').textContent=helps[mode];$('roleHeading').textContent=mode==='TEAM'?'Chọn Agent phối hợp':'Danh sách Agent';
 $('roles').replaceChildren();for(const a of A.agents){const b=el('button',undefined,'agent');b.type='button';b.dataset.agent=a.id;const icon=el('span',a.icon,'agent-icon');icon.setAttribute('aria-hidden','true');const t=el('span');t.append(el('span',a.name,'agent-name'),el('span',a.short,'agent-short'));b.append(icon,t);
 const selected=mode==='TEAM'?team.includes(a.id)||a.id==='00'||(a.id==='07'&&$('review').checked):mode==='AUTO'?a.id==='00':mode==='REVIEW'?a.id==='07':agent===a.id;
 b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));b.disabled=mode==='TEAM'&&['00','07'].includes(a.id);
 b.addEventListener('click',()=>{if(mode==='TEAM'){team=team.includes(a.id)?team.filter(x=>x!==a.id):[...team,a.id];agent=a.id;}else{agent=a.id;mode=a.id==='00'?'AUTO':a.id==='07'?'REVIEW':'SINGLE';}render();});$('roles').append(b);}
 const a=A.getAgent(mode==='AUTO'?'00':mode==='REVIEW'?'07':agent);
 $('roleDetail').replaceChildren(el('strong',mode==='TEAM'?'Đã chọn: '+team.map(x=>A.getAgent(x).name).join(', '):a.name+': '),document.createTextNode(mode==='TEAM'?'':a.output));
 $('templates').replaceChildren();for(const [label,content] of a.examples){const b=el('button',label);b.type='button';b.addEventListener('click',()=>{if($('task').value.trim()&&!confirm('Thay nội dung yêu cầu hiện tại bằng mẫu?'))return;$('task').value=content;refresh();$('task').focus();});$('templates').append(b);}
 $('review').disabled=mode==='REVIEW';if(mode==='REVIEW')$('review').checked=true;refresh();
}
function refresh(){const s=getState(),err=A.validate(s);$('preview').value=err?'':A.buildPrompt(s);$('copy').disabled=!!err;$('saveTask').disabled=!!err;$('saveResult').disabled=!!err||!s.result.trim();$('copyReview').disabled=!!err||!s.result.trim();$('downloadResult').disabled=!s.result.trim();
 const key=s.mode==='SINGLE'?s.agent:s.mode==='REVIEW'?'07':'default';const link=projects[key]||projects.default||'https://chatgpt.com/';$('chat').href=link;$('chat').textContent=link==='https://chatgpt.com/'?'2. Mở ChatGPT':'2. Mở dự án ChatGPT';}
for(const id of ['task','context','format','result'])$(id).addEventListener('input',refresh);
$('review').addEventListener('change',render);
async function copy(value,ok,review=false){try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw Error('clipboard');await navigator.clipboard.writeText(value);notify(ok);}
 catch{ $('previewDetails').open=true;$('preview').value=value;$('preview').focus();$('preview').select();let copied=false;try{copied=document.execCommand('copy');}catch{}notify(copied?ok:'Không thể sao chép tự động. Câu lệnh đã được chọn; hãy sao chép thủ công.',!copied);}}
$('copy').addEventListener('click',()=>{try{copy(A.buildPrompt(getState()),'Đã sao chép. Mở ChatGPT hoặc dự án, dán câu lệnh và gửi.');}catch(e){notify(e.message,true);}});
$('copyReview').addEventListener('click',()=>{try{copy(A.buildReview(getState()),'Đã sao chép câu lệnh kiểm định. Dán vào ChatGPT để kiểm tra kết quả.',true);}catch(e){notify(e.message,true);}});
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('downloadResult').addEventListener('click',()=>download('ket-qua-ai-agent.md',$('result').value,'text/markdown;charset=utf-8'));
$('downloadGuide').addEventListener('click',()=>download('huong-dan-8-agent.md','# AI AGENT CENTER\nMô phỏng nhiều vai trò trong một cuộc trò chuyện. Không phải Agent độc lập.\n\n'+A.agents.map(a=>'## '+a.id+'. '+a.name+'\nVai trò: '+a.role+'\nĐầu ra: '+a.output+'\nKiểm tra: '+a.check).join('\n\n')+'\n\nQuy tắc: Hỏi khi thiếu dữ liệu; không bịa nguồn; sử dụng tiếng Việt, không gửi dữ liệu nhạy cảm, không tự thao tác hệ thống bên ngoài.','text/markdown;charset=utf-8'));
function saveHistory(next){if(!write(HISTORY_KEY,next)){notify('Không lưu được trên thiết bị. Hãy tải kết quả hoặc sao chép thủ công.',true);return false;}history=next;return true;}
function saveCurrent(){const s=getState(),err=A.validate(s);if(err){notify(err,true);return;}const id=activeId||((globalThis.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));const item={...s,id,updated:new Date().toISOString()};if(saveHistory([item,...history.filter(x=>x.id!==id)].slice(0,MAX_HISTORY))){activeId=id;notify('Đã lưu công việc trên thiết bị.');}}
$('saveTask').onclick=saveCurrent;$('saveResult').onclick=saveCurrent;
$('clearTask').onclick=()=>{if(($('task').value||$('context').value||$('result').value)&&!confirm('Bắt đầu yêu cầu mới? Dữ liệu chưa lưu sẽ không được giữ.'))return;activeId=null;setState({mode:'AUTO',agent:'00',team:['01','02'],review:true});notify('Đã tạo yêu cầu mới.');$('task').focus();};
function renderHistory(){const q=$('searchHistory').value.toLowerCase().trim(),list=$('historyList');list.replaceChildren();const matches=history.filter(x=>(x.task+' '+A.getAgent(x.agent).name+' '+A.modeLabels[x.mode]).toLowerCase().includes(q));$('deleteAll').disabled=!history.length;$('exportHistory').disabled=!history.length;if(!matches.length){list.append(el('p',q?'Không tìm thấy công việc.':'Chưa có công việc đã lưu.','muted'));return;}
 for(const x of matches){const item=el('article',undefined,'history-item');item.append(el('h3',x.task.length>120?x.task.slice(0,120)+'…':x.task));const stamp=new Date(x.updated).toLocaleString('vi-VN');item.append(el('p',A.modeLabels[x.mode]+' · '+A.getAgent(x.agent).name+' · '+stamp+' · '+(x.result?'Có kết quả':'Chưa có kết quả')));const actions=el('div',undefined,'actions');const open=el('button','Mở lại'),del=el('button','Xóa','danger');open.onclick=()=>{if((activeId!==x.id)&&($('task').value||$('result').value)&&!confirm('Mở công việc đã lưu? Nội dung chưa lưu hiện tại sẽ bị thay thế.'))return;activeId=x.id;setState(x);displayPage('work');notify('Đã mở công việc đã lưu.');};del.onclick=()=>{if(confirm('Xóa công việc này?')&&saveHistory(history.filter(y=>y.id!==x.id))){if(activeId===x.id)activeId=null;renderHistory();notify('Đã xóa.');}};actions.append(open,del);item.append(actions);list.append(item);}
}
$('searchHistory').oninput=renderHistory;
$('deleteAll').onclick=()=>{if(confirm('Xóa toàn bộ lịch sử trên thiết bị?')&&saveHistory([])){activeId=null;renderHistory();notify('Đã xóa lịch sử.');}};
$('exportHistory').onclick=()=>download('ai-agent-center-backup.json',JSON.stringify({version:10,records:history},null,2),'application/json;charset=utf-8');
$('importHistory').onclick=()=>$('historyFile').click();
$('historyFile').onchange=async()=>{const input=$('historyFile'),file=input.files[0];if(!file)return;try{if(file.size>6*1024*1024)throw Error('Tệp quá lớn (tối đa 6 MB).');const data=JSON.parse(await file.text());if(data.version!==10||!Array.isArray(data.records)||data.records.some(x=>!record(x)))throw Error('Tệp sao lưu không hợp lệ.');const combined=cleanRecords([...history,...data.records]);if(confirm('Gộp lịch sử từ tệp sao lưu? Chỉ giữ tối đa 80 công việc mới nhất.')&&saveHistory(combined)){renderHistory();notify('Đã khôi phục lịch sử.');}}catch(e){notify(e.message,true);}finally{input.value='';}};
function addOption(value,label){const o=el('option',label);o.value=value;$('projectAgent').append(o);}
addOption('default','Mặc định (Tự động / Phối hợp)');for(const a of A.agents.filter(a=>a.id!=='00'))addOption(a.id,a.name);
function renderProject(){$('project').value=projects[$('projectAgent').value]||'';}
$('projectAgent').onchange=renderProject;
function saveProject(reset=false){const key=$('projectAgent').value,checked=reset?'':A.projectUrl($('project').value);if(checked===null){notify('Chỉ sử dụng liên kết HTTPS từ chatgpt.com.',true);return;}const updated={...projects};if(checked)updated[key]=checked;else delete updated[key];if(!write(PROJECT_KEY,updated)){notify('Không lưu được liên kết trên thiết bị.',true);return;}projects=updated;if(key==='default'){try{localStorage.removeItem('project');}catch{}}renderProject();refresh();notify(checked?'Đã lưu liên kết.':'Đã bỏ liên kết.');}
$('saveProject').onclick=()=>saveProject();$('resetProject').onclick=()=>saveProject(true);
render();renderHistory();renderProject();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
