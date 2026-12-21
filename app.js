const KEY="sunbreak-tracker-v1";
const $=id=>document.getElementById(id);
const today=new Date(); $("date").value=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
let data={hunts:[],goals:[]};
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&Array.isArray(saved.hunts)&&Array.isArray(saved.goals))data=saved}catch{}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function kills(name){return data.hunts.filter(h=>h.monster.toLocaleLowerCase()===name.toLocaleLowerCase()).reduce((n,h)=>n+h.quantity,0)}
function render(){
$("total").textContent=data.hunts.reduce((n,h)=>n+h.quantity,0);
$("count").textContent=data.hunts.length;
$("goals").innerHTML=data.goals.length?data.goals.map((g,i)=>{let n=kills(g.monster),p=Math.min(100,n/g.target*100);return `<article class="item"><div class="itemtop"><b>${esc(g.monster)}</b><span class="pill">${Math.min(n,g.target)} / ${g.target}</span></div><div class="progress"><div style="width:${p}%"></div></div><div class="itemtop"><small>${n>=g.target?"Meta concluída!":Math.round(p)+"% concluído"}</small><button class="danger" data-del-goal="${i}">Excluir</button></div></article>`}).join(""):'<div class="empty">Nenhuma meta cadastrada.</div>';
$("history").innerHTML=data.hunts.length?data.hunts.map((h,i)=>`<article class="item"><div class="itemtop"><b>${esc(h.monster)}</b><span class="pill">+${h.quantity}</span></div><small>${esc(h.date)} · ${esc(h.weapon)}</small>${h.notes?`<p>${esc(h.notes)}</p>`:""}<div class="actions"><button class="danger" data-del-hunt="${i}">Excluir registro</button></div></article>`).join(""):'<div class="empty">Nenhuma caçada registrada. Sua jornada começa aqui!</div>';
}
$("huntForm").addEventListener("submit",e=>{e.preventDefault();let q=Number($("quantity").value);if(!Number.isInteger(q)||q<1)return;data.hunts.unshift({monster:$("monster").value.trim(),quantity:q,date:$("date").value,weapon:$("weapon").value,notes:$("notes").value.trim()});$("monster").value="";$("quantity").value=1;$("notes").value="";save()});
$("goalForm").addEventListener("submit",e=>{e.preventDefault();let target=Number($("goalTarget").value),monster=$("goalMonster").value.trim();if(!monster||!Number.isInteger(target)||target<1)return;data.goals.push({monster,target});$("goalMonster").value="";$("goalTarget").value=10;save()});
document.addEventListener("click",e=>{let h=e.target.dataset.delHunt,g=e.target.dataset.delGoal;if(h!==undefined&&confirm("Excluir este registro?")){data.hunts.splice(Number(h),1);save()}if(g!==undefined&&confirm("Excluir esta meta?")){data.goals.splice(Number(g),1);save()}});
$("export").onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sunbreak-tracker-backup.json";a.click();URL.revokeObjectURL(url)};
$("importFile").addEventListener("change",async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.hunts)||!Array.isArray(d.goals))throw Error();if(confirm("Importar este backup? Os dados atuais serão substituídos.")){data=d;save();alert("Backup importado!")}}catch{alert("Arquivo de backup inválido.")}e.target.value=""});
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();