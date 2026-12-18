/* 経営の惑星 会员系统预版本（不上线，本地演示）
正式版：激活码存 Supabase 服务端核销，绝不进公开前端；
会员状态存 profiles.progress.__member，云同步接口见 saveMember() 预留。 */
(function(){
"use strict";
const FREE=["戦略","組織","市場"];
const LOCKED={
"高階理論":{cards:154,qs:218,text:"差异化的新理论，趣味与实用兼备。提高笔试丰富度与竞争力，应对名校偏题难题，练出超绝「杂写力」。"},
"発展理論":{cards:376,qs:471,text:"经营史、MOT、人事、流通、国际经营。许多学校单独设板块出题，主流板块太难时，换这里写，降低无从下笔的风险。"},
"補足理論":{cards:125,qs:180,text:"战略、组织、市场的补足理论合集，专补主流教材的盲区。别人没学过的理论，就是你的答题亮点。"},
"文献・統計":{cards:99,qs:202,text:"研究计划书与论文阅读的底层能力：假设模型、统计检验、文献读解。面试被问研究方法时，底气从这里来。"}};
/* 预版本演示码（正式版服务端核销） */
const DEMO_CODES={
"KEIEI-N4JB-KQQY":{t:"month",d:30},"KEIEI-JN61-3AKG":{t:"month",d:30},"KEIEI-8KJ1-VHTF":{t:"month",d:30},"KEIEI-BV70-NLV9":{t:"month",d:30},"KEIEI-NM1E-AFPZ":{t:"month",d:30},
"KEIEI-AKV6-3YG7":{t:"early",d:90},"KEIEI-0XR4-J8NW":{t:"early",d:90},"KEIEI-C78Z-XZMI":{t:"early",d:90},"KEIEI-QV8Z-SP7S":{t:"early",d:90},"KEIEI-IEOC-ABKD":{t:"early",d:90},
"KEIEI-R37L-4ZH6":{t:"referral1m",d:30},"KEIEI-7V02-HONC":{t:"referral1m",d:30},"KEIEI-ED4L-WZ1P":{t:"referral1m",d:30},"KEIEI-I1VH-EK4X":{t:"referral1m",d:30},"KEIEI-3PEF-ADCQ":{t:"referral1m",d:30},
"KEIEI-W65S-0UE7":{t:"permanent",d:0},"KEIEI-HPS4-VOOC":{t:"permanent",d:0},"KEIEI-OV32-VBV0":{t:"permanent",d:0},"KEIEI-VZDX-UJ76":{t:"permanent",d:0},"KEIEI-TVY2-TL7R":{t:"permanent",d:0}};
/* 指定永久会员名单配置位（正式版由开发者指定账户直接设置，无标识） */
const PERMANENT_ACCOUNTS=[];
const KEY="keieiMemberPreview",MAIL_KEY="keieiInboxPreview",USED_KEY="keieiUsedCodesPreview";
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
/* __member 结构：{plan,expiresAt(0=永久),earlyBirdLock,source,updatedAt} */
function member(){return load(KEY,null)}
function isMember(){const m=member();return!!(m&&(m.expiresAt===0||m.expiresAt>Date.now()))}
function isGuest(){try{return!!(window.visitor||(window.parent&&window.parent.visitor)||(window.parent&&window.parent.parent&&window.parent.parent.visitor))}catch(e){return false}}
function saveMember(m){save(KEY,m);
/* 云同步预留：正式版 bridge.savePrefs({__member:m}) -> profiles.progress.__member */
try{const b=(window.parent&&window.parent.spaceAPI)||window.bridge;if(b&&b.savePrefs&&!isGuest())b.savePrefs({__member:m})}catch(e){}}
function fmtDate(ts){const d=new Date(ts);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function daysLeft(){const m=member();if(!m||m.expiresAt===0)return null;return Math.ceil((m.expiresAt-Date.now())/864e5)}
function inbox(){let box=load(MAIL_KEY,null);
if(!box){box=[{id:"welcome",title:"新功能说明书",body:"会员系统预版本：战略、组织、市场免费学习刷题；开通会员解锁全部板块、背诵双模式、错题集与定制化数据报告。",at:Date.now(),read:false}];save(MAIL_KEY,box)}
return box}
function pushMail(title,body){const box=inbox();box.unshift({id:"m"+Date.now(),title,body,at:Date.now(),read:false});save(MAIL_KEY,box)}
function unread(){return inbox().filter(x=>!x.read).length}
function overlay(html){closeOverlay();const o=document.createElement("div");o.className="mOverlay";o.id="mOverlay";
o.innerHTML='<div class="mSheet"><button class="mClose" aria-label="关闭">×</button>'+html+"</div>";
o.querySelector(".mClose").onclick=closeOverlay;o.addEventListener("click",e=>{if(e.target===o)closeOverlay()});
document.body.append(o);return o}
function closeOverlay(){const o=document.getElementById("mOverlay");if(o)o.remove()}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function copyText(t,btn){const done=()=>{if(btn){const old=btn.textContent;btn.textContent="已复制 ✓";setTimeout(()=>btn.textContent=old,1600)}};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done).catch(()=>fallbackCopy(t,done));else fallbackCopy(t,done)}
function fallbackCopy(t,done){const ta=document.createElement("textarea");ta.value=t;document.body.append(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove();done()}
function lockCardHTML(sec){const L=LOCKED[sec];if(!L)return "";
return '<div class="mLock"><div class="mHead"><b>🔒 '+sec+'</b><span class="cnt">'+L.cards+"张卡 · "+L.qs+'题</span></div><p>'+L.text+'</p><button class="mBtn" onclick="MemberSys.openMember()">开通会员，解锁全部板块</button></div>'}
function gateSection(sec){if(FREE.includes(sec)||isMember())return true;overlay("<h3>"+sec+"</h3>"+lockCardHTML(sec));return false}
function gateFeature(name){if(isMember())return true;
overlay("<h3>"+name+"</h3><div class='mCard'><p style='font-size:13px;color:#c7d5ea;line-height:1.8;margin:0'>「"+name+"」是会员功能。开通会员解锁全部板块、背诵双模式、错题集与定制化数据报告。</p></div><button class='mBtn' style='margin-top:12px' onclick='MemberSys.openMember()'>开通会员</button>");return false}
/* 游客每日限量：刷题80/学卡30，sessionStorage计数 */
function guestCount(kind){const today=new Date().toDateString();let s={};try{s=JSON.parse(sessionStorage.getItem("keieiGuestDaily")||"{}")}catch(e){}
if(s.day!==today)s={day:today,quiz:0,card:0};return s}
function guestUse(kind){if(!isGuest())return true;const s=guestCount(kind);const limit=kind==="quiz"?80:30;
if(s[kind]>=limit){overlay("<h3>今日游客额度已用完</h3><div class='mCard'><p style='font-size:13px;color:#c7d5ea;line-height:1.8;margin:0'>游客每天可刷题80题、学卡30张。注册登录后不限量，进度云端保存、换手机不丢。</p></div><button class='mBtn' style='margin-top:12px' id='mLoginBtn'>邮箱登录 / 注册</button>");
const b=document.getElementById("mLoginBtn");if(b)b.onclick=()=>{try{const br=(window.parent&&window.parent.spaceAPI)||window.bridge;if(br&&br.classic)br.classic("login")}catch(e){}};return false}
s[kind]++;try{sessionStorage.setItem("keieiGuestDaily",JSON.stringify(s))}catch(e){}return true}
function redeem(code){code=String(code||"").trim().toUpperCase();const info=DEMO_CODES[code];
if(!info)return {ok:false,msg:"激活码无效，请检查后重试。"};
const used=load(USED_KEY,[]);if(used.includes(code))return {ok:false,msg:"该激活码已使用。"};
used.push(code);save(USED_KEY,used);
const prev=member();const wasMember=isMember();
let expiresAt=0;
if(info.t!=="permanent"){const base=prev&&prev.expiresAt>Date.now()?prev.expiresAt:Date.now();expiresAt=base+info.d*864e5}
const m={plan:info.t,expiresAt,earlyBirdLock:!!(prev&&prev.earlyBirdLock)||info.t==="early",source:code,updatedAt:Date.now()};
saveMember(m);
const label={month:"月卡30天",early:"早鸟考季卡90天",referral1m:"拉新1个月会员",permanent:"永久会员"}[info.t];
pushMail(wasMember?"续费成功":"会员开通成功",label+"已生效。"+(expiresAt?"到期日："+fmtDate(expiresAt)+"。":"永久有效。")+(m.earlyBirdLock?"早鸟续费价锁定 ¥29.9。":""));
return {ok:true,msg:(wasMember?"续费成功！":"开通成功！")+label+(expiresAt?"，到期日 "+fmtDate(expiresAt):"，永久有效")+"。"}}
function openMember(){const m=member();const active=isMember();
const status=active?'<div class="mBanner">👑 会员生效中'+(m.expiresAt===0?" · 永久会员":" · 到期日 "+fmtDate(m.expiresAt)+"（剩"+daysLeft()+"天）")+(m.earlyBirdLock?" · 早鸟续费永久 ¥29.9":"")+"</div>":"";
const rows=[["🪐","全板块解锁","高階理論・発展理論・補足理論・文献統計 四大板块刷题与知识卡全部开放"],
["🎙️","背诵模式","全部板块遮盖背诵与有声提问双模式自查"],
["📕","错题集","错题收录、解析查看与重练"],
["📊","定制化数据报告","各板块正确率、薄弱知识点定位、学习进度与复习建议"],
["👑","专属权益","会员标识、新功能优先体验、自主上传头像"],
["🌊","未来星球","海の惑星、天空の城，会员上线即享"]];
overlay("<h3>开通会员</h3>"+status+
'<div class="mCard"><div style="display:flex;align-items:center;gap:8px"><span class="mBadge">MEMBER</span><b class="mGold">会员权益</b></div>'+
rows.map(r=>'<div class="mRow"><div class="mIco">'+r[0]+'</div><div><b>'+r[1]+"</b><div>"+r[2]+"</div></div></div>").join("")+"</div>"+
'<div class="mPrices"><div class="mPrice">免费版<br><b>¥0</b><small>战略·组织·市场<br>学习刷题</small></div>'+
'<div class="mPrice">月卡30天<br><b>¥29.9</b><small>全部解锁</small></div>'+
'<div class="mPrice hot">早鸟考季卡90天<br><b class="mGold">¥29.9</b> <span class="mStrike">¥79</span><small>前100名·续费永久29.9</small></div></div>'+
'<div class="mCard" style="text-align:center;font-size:13px">加开发者微信 <b>TSlinzx</b> 付款开通'+
'<img class="mQr" src="assets/wechat-qr.jpg" alt="开发者微信二维码">'+
'<div class="mFlex"><input class="mInput" id="mCode" placeholder="输入激活码"><button class="mBtn" id="mRedeem">激活</button></div>'+
'<div class="mSmall" id="mRedeemMsg"></div></div>');
document.getElementById("mRedeem").onclick=()=>{const r=redeem(document.getElementById("mCode").value);
document.getElementById("mRedeemMsg").textContent=r.msg;if(r.ok)setTimeout(openMember,900)}}
const MOMENTS="备考经营学挖到一个宝藏网站「経営の惑星」🌲刷题答对就种树，森林越学越茂盛；知识卡按框架整理好，背诵还有有声提问。战略、组织、市场免费学，排行榜还能和同学比进度。考经营学的同学可以试试，链接放评论区。";
const XHS="文案灵感：\u3010上瘾的点\u3011+\u3010功能\u3011+\u3010感想\u3011+\u3010推荐\u3011。\n必须带标签：#经营学 #经营学大学院 #日本经营学 #日本经营学大学院 #日本考学 #日本大学院";
function openReferral(){overlay("<h3>免费得会员</h3><p style='text-align:center;color:#8fa6c4;font-size:12px'>分享你的真实体验，截图发开发者审核</p>"+
'<div class="mCard"><div class="mHead"><b>📱 朋友圈</b><span class="mBadge">得1个月会员</span></div>'+
'<div class="mCopy">'+esc(MOMENTS)+'</div><button class="mBtn" id="mCopyMoments">复制文案</button>'+
'<div class="mSmall">不分组发布，必须带程序使用截图。截图发开发者微信 TSlinzx 审核</div></div>'+
'<div class="mCard mRedCard"><div class="mHead"><b style="color:#ffd9e4">📕 小红书</b><span class="mBadge mRedBadge">得永久会员</span></div>'+
'<div class="mCopy">'+esc(XHS).replace(/\n/g,"<br>")+'</div><button class="mBtn red" id="mCopyXhs">复制文案</button>'+
'<div class="mSmall">必须带程序使用截图发布。截图发开发者微信 TSlinzx 审核</div></div>');
document.getElementById("mCopyMoments").onclick=e=>copyText(MOMENTS,e.target);
document.getElementById("mCopyXhs").onclick=e=>copyText(XHS,e.target)}
function openInbox(){const box=inbox();
overlay("<h3>信箱</h3>"+(box.length?box.map((x,i)=>'<div class="mMail '+(x.read?"":"unread")+'" data-i="'+i+'"><b>'+esc(x.title)+"</b><small>"+esc(x.body)+"</small><small>"+fmtDate(x.at)+"</small></div>").join(""):"<p class='mSmall'>暂无信件</p>"));
document.querySelectorAll(".mMail").forEach(el=>el.onclick=()=>{const b=inbox();b[+el.dataset.i].read=true;save(MAIL_KEY,b);openInbox()})}
/* ===== 定制化数据报告：【数据分析】【学习计划】双板块 ===== */
const PLAN_KEY="keieiPlanPreview",ARCH_KEY="keieiDailyArchivePreview";
const SECS=["戦略","組織","市場","高階理論","発展理論","補足理論","文献・統計"];
function quizState(){try{return JSON.parse(localStorage.getItem("keieiQuiz")||"{}")}catch(e){return{}}}
function studyState(){const q=quizState();if(q.__study)return q.__study;
try{const k=Object.keys(localStorage).find(x=>x.startsWith("planet-study-v1"));if(k)return JSON.parse(localStorage.getItem(k)||"{}")}catch(e){}return{}}
function dayStr(t){const d=new Date(t||Date.now());return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function snapshot(){const q=quizState(),st=studyState();
return{day:dayStr(),total:q.total||0,right:q.right||0,seen:Object.keys(q.seen||{}).length,
learned:(st.learned||[]).length,mastered:(st.mastered||[]).length,
trees:((q.target&&q.target.trees)||[]).length+((q.rand&&q.rand.trees)||[]).length,
lamps:Math.floor(((st.learned||[]).length+(st.mastered||[]).length)/5)}}
function archive(){const a=load(ARCH_KEY,{});const s=snapshot();a[s.day]=s;save(ARCH_KEY,a);return a}
function streak(a){let n=0;const d=new Date();for(;;){const k=dayStr(d.getTime());const s=a[k];
if(!s||!(s.total||s.learned||s.mastered))break;n++;d.setDate(d.getDate()-1)}return n}
function weekAgoSnap(a){const d=new Date();d.setDate(d.getDate()-7);
for(let i=0;i<7;i++){const s=a[dayStr(d.getTime())];if(s)return s;d.setDate(d.getDate()+1)}return null}
function plan(){let p=load(PLAN_KEY,null);if(!p){const s=snapshot();
const perDay=Math.max(10,Math.min(60,Math.round((s.seen||30)/7)||30));
p={quiz:perDay,card:10,recite:5,wrong:5,days:[1,2,3,4,5],focus:[],exam:"",accGoal:80};save(PLAN_KEY,p)}return p}
function savePlan(p){save(PLAN_KEY,p);try{const b=(window.parent&&window.parent.spaceAPI)||window.bridge;
if(b&&b.savePrefs&&!isGuest())b.savePrefs({__plan:p})}catch(e){}}
function bar(pct,color){pct=Math.max(0,Math.min(100,Math.round(pct||0)));
return "<div class='mBar'><i style='width:"+pct+"%;background:"+(color||"#57a85a")+"'></i></div>"}
function weakTop(){const q=quizState();const groups={};
Object.values(q.wrong||{}).forEach(w=>{if(!w)return;const k=(w.l1||"")+"|"+(w.l2||"")+"|"+(w.kp||"");
(groups[k]=groups[k]||{sec:w.l1,sys:w.l2,kp:w.kp,wrong:0}).wrong++});
const stats=window.__memberStats||[];
return Object.values(groups).sort((a,b)=>b.wrong-a.wrong).slice(0,5).map(g=>{
const secStat=stats.find(s=>s.sec===g.sec)||{correct:0,total:0,kps:[]};
const k=(secStat.kps||[]).find(x=>x.sys===g.sys&&x.kp===g.kp)||{};
const seen=k.seen||g.wrong,right=k.right||0;
return Object.assign(g,{seen,right,pct:seen?Math.round(right/seen*100):0,
secPct:secStat.total?Math.round(secStat.correct/secStat.total*100):0,
cardNote:k.cardNote||""})})}
function analysisHTML(){const a=archive(),s=snapshot(),st=studyState(),q=quizState();
const stats=(window.__memberStats&&window.__memberStats.length)?window.__memberStats:SECS.map(sec=>({sec,correct:0,total:0}));
const tot=stats.reduce((x,r)=>x+r.total,0),cor=stats.reduce((x,r)=>x+r.correct,0);
const acc=tot?Math.round(cor/tot*100):0;
if(!tot&&!s.learned)return "<div class='mCard'><p style='font-size:13px;color:#c7d5ea;line-height:1.8;margin:0'>还没有学习数据。先去森星刷几道题、山星学几张卡，报告会自动生成你的正确率和薄弱点。</p></div>";
const wk=weekAgoSnap(a);
const trend=wk?("正确率 "+(wk.total?Math.round(wk.right/wk.total*100):0)+"%→"+acc+"% · 本周刷题 "+Math.max(0,s.total-wk.total)+"道 · 新学卡 "+Math.max(0,s.learned-wk.learned)+"张 · 种树 "+Math.max(0,s.trees-wk.trees)+"棵 · 点灯 "+Math.max(0,s.lamps-wk.lamps)+"盏"):"本周趋势从今天开始记录，7天后生成对比。";
let compare="同学对比：打开排行榜后生成。";
const board=window.__memberBoard;
if(board&&board.length>1){const mine=cor;
const beat=board.filter(r=>(r.total_correct||0)<mine).length;
const rank=board.slice().sort((x,y)=>(y.total_correct||0)-(x.total_correct||0)).findIndex(r=>r.self)+1;
compare="正确答对超过 "+Math.round(beat/board.length*100)+"% 的同学"+(rank>0?" · 答对量第 "+rank+" 名":"")}
const weak=weakTop();
const mastered=(st.mastered||[]).length,learned=(st.learned||[]).length,queue=(st.queue||[]).length;
const sorted=stats.filter(r=>r.total>0).slice().sort((x,y)=>(y.correct/y.total)-(x.correct/x.total));
const best=sorted[0],worst=sorted[sorted.length-1];
return "<div class='mGrid4'>"+
[[""+acc+"%","总正确率"],[""+tot,"已刷题"],[""+learned,"已学卡"],[""+streak(a)+"天","连续学习"]].map(x=>"<div class='mStat'><b>"+x[0]+"</b><small>"+x[1]+"</small></div>").join("")+"</div>"+
"<div class='mCard'><b class='mGold'>本周趋势</b><div class='mLine'>"+trend+"</div>"+
"<b class='mGold'>同学对比</b><div class='mLine'>"+compare+"</div></div>"+
"<div class='mCard'><b class='mGold'>各板块正确率</b>"+stats.map(r=>{const pct=r.total?Math.round(r.correct/r.total*100):0;
return "<div class='mLine'>"+r.sec+" <span class='mTag'>"+pct+"%（"+r.correct+"/"+r.total+"）</span>"+bar(pct,pct>=75?"#57a85a":pct>=60?"#e8b64c":"#ff5c7a")+"</div>"}).join("")+"</div>"+
"<div class='mCard'><b class='mGold'>薄弱知识点 TOP5</b>"+
(weak.length?weak.map((g,i)=>"<div class='mWeak'>"+(i+1)+". "+esc(g.sec)+" ＞ "+esc(g.sys||"")+(g.kp?"・"+esc(g.kp):"")+
"<div class='mTag'>做"+g.seen+"题错"+g.wrong+" · 正确率"+g.pct+"%"+(g.cardNote?" · "+esc(g.cardNote):"")+"</div>"+
"<button class='mBtn mMini' data-sec='"+esc(g.sec)+"'>去复习</button></div>").join(""):"<div class='mLine'>暂无错题，继续保持。</div>")+"</div>"+
"<div class='mCard'><b class='mGold'>掌握度地图</b><div class='mLine'>"+(window.__memberMastery?"已掌握体系 "+window.__memberMastery.done+"/"+window.__memberMastery.total+" · ":"")+"背诵完成 "+mastered+" 卡 · 仍模糊 "+queue+" 卡 · 已学 "+learned+" 卡</div>"+
(best?"<div class='mLine'>最强板块 "+best.sec+" "+Math.round(best.correct/best.total*100)+"%"+(worst&&worst!==best?" · 最弱板块 "+worst.sec+" "+Math.round(worst.correct/worst.total*100)+"%":"")+"</div>":"")+"</div>"}
function todayDone(){const a=archive(),s=snapshot();const d=new Date();d.setDate(d.getDate()-1);
const y=a[dayStr(d.getTime())];
if(!y)return{quiz:0,card:0,recite:0,wrong:0};
return{quiz:Math.max(0,s.total-y.total),card:Math.max(0,s.learned-y.learned),
recite:Math.max(0,s.mastered-y.mastered),wrong:0}}
function weekDone(){const a=archive(),s=snapshot();const d=new Date();
const dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow-1);
let base=null;for(let i=0;i<7;i++){const x=a[dayStr(d.getTime())];if(x){base=x;break}d.setDate(d.getDate()-1)}
if(!base)return{quiz:0,card:0,weekNo:1};
const first=Object.keys(a).sort()[0];
const weekNo=first?Math.max(1,Math.floor((Date.now()-new Date(first).getTime())/(7*864e5))+1):1;
return{quiz:Math.max(0,s.total-base.total),card:Math.max(0,s.learned-base.learned),weekNo}}
function planHTML(){const p=plan(),td=todayDone(),wd=weekDone(),s=snapshot();
const weak=weakTop();const focus=p.focus&&p.focus.length?p.focus.join("、"):(weak.length?weak[0].sec+" "+(weak[0].kp||weak[0].sys||""):"暂无薄弱点");
const totalQ=1877,remain=Math.max(0,totalQ-s.seen);
const weeks=p.quiz>0?Math.ceil(remain/(p.quiz*Math.max(1,p.days.length))):0;
const row=(label,done,goal)=>"<div class='mLine'>"+label+" <span class='mTag'>"+done+"/"+goal+(done>=goal?" ✓":"")+"</span>"+bar(goal?done/goal*100:0,done>=goal?"#57a85a":"#e8b64c")+"</div>";
let examLine="";
if(p.exam){const days=Math.ceil((new Date(p.exam).getTime()-Date.now())/864e5);
examLine="<div class='mLine'>考试倒计时 <b class='mGold'>"+days+"天</b> · 刷完全部题需每天 "+(days>0?Math.ceil(remain/days):remain)+" 道</div>"}
return "<div class='mCard'><div class='mHead'><b>📅 今日计划</b><span class='mTag'>周期：每天</span></div>"+
row("刷题",td.quiz,p.quiz)+row("学卡",td.card,p.card)+row("背诵",td.recite,p.recite)+row("错题重练",td.wrong,p.wrong)+
"<div class='mTag'>今日重点："+esc(focus)+"</div></div>"+
"<div class='mCard'><div class='mHead'><b>🗓️ 本周计划</b><span class='mTag'>周期：周一至周日 · 第"+wd.weekNo+"周</span></div>"+
row("刷题",wd.quiz,p.quiz*p.days.length)+row("学卡",wd.card,p.card*p.days.length)+
"<div class='mTag'>按当前速度，约"+weeks+"周刷完全部"+totalQ+"题</div>"+examLine+"</div>"+
"<div class='mCard'><b class='mGold'>⚙️ 计划设置</b>"+
"<div class='mLine'>每日目标 刷题 <input class='mNum' id='pQuiz' type='number' min='0' value='"+p.quiz+"'> 道 学卡 <input class='mNum' id='pCard' type='number' min='0' value='"+p.card+"'> 张 背诵 <input class='mNum' id='pRecite' type='number' min='0' value='"+p.recite+"'> 卡</div>"+
"<div class='mLine'>学习日 "+["一","二","三","四","五","六","日"].map((d,i)=>"<button class='mChip"+(p.days.includes(i+1)?" on":"")+"' data-day='"+(i+1)+"'>"+d+"</button>").join(" ")+"</div>"+
"<div class='mLine'>重点板块 "+SECS.map(sec=>"<button class='mChip"+(p.focus.includes(sec)?" on":"")+"' data-sec='"+sec+"'>"+sec+"</button>").join(" ")+"</div>"+
"<div class='mTag'>不选重点板块则自动按薄弱点排</div>"+
"<div class='mLine'>考试日期 <input class='mNum' style='width:130px' id='pExam' type='date' value='"+(p.exam||"")+"'></div>"+
"<button class='mBtn' id='pSave' style='margin-top:10px'>保存计划</button>"+
"<div class='mTag'>设置存账号，换设备同步；完成记录按日存档</div></div>"}
function bindPlan(){const p=plan();
document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{const d=+b.dataset.day;
p.days=p.days.includes(d)?p.days.filter(x=>x!==d):p.days.concat(d).sort();b.classList.toggle("on")});
document.querySelectorAll("[data-sec].mChip").forEach(b=>b.onclick=()=>{const s=b.dataset.sec;
p.focus=p.focus.includes(s)?p.focus.filter(x=>x!==s):p.focus.concat(s);b.classList.toggle("on")});
const sv=document.getElementById("pSave");if(sv)sv.onclick=()=>{
p.quiz=Math.max(0,+document.getElementById("pQuiz").value||0);
p.card=Math.max(0,+document.getElementById("pCard").value||0);
p.recite=Math.max(0,+document.getElementById("pRecite").value||0);
p.exam=document.getElementById("pExam").value;savePlan(p);openReport(null,"plan")}}
function bindWeak(){document.querySelectorAll(".mWeak [data-sec]").forEach(b=>b.onclick=()=>{
closeOverlay();try{if(window.learn)window.learn()}catch(e){}
try{const f=document.getElementById("book");if(f&&f.contentWindow&&f.contentWindow.renderTree)f.contentWindow.renderTree()}catch(e){}})}
function openReport(stats,tab){if(!gateFeature("定制化数据报告"))return;archive();
tab=tab||"analysis";
overlay("<h3>📊 定制化数据报告</h3>"+
"<div class='mTabs'><button class='mTab"+(tab==="analysis"?" on":"")+"' id='tabAnalysis'>数据分析</button>"+
"<button class='mTab"+(tab==="plan"?" on":"")+"' id='tabPlan'>学习计划</button></div>"+
(tab==="analysis"?analysisHTML():planHTML()));
document.getElementById("tabAnalysis").onclick=()=>openReport(null,"analysis");
document.getElementById("tabPlan").onclick=()=>openReport(null,"plan");
if(tab==="plan")bindPlan();else bindWeak()}
function expiryBannerHTML(){const m=member();if(!m||m.expiresAt===0)return "";const d=daysLeft();
if(d===null||d>7||d<0)return "";
return '<div class="mBanner">⏰ 会员还有 '+d+' 天到期（'+fmtDate(m.expiresAt)+'），加开发者微信 TSlinzx 续费'+(m.earlyBirdLock?"，早鸟价 ¥29.9":"")+' <button class="mBtn" style="width:auto;padding:5px 12px;margin-left:6px" onclick="MemberSys.openMember()">续费</button></div>'}
function entriesHTML(){const n=unread();
return expiryBannerHTML()+'<div class="mEntry"><button onclick="MemberSys.openMember()">👑 '+(isMember()?"会员中心":"开通会员")+'</button>'+
'<button onclick="MemberSys.openReferral()">🎁 免费得会员</button>'+
'<button onclick="MemberSys.openInbox()">✉️ 信箱'+(n?'<span class="mDot">'+n+"</span>":"")+"</button>"+
'<button onclick="MemberSys.openReport(window.__memberStats)">📊 数据报告</button></div>'}
(function(){const m=member();if(m&&m.expiresAt&&daysLeft()!==null&&daysLeft()<=7&&daysLeft()>=0){const box=inbox();if(!box.some(x=>x.id==='expiry-'+m.expiresAt))pushMail('到期提醒','会员还有 '+daysLeft()+' 天到期（'+fmtDate(m.expiresAt)+'），加开发者微信 TSlinzx 续费。')}})();
document.addEventListener('DOMContentLoaded',()=>{const t=document.createElement('div');t.textContent='预版本 · 未上线';t.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99989;background:#e8b64c;color:#3a2c10;font:700 11px system-ui;border-radius:99px;padding:3px 10px;pointer-events:none';document.body.append(t)});
window.MemberSys={FREE,LOCKED,isMember,isGuest,gateSection,gateFeature,guestUse,lockCardHTML,openMember,openReferral,openInbox,openReport,redeem,entriesHTML,expiryBannerHTML,member,unread,closeOverlay};
})();
