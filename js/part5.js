function renderEmergency(root){
  const inc=INCIDENTS[state.inc];
  const subTitle = inc.lv.includes('Ⅰ')?'b-red':inc.lv.includes('Ⅱ')?'b-orange':'b-amber';
  root.innerHTML=`
  <div class="card">
    <div class="card-h"><div class="card-title">选择突发事件类型</div><div class="card-note">AI 已内置 6 类典型城轨应急预案</div></div>
    <div class="inc-grid">
      ${Object.keys(INCIDENTS).map(k=>`<div class="inc-card ${state.inc===k?'on':''}" data-inc="${k}"><b>${INCIDENTS[k].name}</b><span>${INCIDENTS[k].desc}</span></div>`).join('')}
    </div>
  </div>

  <div class="grid mt16" style="grid-template-columns:1.15fr 1fr">
    <div class="card">
      <div class="card-h"><div class="card-title">AI 生成处置流程 · ${inc.name}</div><span class="badge ${subTitle}">${inc.lv}</span></div>
      <div class="timeline" id="tl">
        ${inc.steps.map((s,i)=>`<div class="tl-item" data-i="${i}"><div class="tl-dot"></div><div class="tl-time">${s.t}</div><div class="tl-body"><input type="checkbox" class="tl-chk" data-i="${i}" style="accent-color:#22d3ee;margin-right:6px"><span>${s.a}</span><span class="tl-role">${s.role}</span></div></div>`).join('')}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="card">
        <div class="card-h"><div class="card-title">应急联动部门</div></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${inc.depts.map(d=>`<span class="badge b-blue" style="font-size:12.5px;padding:5px 12px">${d}</span>`).join('')}</div>
        <div class="kv mt16" style="border-bottom:none;padding-bottom:0"><span>响应等级</span><b>${inc.lv}</b></div>
        <div class="kv"><span>首报时限要求</span><b>事件发生后 5 分钟内</b></div>
        <div class="kv"><span>处置原则</span><b>生命至上 · 先通后复 · 统一指挥</b></div>
      </div>
      <div class="card">
        <div class="card-h"><div class="card-title">对外信息发布模板</div></div>
        <div class="broadcast">【运营提示】${new Date().getMonth()+1}月${new Date().getDate()}日约 ${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2,'0')}，天津轨道交通因${inc.name}，${inc.name.includes('列车')?'相关区间':'相关车站'}采取临时运营调整措施。请乘客听从工作人员引导，有序进出站，给您出行带来不便敬请谅解。服务热线：96688。</div>
      </div>
    </div>
  </div>`;

  root.querySelectorAll('[data-inc]').forEach(el=>el.addEventListener('click',()=>{ state.inc=el.dataset.inc; renderEmergency(root); }));
  root.querySelectorAll('.tl-chk').forEach(c=>c.addEventListener('change',()=>{ c.closest('.tl-item').classList.toggle('done', c.checked); }));
}

/* =========================================================
   视图六：智能客服
   ========================================================= */
const FAQ = [
  {keys:['你好','您好','在吗','hello','hi','嗨'], ans:'您好，我是轨智云智能客服助手。我可以为您查询票价、首末班车时间、换乘路线、实时拥挤度和车站服务设施。请问有什么可以帮您？'},
  {keys:['票价','多少钱','收费','几块','价格','怎么算'], ans:'天津轨道交通 1、2、3、4、5、6、7、8、9（天津站至中山门）、10、11 号线、津静线、Z4 线统一实行分段计程票价：乘坐 5 站 4 区间以内（含 5 站）2 元；5 站 4 区间以上 10 站 9 区间以下（含 10 站）3 元；10 站 9 区间以上 16 站 15 区间以下（含 16 站）4 元；16 站 15 区间以上 5 元。9 号线（中山门至东海路）采取计程票价，起步价 2 元、递增 1 元，全程 6 元。换乘票价按最短路径法计算。普通储值票享 9 折，学生票 7 折，60—69 周岁老人 8 折、70 周岁以上 7 折。'},
  {keys:['首班','末班','几点','运营时间','首末班'], ans:'各线路首班车 6:00 左右、末班车 22:30 左右；其中 9 号线天津站首班 6:00、末班 22:35，东海路首班 6:00、末班 22:33。除 9 号线外，天津轨道交通线网每周五晚延长运营服务 30 分钟（遇法定节假日调休，调整至节前最后一个工作日实施）。具体时刻请以车站公告和官方发布为准。'},
  {keys:['换乘','怎么转','转线','路线','怎么去','怎么到','怎么坐','坐地铁'], ans:'本平台演示的 1、2、3、9 号线共有 3 座换乘站：西南角（1 号线 / 2 号线）、营口道（1 号线 / 3 号线）、天津站（2 号线 / 3 号线 / 9 号线）。站内换乘无需二次购票。天津轨道交通实际线网换乘站更多，例如西站可换乘 1、4、6 号线，下瓦房可换乘 1、5、8 号线，北站可换乘 3、6 号线。'},
  {keys:['机场','飞机','航站楼','滨海国际机场','航班'], ans:'前往滨海国际机场可乘坐 2 号线至终点「滨海国际机场」站，从天津站出发约 30 分钟，从西南角站出发约 40 分钟；出站后按站内指示可前往机场航站楼。'},
  {keys:['高铁','火车','南站','动车','西站','北站'], ans:'天津主要铁路客运站的地铁接驳：天津站（东站）乘 2、3、9 号线；天津西站乘 1 号线（线网中还可换乘 4、6 号线）；天津南站乘 3 号线；天津北站乘 3 号线（线网中还可换乘 6 号线）。'},
  {keys:['失物','丢','掉了','遗失','忘'], ans:'如在车站或列车内遗失物品，可拨打天津轨道交通运营服务热线 96688 登记失物信息（原 8556-8890 热线过渡期内并行服务），也可前往任意车站客服中心求助。认领时请携带有效身份证件。'},
  {keys:['母婴','婴儿','哺乳','宝宝'], ans:'天津轨道交通各线路车站普遍设有母婴室，一般位于站厅层靠近客服中心一侧，可通过站内导向标识或咨询站务人员前往。'},
  {keys:['无障碍','轮椅','电梯','残疾人'], ans:'天津轨道交通各车站均配备无障碍电梯（垂直电梯），可从地面无障碍通道直达站厅和站台；列车设有轮椅专用区域，需要协助可提前通过服务热线 96688 预约站务引导。'},
  {keys:['发票','报销'], ans:'乘车发票可通过「天津地铁」App 按行程申请电子发票，也可在任意车站客服中心凭乘车凭证索取纸质发票。'},
  {keys:['充电宝','充电','手机没电'], ans:'部分车站站厅设有共享充电宝租借点；8 号线列车车厢内配备 USB 与无线充电接口。请注意，充电宝额定能量不得超过 100Wh，超过 100Wh 且不超过 160Wh 须经运营单位批准，随身携带不超过 2 个。'},
  {keys:['投诉','建议','客服电话','热线','人工','电话'], ans:'天津轨道交通运营服务热线为 96688（2026 年 11 月 25 日起启用，原 8556-8890 热线过渡期内并行服务），可受理乘车咨询、意见建议、投诉求助和服务表扬。您也可以通过「天津地铁」App 或车站客服中心反馈。'},
  {keys:['拥挤','人多','客流','挤不挤','限流'], dynamic:'crowd'},
  {keys:['天气','下雨','暴雨'], dynamic:'weather'},
  {keys:['安检','危险品','可以带','禁带'], ans:'乘客进站须接受安全检查，严禁携带管制刀具、易燃易爆物品、活禽等危险品进站乘车；密封完好的白酒可限量携带不超过 2 瓶（2000ml）。'},
  {keys:['卫生间','厕所','洗手间'], ans:'天津轨道交通各车站在站厅层和站台层均设有公共卫生间，部分车站另设第三卫生间和母婴室，具体位置可查看站内导向图或咨询站务人员。'},
  {keys:['会展','国家会展','看展','展会'], ans:'前往国家会展中心（天津）可乘坐 1 号线至「国家会展中心」站；前往梅江会展中心可乘坐 6 号线至「梅江会展中心」站（本平台演示线网未包含 6 号线）。'},
  {keys:['大学','海河教育园','学生'], ans:'大学城片区可乘坐 3 号线至「大学城」站；天津财经大学可乘坐 1 号线至「财经大学」站；海河教育园片区可乘坐 1 号线至「双林」「李楼」等站后换乘公交接驳。'}
];
function answerOf(text){
  const t=text.trim().toLowerCase();
  let best=null, bestScore=0;
  FAQ.forEach(f=>{
    let s=0; f.keys.forEach(k=>{ if(t.includes(k.toLowerCase())) s+=k.length; });
    if(s>bestScore){ bestScore=s; best=f; }
  });
  if(!best) return '抱歉，我暂时没有理解您的问题。您可以尝试询问「票价怎么算」「首末班车时间」「去滨海国际机场怎么坐车」「现在哪里比较拥挤」，或拨打天津轨道交通运营服务热线 96688。';
  if(best.dynamic==='crowd'){
    const ranked=Object.keys(STATIONS).map(id=>({id,st:STATIONS[id],pd:predictStation(id,{day:'weekday',weather:'sunny',event:'none'})})).map(m=>({name:m.st.name,peak:m.pd.peak,hour:m.pd.peakHour,lv:levelOf(m.pd.peak)})).sort((a,b)=>b.peak-a.peak).slice(0,4);
    return '当前实时客流拥挤度提示（预测参考）：\n'+ranked.map((r,i)=>`${i+1}. ${r.name}：高峰约 ${r.hour}:00，${r.lv.name}`).join('\n')+'\n建议您错峰出行，高峰时段（7:00—9:00、17:00—19:00）站台客流较大，请服从工作人员引导。';
  }
  if(best.dynamic==='weather'){
    return '今日天津晴，气温 12—19℃，地铁客流平稳，适合出行。如遇降雨，地面交通易拥堵，建议优先选择地铁出行，且雨天客流较晴天上升约 6%，请预留候车时间。';
  }
  return best.ans;
}
function renderAssistant(root){
  const chat=state.chat;
  root.innerHTML=`
  <div class="card">
    <div class="card-h"><div class="card-title">轨智云 · 乘客智能客服</div><span class="badge b-green"><span class="dot-live" style="margin:0"></span>在线</span></div>
    <div class="chat-wrap">
      <div class="chat-body" id="chatBody">
        ${chat.map(m=>`<div class="msg ${m.role}"><div class="av">${m.role==='bot'?'AI':'我'}</div><div class="bubble">${m.text}</div></div>`).join('')}
      </div>
      <div class="chat-input">
        <input id="chatInput" type="text" placeholder="请输入您的问题，例如：去滨海国际机场怎么坐车？" autocomplete="off">
        <button class="btn" id="chatSend">发送</button>
      </div>
      <div class="chips" id="chips">
        <button>票价怎么算？</button><button>首末班车时间</button><button>去滨海国际机场怎么坐车</button><button>现在哪些站拥挤</button><button>失物招领</button><button>母婴室在哪</button><button>你好</button>
      </div>
    </div>
  </div>`;

  const body=root.querySelector('#chatBody');
  const input=root.querySelector('#chatInput');
  const scroll=()=>{ body.scrollTop=body.scrollHeight; };
  scroll();

  function push(role,text){ chat.push({role,text}); const d=document.createElement('div'); d.className='msg '+role; d.innerHTML=`<div class="av">${role==='bot'?'AI':'我'}</div><div class="bubble">${text}</div>`; body.appendChild(d); scroll(); }
  function send(text){
    text=(text||'').trim(); if(!text) return;
    push('user',text); input.value='';
    const typing=document.createElement('div'); typing.className='msg bot'; typing.innerHTML='<div class="av">AI</div><div class="bubble typing"><span></span><span></span><span></span></div>'; body.appendChild(typing); scroll();
    setTimeout(()=>{ typing.remove(); push('bot',answerOf(text)); try{ localStorage.setItem('gz_chat', JSON.stringify(state.chat.slice(-30))); }catch(e){} }, 520);
  }
  root.querySelector('#chatSend').addEventListener('click',()=>send(input.value));
  input.addEventListener('keydown',e=>{ if(e.key==='Enter') send(input.value); });
  root.querySelectorAll('#chips button').forEach(b=>b.addEventListener('click',()=>send(b.textContent)));
}

/* =========================================================
   视图七：能耗分析
   ========================================================= */

