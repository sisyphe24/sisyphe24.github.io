function tickClock(){
  const d = new Date();
  const wd = ['周日','周一','周二','周三','周四','周五','周六'][d.getDay()];
  $('#dateTxt').textContent = `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${wd}`;
  $('#clock').textContent = [d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':');
}
setInterval(tickClock,1000); tickClock();

/* =========================================================
   SVG 图表辅助
   ========================================================= */
function niceMax(v){
  if(v<=0) return 10;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v/p;
  const m = n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10;
  return m*p;
}
function chartSVG(cfg){
  const W=760, H=cfg.height||250, P={l:54,r:18,t:16,b:30};
  const pw=W-P.l-P.r, ph=H-P.t-P.b;
  const labels=cfg.labels, all=cfg.series.flatMap(s=>s.values);
  const max=niceMax(Math.max(...all,1));
  let out=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" xmlns="http://www.w3.org/2000/svg">`;
  for(let i=0;i<=4;i++){
    const y=P.t+ph-ph*i/4;
    out+=`<line x1="${P.l}" y1="${y}" x2="${W-P.r}" y2="${y}" stroke="#1c3350" stroke-width="1" ${i?'stroke-dasharray="3 4"':''}/>`;
    const tv=max*i/4;
    const tl= tv>=10000 ? (tv/10000).toFixed(tv%10000?1:0)+'万' : fmt(tv);
    out+=`<text x="${P.l-8}" y="${y+4}" text-anchor="end" font-size="11" fill="#6f88a8">${tl}</text>`;
  }
  const n=labels.length, slot=pw/n;
  cfg.series.forEach(s=>{
    if(s.type==='bar'){
      const bw=slot*0.56;
      s.values.forEach((v,i)=>{
        const x=P.l+slot*i+(slot-bw)/2, h=ph*v/max, y=P.t+ph-h;
        out+=`<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(h,1)}" rx="3" fill="${s.color}" opacity="${s.opacity||0.88}"><title>${labels[i]}：${fmt(v)}${cfg.unit||''}</title></rect>`;
      });
    }else{
      const pts=s.values.map((v,i)=>`${(P.l+slot*(i+0.5)).toFixed(1)},${(P.t+ph-ph*v/max).toFixed(1)}`).join(' ');
      out+=`<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" ${s.dash?'stroke-dasharray="5 5"':''}/>`;
      s.values.forEach((v,i)=>{
        out+=`<circle cx="${(P.l+slot*(i+0.5)).toFixed(1)}" cy="${(P.t+ph-ph*v/max).toFixed(1)}" r="3" fill="#0b1626" stroke="${s.color}" stroke-width="2"><title>${labels[i]}：${fmt(v)}${cfg.unit||''}</title></circle>`;
      });
    }
  });
  const step = n>12?2:1;
  labels.forEach((lb,i)=>{
    if(i%step) return;
    out+=`<text x="${P.l+slot*(i+0.5)}" y="${H-10}" text-anchor="middle" font-size="11" fill="#6f88a8">${lb}</text>`;
  });
  return out+'</svg>';
}
function donutSVG(items, totalLabel){
  const r=54, c=2*Math.PI*r; let off=0;
  let out=`<svg viewBox="0 0 160 160" style="width:170px;height:170px;flex:none" xmlns="http://www.w3.org/2000/svg">`;
  out+=`<circle cx="80" cy="80" r="${r}" fill="none" stroke="#16304c" stroke-width="18"/>`;
  const total=sum(items.map(i=>i.value));
  items.forEach(it=>{
    const len=c*it.value/total;
    out+=`<circle cx="80" cy="80" r="${r}" fill="none" stroke="${it.color}" stroke-width="18" stroke-dasharray="${len-2} ${c-len+2}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)" stroke-linecap="butt"><title>${it.name}：${fmt(it.value)}</title></circle>`;
    off+=len;
  });
  out+=`<text x="80" y="76" text-anchor="middle" font-size="13" fill="#e6eefb" font-weight="700">${totalLabel}</text>`;
  return out+'</svg>';
}

/* =========================================================
   视图一：运营总览
   ========================================================= */
function renderOverview(root){
  const day='weekday', weather='sunny', event='none';
  const stIds=Object.keys(STATIONS);
  const metrics=stIds.map(id=>({id, st:STATIONS[id], pd:predictStation(id,{day,weather,event})}));
  const netDaily=sum(metrics.map(m=>m.pd.daily));
  const netHourly=HOURS.map((h,i)=>sum(metrics.map(m=>m.pd.arr[i])));
  const alerts=metrics.filter(m=>levelOf(m.pd.peak).min>=5000).sort((a,b)=>b.pd.peak-a.pd.peak);

  // 默认调度参数下行车配属
  const trains=Object.keys(LINES).reduce((s,k)=>s+Math.ceil(LINES[k].cycle/4),0);
  const totalKwh=420000;
  const lineLoads=Object.keys(LINES).map(k=>({k, load:LINES[k].flow/(Math.floor(60/4)*LINES[k].cap)}));
  const maxL=lineLoads.reduce((a,b)=>b.load>a.load?b:a);
  const maxLoadPct=maxL.load*100;

  // 地图
  let map=`<svg class="map-svg" viewBox="0 0 960 640" xmlns="http://www.w3.org/2000/svg">`;
  map+=`<defs><filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  map+=`<rect x="0" y="0" width="960" height="640" rx="12" fill="#081525"/>`;
  for(let gx=40;gx<960;gx+=40) map+=`<line x1="${gx}" y1="0" x2="${gx}" y2="640" stroke="#0f2137" stroke-width="1"/>`;
  for(let gy=40;gy<640;gy+=40) map+=`<line x1="0" y1="${gy}" x2="960" y2="${gy}" stroke="#0f2137" stroke-width="1"/>`;
  Object.keys(LINES).forEach(lk=>{
    const pts=LINE_PATHS[lk].map(id=>`${STATIONS[id].x},${STATIONS[id].y}`).join(' ');
    map+=`<polyline points="${pts}" fill="none" stroke="${LINES[lk].color}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" opacity="0.22"/>`;
    map+=`<polyline points="${pts}" fill="none" stroke="${LINES[lk].color}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  });
  metrics.forEach(m=>{
    const lv=levelOf(m.pd.peak);
    const x=m.st.x, y=m.st.y;
    const inter=m.st.lines.length>1;
    map+=`<g class="st-hit" data-st="${m.id}"><circle cx="${x}" cy="${y}" r="${inter?8:5.5}" fill="#081525" stroke="${lv.color}" stroke-width="3" filter="url(#glow)"/><circle cx="${x}" cy="${y}" r="${inter?3:2}" fill="${lv.color}"/><title>${m.st.name}（${m.st.lines.map(l=>LINES[l].name).join(' / ')}）\n高峰小时进站：${fmt(m.pd.peak)} 人次\n状态：${lv.name}</title></g>`;
  });
  // 标注：主要枢纽与始发终到站
  Object.keys(MAP_LABELS).forEach(id=>{
    const s=STATIONS[id]; const lb=MAP_LABELS[id];
    map+=`<text x="${s.x+lb[0]}" y="${s.y+lb[1]}" text-anchor="${lb[2]}" font-size="13" fill="#b7cbe6" style="pointer-events:none">${s.name}</text>`;
  });
  // 图例
  let lx=16; LEVELS.forEach(l=>{ map+=`<circle cx="${lx}" cy="620" r="4.5" fill="${l.color}"/><text x="${lx+9}" y="624" font-size="12" fill="#8fa6c4">${l.name}</text>`; lx+=108; });
  map+=`</svg>`;

  const sel=state.ovStation && STATIONS[state.ovStation] ? state.ovStation : 'b11';
  const selM=metrics.find(m=>m.id===sel); const selLv=levelOf(selM.pd.peak);

  root.innerHTML=`
  <div class="kpis">
    <div class="kpi"><div class="kpi-label">全日进站量（预测）</div><div class="kpi-val">${(netDaily/10000).toFixed(1)}<small>万人次</small></div><div class="kpi-foot">较上周同日 <em>+2.3%</em> · 工作日</div></div>
    <div class="kpi"><div class="kpi-label">当前在途列车</div><div class="kpi-val">${trains}<small>列</small></div><div class="kpi-foot">4 条线路 · 行车间隔 4 分钟</div></div>
    <div class="kpi"><div class="kpi-label">最大断面满载率</div><div class="kpi-val" style="color:${maxL.load>1?'#fca5a5':maxL.load>0.9?'#fcd34d':'#6ee7b7'}">${maxLoadPct.toFixed(1)}<small>%</small></div><div class="kpi-foot">${LINES[maxL.k].name} · 行车间隔 4 分钟${maxL.load>1?' · <em class="down">建议在「行车调度」优化</em>':''}</div></div>
    <div class="kpi"><div class="kpi-label">列车正点率</div><div class="kpi-val">99.3<small>%</small></div><div class="kpi-foot">近 24 小时 <em>+0.2%</em></div></div>
    <div class="kpi"><div class="kpi-label">设备在线率</div><div class="kpi-val">99.6<small>%</small></div><div class="kpi-foot">在线设备 6,214 / 6,238 台</div></div>
    <div class="kpi"><div class="kpi-label">今日总能耗</div><div class="kpi-val">${(totalKwh/10000).toFixed(1)}<small>万kWh</small></div><div class="kpi-foot">单位进站量能耗 <em>${(totalKwh/netDaily).toFixed(2)} kWh/人次</em></div></div>
  </div>

  <div class="ov-grid">
    <div class="card">
      <div class="card-h"><div class="card-title">线网客流与拥挤度态势图</div><div class="card-note">点击站点查看 AI 预测详情</div></div>
      <div class="map-wrap">${map}</div>
      <div class="st-detail" id="stDetail">
        <b>${selM.st.name}</b>
        <span class="badge b-blue">${selM.st.lines.map(l=>LINES[l].name).join(' / ')}</span>
        <span class="badge ${selLv.cls}">${selLv.name}</span>
        <span>类型：${selM.st.type}</span>
        <span>全日进站：<b style="font-size:13px">${fmt(selM.pd.daily)}</b> 人次</span>
        <span>高峰小时：<b style="font-size:13px">${selM.pd.peakHour}:00</b> · ${fmt(selM.pd.peak)} 人次</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px">
        <div class="stat" style="padding:9px 12px"><span>运营线路</span><b style="font-size:16px">4 条</b></div>
        <div class="stat" style="padding:9px 12px"><span>车站数量</span><b style="font-size:16px">94 座</b></div>
        <div class="stat" style="padding:9px 12px"><span>换乘车站</span><b style="font-size:16px">3 座</b></div>
        <div class="stat" style="padding:9px 12px"><span>全日进站（预测）</span><b style="font-size:16px">${(netDaily/10000).toFixed(1)} 万人次</b></div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="card">
        <div class="card-h"><div class="card-title">线路运行负荷</div><div class="card-note">高峰小时单向</div></div>
        <div class="line-list">
          ${Object.keys(LINES).map(k=>{
            const L=LINES[k]; const cap=Math.floor(60/4)*L.cap; const load=L.flow/cap;
            const col= load>0.95?'#f87171': load>0.82?'#fbbf24':'#34d399';
            return `<div class="line-row">
              <div class="line-tag" style="background:${L.color}">${L.name}</div>
              <div class="line-info">
                <div class="line-info-top"><b>${L.terminus}</b><span>满载率 ${pct(load)}</span></div>
                <div class="bar"><i style="width:${Math.min(load*100,100)}%;background:${col}"></i></div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
      <div class="card" style="flex:1">
        <div class="card-h"><div class="card-title">AI 实时预警</div><div class="card-note">${alerts.length} 条待关注</div></div>
        ${alerts.length? alerts.map(m=>{const lv=levelOf(m.pd.peak); return `<div class="alert-item"><span class="alert-ico" style="background:${lv.color};box-shadow:0 0 8px ${lv.color}"></span><div><b>${m.st.name} · ${lv.name}</b><p>预计 ${m.pd.peakHour}:00 进站 ${fmt(m.pd.peak)} 人次/h。${lv.text}</p></div></div>`;}).join('') : '<div class="empty">当前无预警</div>'}
      </div>
    </div>
  </div>

  <div class="card mt16">
    <div class="card-h"><div class="card-title">今日全网小时客流预测（工作日 · 晴）</div><div class="card-note">单位：人次 / 小时</div></div>
    <div class="legend"><span><i style="background:#22d3ee"></i>预测进站量</span></div>
    ${chartSVG({labels:HOURS.map(h=>h+':00'),series:[{name:'预测进站量',color:'#22d3ee',type:'bar',values:netHourly}],height:230})}
  </div>`;

  root.querySelectorAll('[data-st]').forEach(el=>{
    el.addEventListener('click',()=>{
      state.ovStation=el.dataset.st;
      renderOverview(root);
    });
  });
}

/* =========================================================
   视图二：客流预测
   ========================================================= */
const state = { ovStation:'b11', forecast:{station:'b11',day:'weekday',weather:'sunny',event:'none'},
  dispatch:{line:'L1',period:'peak',headway:4}, diag:{dev:'door',syms:[]}, inc:'sick',
  chat:[], energy:{temp:25,led:true,esc:true,regen:true} };

