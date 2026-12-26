function renderForecast(root){
  const f=state.forecast;
  const st=STATIONS[f.station];
  const pd=predictStation(f.station,f);
  const last=actualLastWeek(f.station,f,pd);
  const lv=levelOf(pd.peak);
  const diff=(pd.daily - sum(last))/sum(last);
  const peakPeriod = pd.peakHour>=7&&pd.peakHour<=9?'早高峰':(pd.peakHour>=17&&pd.peakHour<=19?'晚高峰':'平峰');

  // 生成 AI 建议
  const adv=[];
  adv.push(`预测 <b>${st.name}</b> 全日进站量 <b>${fmt(pd.daily)}</b> 人次，较上周同日 <b>${diff>=0?'+':''}${(diff*100).toFixed(1)}%</b>；高峰出现在 <b>${pd.peakHour}:00—${pd.peakHour+1}:00</b>（${peakPeriod}），高峰小时进站 <b>${fmt(pd.peak)}</b> 人次。`);
  adv.push(`车站客流状态判定为 <b>${lv.name}</b>：${lv.text}。`);
  if(f.weather==='rain'||f.weather==='storm') adv.push(`受${WEATHER[f.weather].name}天气影响，地面交通分流，地铁客流较晴天上升，建议提前 30 分钟进入高峰预案。`);
  if(f.event!=='none') adv.push(`叠加「${EVENTS[f.event].name}」因素，18:00—21:00 散场时段客流集中，建议在 ${pd.peakHour>=17?'活动场馆邻近车站':st.name} 预置铁马与单向导流，并协调公交接驳。`);
  adv.push(lv.min>=8000 ? `建议该站高峰时段按 <b>${lv.min>=12000?'Ⅱ级':'Ⅲ级'}</b> 客流组织预案执行：增开 2 列备用车、站台增派 4 名站务员、必要时开启蛇形通道并实施分批进站。`
    : lv.min>=5000 ? `建议高峰时段增派 2 名站务人员在闸机与站台值守，实时监控站台满载率；列车满载率超过 90% 时由调度加开临客。`
    : `客流处于设计能力范围内，保持常态值守与巡检即可。`);
  adv.push(`候车与乘车提示：可通过「智能客服」向乘客发布实时拥挤度，引导错峰出行。`);
  const modelNote='预测方法：以车站历史 AFC 进出站数据的小时分布形态为基线，叠加日期类型、天气、大型活动三类修正因子，并引入车站个性扰动项（天津轨道交通 1、2、3、9 号线课程设计演示数据）。';

  root.innerHTML=`
  <div class="grid" style="grid-template-columns:1fr">
    <div class="card">
      <div class="card-h"><div class="card-title">预测场景设置</div><div class="card-note">修改任一条件，AI 模型实时重算</div></div>
      <div class="fc-ctrl">
        <div class="fc-row"><label>预测车站</label>
          <select id="fcStation">${Object.keys(STATIONS).map(id=>`<option value="${id}" ${id===f.station?'selected':''}>${STATIONS[id].name}（${STATIONS[id].lines.map(l=>LINES[l].name).join('/')}）</option>`).join('')}</select>
        </div>
        <div class="fc-row"><label>日期类型</label><div class="seg" data-key="day">${Object.keys(DAYS).map(k=>`<button data-v="${k}" class="${f.day===k?'on':''}">${DAYS[k].name}</button>`).join('')}</div></div>
        <div class="fc-row"><label>天气条件</label><div class="seg" data-key="weather">${Object.keys(WEATHER).map(k=>`<button data-v="${k}" class="${f.weather===k?'on':''}">${WEATHER[k].name}</button>`).join('')}</div></div>
        <div class="fc-row"><label>大型活动</label><div class="seg" data-key="event">${Object.keys(EVENTS).map(k=>`<button data-v="${k}" class="${f.event===k?'on':''}">${EVENTS[k].name}</button>`).join('')}</div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-h"><div class="card-title">${st.name} · 小时客流预测结果</div><span class="badge ${lv.cls}">${lv.name}</span></div>
      <div class="fc-stats">
        <div class="stat"><span>全日进站量</span><b>${fmt(pd.daily)} <small style="font-size:12px;color:#8fa6c4;font-weight:500">人次</small></b></div>
        <div class="stat"><span>高峰小时</span><b>${pd.peakHour}:00</b></div>
        <div class="stat"><span>高峰小时进站量</span><b>${fmt(pd.peak)} <small style="font-size:12px;color:#8fa6c4;font-weight:500">人次/h</small></b></div>
        <div class="stat"><span>较上周同日</span><b style="color:${diff>=0?'#6ee7b7':'#fca5a5'}">${diff>=0?'+':''}${(diff*100).toFixed(1)}%</b></div>
      </div>
      <div class="legend"><span><i style="background:#22d3ee"></i>AI 预测进站量</span><span><i style="background:#a78bfa"></i>上周同日实际</span></div>
      ${chartSVG({labels:HOURS.map(h=>h+':00'),series:[{name:'AI 预测',color:'#22d3ee',type:'bar',values:pd.arr},{name:'上周同日实际',color:'#a78bfa',type:'line',values:last}],height:270})}
      <div class="card-note" style="margin-top:8px">${modelNote}</div>
    </div>

    <div class="card">
      <div class="card-h"><div class="card-title">AI 分析与运营建议</div><div class="card-note">由预测结果自动生成</div></div>
      <ul class="adv-list">${adv.map((a,i)=>`<li><i>${i+1}</i><span>${a}</span></li>`).join('')}</ul>
    </div>
  </div>`;

  root.querySelector('#fcStation').addEventListener('change',e=>{ state.forecast.station=e.target.value; renderForecast(root); });
  root.querySelectorAll('.seg').forEach(seg=>{
    seg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ state.forecast[seg.dataset.key]=b.dataset.v; renderForecast(root); }));
  });
}

/* =========================================================
   视图三：行车调度
   ========================================================= */
function computeDispatch(lineKey, periodKey, h){
  const L=LINES[lineKey];
  const pf={peak:1.0,flat:0.62,off:0.36}[periodKey];
  const flow=L.flow*pf;
  const pairs=60/h;                             // 每小时开行对数
  const capacity=pairs*L.cap;                   // 单向小时运能
  const trains=Math.ceil(L.cycle/h);            // 需配属列车数（周转时间/行车间隔）
  const load=flow/capacity;                     // 满载率
  const wait=h/2;                               // 平均候车时间(min)
  const energy=trains*95;                       // 小时总能耗 kWh（演示估算）
  return {L,flow,pairs,capacity,trains,load,wait,energy,headway:h};
}
function recommendHeadway(lineKey, periodKey){
  // 从大到小搜索：在满足满载率 ≤ 90% 的前提下，取最大的行车间隔（配属列车最少、能耗最低）
  for(let h=9; h>=2.001; h-=0.5){ if(computeDispatch(lineKey,periodKey,h).load<=0.9) return h; }
  return 2;
}
function renderDispatch(root){
  const d=state.dispatch;
  const cur=computeDispatch(d.line,d.period,d.headway);
  const recoH=recommendHeadway(d.line,d.period);
  const reco=computeDispatch(d.line,d.period,recoH);
  const loadCls=cur.load>1?'#f87171':cur.load>0.95?'#fb923c':cur.load>0.9?'#fbbf24':'#34d399';
  const loadTxt=cur.load>1?'严重超载':cur.load>0.95?'拥挤':cur.load>0.9?'接近上限':'舒适';
  const diffTrains=reco.trains-cur.trains;

  // 运行图（推荐间隔下 1 小时）
  const L=cur.L; const path=LINE_PATHS[d.line]; const nSt=path.length;
  const WIN=Math.max(60, Math.ceil(L.run/10)*10);
  const W=760,H=280,P={l:96,r:20,t:20,b:34}; const pw=W-P.l-P.r, ph=H-P.t-P.b;
  let run=`<svg class="run-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  run+=`<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#081525"/>`;
  for(let m=0;m<=WIN;m+=10){
    const x=P.l+pw*m/WIN;
    run+=`<line x1="${x}" y1="${P.t}" x2="${x}" y2="${P.t+ph}" stroke="#16304c" stroke-width="1" ${m?'stroke-dasharray="3 4"':''}/>`;
    run+=`<text x="${x}" y="${H-12}" text-anchor="middle" font-size="11" fill="#6f88a8">${m}分</text>`;
  }
  const labelStep = Math.ceil(nSt/5);
  path.forEach((sid,i)=>{ if(i%labelStep===0 || i===nSt-1){
    const y=P.t+ph*i/(nSt-1);
    run+=`<line x1="${P.l}" y1="${y}" x2="${W-P.r}" y2="${y}" stroke="#16304c" stroke-width="1"/>`;
    run+=`<text x="${P.l-8}" y="${y+4}" text-anchor="end" font-size="10.5" fill="#8fa6c4">${STATIONS[sid].name}</text>`;
  }});
  let k=0;
  for(let dep=0; dep<WIN; dep+=recoH){
    const mm=[]; for(let i=0;i<nSt;i++){ const t=dep + L.run*i/(nSt-1); if(t<=WIN+0.01){ mm.push(`${(P.l+pw*t/WIN).toFixed(1)},${(P.t+ph*i/(nSt-1)).toFixed(1)}`); } }
    if(mm.length>1) run+=`<polyline points="${mm.join(' ')}" fill="none" stroke="${L.color}" stroke-width="2" opacity="0.9"/>`;
    k++;
  }
  run+=`<text x="${P.l}" y="${H-12}" font-size="0" fill="none">.</text>`;
  run+=`</svg>`;

  root.innerHTML=`
  <div class="dp-grid">
    <div class="card">
      <div class="card-h"><div class="card-title">调度参数</div></div>
      <div class="fc-ctrl">
        <div class="fc-row"><label>线路</label><div class="seg" data-key="line">${Object.keys(LINES).map(k=>`<button data-v="${k}" class="${d.line===k?'on':''}">${LINES[k].name}</button>`).join('')}</div></div>
        <div class="fc-row"><label>时段</label><div class="seg" data-key="period">${[['peak','高峰'],['flat','平峰'],['off','低峰']].map(p=>`<button data-v="${p[0]}" class="${d.period===p[0]?'on':''}">${p[1]}</button>`).join('')}</div></div>
        <div class="fc-row" style="align-items:center"><label>行车间隔</label><div style="flex:1;min-width:180px"><input type="range" id="hw" min="2" max="8" step="0.5" value="${d.headway}" style="width:100%"></div><b style="font-size:17px;color:#67e8f9;width:64px;text-align:right;font-variant-numeric:tabular-nums">${d.headway.toFixed(1)} 分</b></div>
        <div class="card-note">${L.name} · ${L.desc}（${L.terminus}）｜单程运行 ${L.run} 分钟 · 周转时间 ${L.cycle} 分钟 · 列车定员 ${fmt(L.cap)} 人/列</div>
      </div>
      <div class="reco">
        <b>AI 推荐方案：行车间隔 ${recoH.toFixed(1)} 分钟</b><br>
        在${d.period==='peak'?'高峰':d.period==='flat'?'平峰':'低峰'}断面客流 ${fmt(cur.flow)} 人次/小时条件下，推荐方案满载率 <b>${pct(reco.load)}</b>、需配属列车 <b>${reco.trains} 列</b>${diffTrains>0?`，较当前方案增开 <b>${diffTrains} 列</b>`:diffTrains<0?`，较当前方案可减少 <b>${-diffTrains} 列</b>上线`:''}。
        <button class="btn sm" id="adopt" style="margin-left:8px">一键采纳</button>
      </div>
    </div>

    <div class="card">
      <div class="card-h"><div class="card-title">运输能力测算</div><span class="badge" style="background:rgba(248,113,113,.1);border:1px solid ${loadCls};color:${loadCls}">满载率 ${pct(cur.load)} · ${loadTxt}</span></div>
      <div style="display:flex;gap:24px;flex-wrap:wrap;align-items:center;margin-bottom:14px">
        <div><div class="card-note">所需上线列车</div><div class="metric-big"><b>${cur.trains}</b><span>列</span></div></div>
        <div><div class="card-note">小时开行对数</div><div class="metric-big"><b>${cur.pairs.toFixed(1)}</b><span>对/小时</span></div></div>
        <div><div class="card-note">单向小时运能</div><div class="metric-big"><b>${fmt(cur.capacity)}</b><span>人次/小时</span></div></div>
        <div><div class="card-note">平均候车时间</div><div class="metric-big"><b>${cur.wait.toFixed(1)}</b><span>分钟</span></div></div>
      </div>
      <div class="kv"><span>预测最大断面客流（单向）</span><b>${fmt(cur.flow)} 人次/小时</b></div>
      <div class="kv"><span>满载率</span><b style="color:${loadCls}">${pct(cur.load)}（${loadTxt}）</b></div>
      <div class="kv"><span>估算上线列车小时能耗</span><b>${fmt(cur.energy)} kWh</b></div>
      <div class="kv"><span>推荐方案（${recoH.toFixed(1)} 分钟间隔）</span><b style="color:#6ee7b7">${reco.trains} 列 · 满载率 ${pct(reco.load)} · 候车 ${reco.wait.toFixed(1)} 分钟</b></div>
      ${cur.load>1?'<p class="card-note" style="margin-top:10px;color:#fca5a5">当前间隔小于断面客流需求，满载率超过 100%，存在列车拥挤与站台积压风险，建议立即缩短间隔或加开备车。</p>':''}
    </div>
  </div>

  <div class="card mt16">
    <div class="card-h"><div class="card-title">${L.name} 高峰小时列车运行图（按推荐间隔 ${recoH.toFixed(1)} 分钟自动铺画）</div><div class="card-note">时间窗 ${WIN} 分钟 · 斜线表示列车沿线路运行轨迹 · ${k} 列</div></div>
    ${run}
  </div>`;

  root.querySelector('#hw').addEventListener('input',e=>{ state.dispatch.headway=parseFloat(e.target.value); renderDispatch(root); });
  root.querySelectorAll('.seg').forEach(seg=>seg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ state.dispatch[seg.dataset.key]=b.dataset.v; renderDispatch(root); })));
  root.querySelector('#adopt').addEventListener('click',()=>{ state.dispatch.headway=recoH; toast(`已采纳推荐方案：行车间隔 ${recoH.toFixed(1)} 分钟`); renderDispatch(root); });
}

/* =========================================================
   视图四：设备诊断
   ========================================================= */

