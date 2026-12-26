function renderEnergy(root){
  const e=state.energy;
  const base=420000; // kWh/日（天津轨道交通 1、2、3、9 号线演示测算基准）
  const parts=[
    {key:'traction',name:'牵引系统',share:0.46,color:'#22d3ee'},
    {key:'ac',name:'通风空调',share:0.27,color:'#38bdf8'},
    {key:'light',name:'照明系统',share:0.11,color:'#a78bfa'},
    {key:'esc',name:'电扶梯',share:0.09,color:'#fb923c'},
    {key:'other',name:'其他',share:0.07,color:'#64748b'}
  ];
  const partsVal=parts.map(p=>({...p,value:Math.round(base*p.share)}));
  const saving =
    partsVal[0].value * 0.12 * (e.regen?1:0) +
    partsVal[1].value * 0.07 * Math.max(0,e.temp-24) +
    partsVal[2].value * 0.20 * (e.led?1:0) +
    partsVal[3].value * 0.25 * (e.esc?1:0);
  const nowKwh=base-saving;
  const yearSaveYuan=saving*365*0.65/10000;
  const yearCO2=saving*365*0.58/1000;

  // 车站能耗 bar
  const top=Object.keys(STATIONS).map(id=>({name:STATIONS[id].name, v:Math.round(STATIONS[id].base*DEMO_SCALE*0.075 + 2400)})).sort((a,b)=>b.v-a.v).slice(0,8);
  const maxV=Math.max(...top.map(t=>t.v));
  const barSvg=`<svg viewBox="0 0 760 240" style="width:100%;height:auto;display:block" xmlns="http://www.w3.org/2000/svg">
    ${top.map((t,i)=>{ const x=54+i*(690/top.length), bw=(690/top.length)*0.55, h=170*t.v/maxV, y=196-h;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="url(#eg)" opacity="0.92"><title>${t.name}：${fmt(t.v)} kWh/日</title></rect>
      <text x="${x+bw/2}" y="${y-6}" text-anchor="middle" font-size="10.5" fill="#9fb6d4">${(t.v/1000).toFixed(1)}k</text>
      <text x="${x+bw/2}" y="214" text-anchor="middle" font-size="11" fill="#8fa6c4">${t.name}</text>`; }).join('')}
    <line x1="48" y1="196" x2="748" y2="196" stroke="#1c3350"/>
    <defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs>
  </svg>`;

  root.innerHTML=`
  <div class="kpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="kpi"><div class="kpi-label">当前测算日总能耗</div><div class="kpi-val">${(nowKwh/10000).toFixed(1)}<small>万kWh</small></div><div class="kpi-foot">基准 ${(base/10000).toFixed(1)} 万kWh / 日</div></div>
    <div class="kpi"><div class="kpi-label">AI 策略预计日节电</div><div class="kpi-val" style="color:#6ee7b7">${fmt(saving)}<small>kWh</small></div><div class="kpi-foot">节电率 ${(saving/base*100).toFixed(1)}%</div></div>
    <div class="kpi"><div class="kpi-label">预计年节省电费</div><div class="kpi-val">${yearSaveYuan.toFixed(0)}<small>万元</small></div><div class="kpi-foot">按 0.65 元/kWh 计</div></div>
    <div class="kpi"><div class="kpi-label">预计年减少碳排放</div><div class="kpi-val">${yearSaveYuan.toFixed(0)}<small>吨</small></div><div class="kpi-foot">按 0.58 kgCO₂/kWh 计</div></div>
  </div>

  <div class="en-grid mt16">
    <div class="card">
      <div class="card-h"><div class="card-title">能耗构成分析</div><div class="card-note">按系统分类 · 日 kWh</div></div>
      <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap">
        ${donutSVG(partsVal,'日能耗')}
        <div style="flex:1;min-width:180px">
          ${partsVal.map(p=>`<div class="kv"><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${p.color};margin-right:7px"></i>${p.name}</span><b>${fmt(p.value)} <small style="color:#5f7796">(${(p.share*100).toFixed(0)}%)</small></b></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-title">AI 节能策略推演</div><div class="card-note">拖动 / 开关实时测算</div></div>
      <div class="toggle-row" style="flex-direction:column;align-items:stretch;gap:8px">
        <div style="display:flex;justify-content:space-between"><span>通风空调设定温度 <small>基准 24℃，每升高 1℃ 空调能耗下降约 7%</small></span><b style="color:#67e8f9">${e.temp}℃</b></div>
        <input type="range" id="enTemp" min="24" max="28" step="0.5" value="${e.temp}">
      </div>
      <div class="toggle-row"><div><span>照明 LED 改造 + 智能调光</span><small>预计照明能耗降低 20%</small></div><div class="switch ${e.led?'on':''}" data-k="led"></div></div>
      <div class="toggle-row"><div><span>电扶梯变频调速改造</span><small>无人时降速运行，预计能耗降低 25%</small></div><div class="switch ${e.esc?'on':''}" data-k="esc"></div></div>
      <div class="toggle-row"><div><span>再生制动能量回收利用</span><small>预计牵引能耗降低 12%</small></div><div class="switch ${e.regen?'on':''}" data-k="regen"></div></div>
    </div>
  </div>

  <div class="card mt16">
    <div class="card-h"><div class="card-title">重点车站日能耗（Top 8）</div><div class="card-note">单位：kWh / 日 · 与进出站客流正相关</div></div>
    ${barSvg}
  </div>

  <div class="card mt16">
    <div class="card-h"><div class="card-title">AI 综合节能建议</div></div>
    <ul class="adv-list">
      <li><i>1</i><span>全线车站公共区空调采用「大系统」集中控制策略，根据客流与站台温度反馈动态调节送风量，执行「无人区关闭、客流区加大」分区送风。</span></li>
      <li><i>2</i><span>站厅照明实行分时段控制，平峰时段关闭 1/3 灯组；优先更换高效 LED 灯具，并结合 BIM 运维数据制定灯具更换周期。</span></li>
      <li><i>3</i><span>列车再生制动能量通过逆变装置回馈至牵引网或储能装置，预计可降低牵引能耗约 12%。</span></li>
      <li><i>4</i><span>在低峰时段合理调节电扶梯运行数量与速度，减少空载能耗。</span></li>
    </ul>
  </div>`;

  root.querySelector('#enTemp').addEventListener('change',e=>{ state.energy.temp=parseFloat(e.target.value); renderEnergy(root); });
  root.querySelectorAll('.switch').forEach(sw=>sw.addEventListener('click',()=>{ state.energy[sw.dataset.k]=!state.energy[sw.dataset.k]; renderEnergy(root); }));
}

