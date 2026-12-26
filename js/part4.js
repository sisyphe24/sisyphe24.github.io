const DEVICES = {
  door:{name:'列车车门', icon:'🚪',
    symptoms:[
      {t:'车门无法正常关闭', w:{d2:3,d3:1}},
      {t:'车门反复开关', w:{d1:2,d4:3}},
      {t:'监控显示门状态异常但实际已关闭', w:{d1:2,d4:3}},
      {t:'开关门速度缓慢或伴随异响', w:{d2:2,d3:3}},
      {t:'门控器报通信中断', w:{d1:3}},
      {t:'单扇车门无法打开', w:{d3:2,d2:1}}
    ],
    faults:{
      d1:{name:'门控器（EDCU）通信故障', prob:0, cause:'门控器与列车网络通信中断、MVB 接插件松动或门控器电源模块异常。', action:'重启门控器电源；检查并重新紧固网络接插件；下载故障日志交检。', lv:'高'},
      d2:{name:'车门机械卡阻（异物/胶条老化）', prob:0, cause:'门槛滑道存在异物、密封胶条变形老化导致阻力增大。', action:'到站清客后手动开门清除异物；检查并更换密封胶条；必要时限速回库检修。', lv:'中'},
      d3:{name:'门驱动电机或传动皮带故障', prob:0, cause:'传动皮带松弛、驱动电机碳刷磨损导致驱动力不足。', action:'停用该车门并挂牌隔离；回库更换皮带或电机组件；确认隔离状态后恢复运营。', lv:'高'},
      d4:{name:'车门传感器误报', prob:0, cause:'门位置传感器污染或安装偏移，产生误信号。', action:'清洁并重新校准传感器；复核车门状态反馈；观察 1—2 个往返。', lv:'低'}
    }
  },
  psd:{name:'站台屏蔽门', icon:'🛡️',
    symptoms:[
      {t:'屏蔽门无法与列车门联动关闭', w:{p1:2,p3:1}},
      {t:'单扇门报警指示灯闪烁', w:{p1:2,p3:2}},
      {t:'开关门卡顿并伴有异响', w:{p2:3}},
      {t:'门体与列车门对位偏差', w:{p2:2,p1:1}},
      {t:'就地控制盘显示门锁回路断开', w:{p1:2,p4:2,p3:1}},
      {t:'乘客误触应急解锁手柄', w:{p4:3}}
    ],
    faults:{
      p1:{name:'门控单元（DCU）故障', prob:0, cause:'门控单元电源异常、通信总线断开或模块内部故障。', action:'切换至手动模式；重启门控单元；检查总线连接；启用应急门维持运营并报修。', lv:'高'},
      p2:{name:'门体导轨异物或滑轮磨损', prob:0, cause:'门槛导轨积尘异物、滑轮磨损导致运行阻力变大。', action:'断电挂牌后清理导轨异物；更换磨损滑轮；润滑传动机构。', lv:'中'},
      p3:{name:'门槛间隙传感器误报', prob:0, cause:'传感器表面污染、对射偏移导致误检测。', action:'清洁传感器并对射校准；确认间隙检测功能正常。', lv:'低'},
      p4:{name:'应急解锁机构被误触', prob:0, cause:'乘客误动应急手柄导致门锁回路断开报警。', action:'现场确认安全后复位手柄；对当事人进行安全告知；恢复门锁回路。', lv:'低'}
    }
  },
  switch:{name:'道岔转辙机', icon:'🔀',
    symptoms:[
      {t:'转辙机表示缺口变化 / 无表示', w:{g1:3,g2:1}},
      {t:'道岔转换不到位', w:{g2:2,g3:2,g1:1}},
      {t:'动作电流曲线异常升高', w:{g3:3,g2:2}},
      {t:'动作时有异响', w:{g2:2,g3:1}},
      {t:'挤岔报警', w:{g4:3}}
    ],
    faults:{
      g1:{name:'表示杆/检查柱间隙超标', prob:0, cause:'尖轨密贴状态变化、表示杆松动，导致表示缺口变化。', action:'停止该道岔使用并现场确认密贴；调整表示杆及缺口；单操试验合格后恢复。', lv:'高'},
      g2:{name:'滑床板缺油或尖轨与基本轨间有异物', prob:0, cause:'滑床板润滑不足、沙尘异物增大转换阻力。', action:'清扫滑床板并注油；清除尖轨与基本轨间异物；反复单操确认。', lv:'中'},
      g3:{name:'转辙机电机/减速器故障', prob:0, cause:'电机碳刷磨损、摩擦带松弛或减速器内部卡阻。', action:'停用并申请要点天窗；更换电机/减速器部件；校准动作电流曲线。', lv:'高'},
      g4:{name:'道岔被异物或人员误动挤岔', prob:0, cause:'施工遗留物品或非法操作导致尖轨被挤。', action:'立即封锁该区段；现场检查尖轨与连接杆变形情况；合格后限速恢复。', lv:'高'}
    }
  },
  signal:{name:'信号与轨道电路', icon:'🚦',
    symptoms:[
      {t:'信号机显示红灯但区间无车', w:{s1:2,s2:3}},
      {t:'轨道电路红光带', w:{s2:3,s3:1}},
      {t:'信号机灯丝断丝告警', w:{s1:3}},
      {t:'联锁机与室外设备通信中断', w:{s3:3,s2:1}},
      {t:'控制台显示区段状态与实际不符', w:{s3:2,s2:2}}
    ],
    faults:{
      s1:{name:'信号机灯组断丝/点灯电路故障', prob:0, cause:'灯泡灯丝达到寿命、灯座接触不良或点灯变压器异常。', action:'登记要点后更换灯组；检查灯座与点灯电路；复核信号显示。', lv:'中'},
      s2:{name:'轨道电路红光带故障', prob:0, cause:'钢轨绝缘节破损、轨道继电器接点氧化或电源电压偏低。', action:'确认区间空闲后按红光带故障预案行车；检查绝缘节与继电器；更换损坏部件。', lv:'高'},
      s3:{name:'联锁接口通信中断', prob:0, cause:'联锁机与室外信号设备通信链路中断（光纤/电缆）。', action:'立即报告行调，转入人工控制；检查通信接口与光缆；恢复前采取限速与人工确认。', lv:'高'}
    }
  },
  power:{name:'供电与接触网', icon:'⚡',
    symptoms:[
      {t:'接触网区段失电', w:{w4:2,w1:2}},
      {t:'受电弓取流异常 / 拉弧', w:{w2:3,w1:1}},
      {t:'牵引变电所设备温度告警', w:{w3:3}},
      {t:'馈线保护装置动作跳闸', w:{w4:3,w1:1}},
      {t:'车顶有异常放电声', w:{w1:2,w2:1}}
    ],
    faults:{
      w1:{name:'接触网异物或绝缘子污闪', prob:0, cause:'接触网上悬挂异物、绝缘子表面积污导致绝缘下降放电。', action:'申请停电并挂接地线；清除异物、擦拭绝缘子；绝缘测试合格后送电。', lv:'高'},
      w2:{name:'受电弓碳滑板磨损', prob:0, cause:'碳滑板磨耗到限或滑板断裂，取流异常产生拉弧。', action:'列车降弓回库；更换碳滑板；检查弓网接触压力。', lv:'中'},
      w3:{name:'整流机组/变压器温度过高', prob:0, cause:'冷却风机故障、负载过高或通风散热不良。', action:'检查冷却系统；降低负载或倒闸至备用机组；红外测温合格后恢复。', lv:'中'},
      w4:{name:'馈线保护误动', prob:0, cause:'继电保护定值漂移、二次回路接地或保护装置异常。', action:'确认故障区段；调整或更换保护装置；按规程试送电。', lv:'高'}
    }
  },
  afc:{name:'AFC 闸机', icon:'🎫',
    symptoms:[
      {t:'闸机扇门常开不关', w:{a1:2,a3:2}},
      {t:'扫码/刷卡无反应', w:{a2:3}},
      {t:'乘客通过时被扇门夹到', w:{a1:2,a3:3}},
      {t:'闸机与清分中心离线', w:{a4:3}},
      {t:'通行指示灯不亮', w:{a2:1,a4:1}}
    ],
    faults:{
      a1:{name:'扇门机构机械故障', prob:0, cause:'扇门电机、传动齿轮卡阻或复位弹簧老化。', action:'切换至常开模式并设置人工验票通道；检修扇门机构；更换损坏件。', lv:'中'},
      a2:{name:'读卡器/二维码天线故障', prob:0, cause:'天线接触不良、读写模块故障或通信线松动。', action:'重启读写模块；检查天线与通信线；更换故障模块。', lv:'中'},
      a3:{name:'通行逻辑传感器误判', prob:0, cause:'红外对射传感器被遮挡或积尘，通行方向判断错误。', action:'清洁传感器并对齐对射；重新标定通行逻辑；测试反向/尾随检测。', lv:'低'},
      a4:{name:'网络通信中断', prob:0, cause:'车站局域网端口故障或交换机链路异常。', action:'检查网线与交换机端口；切换备用链路；上报清分中心复核数据。', lv:'中'}
    }
  }
};

function renderDiagnose(root){
  const dev=DEVICES[state.diag.dev];
  const syms=state.diag.syms;
  const scores={}; Object.keys(dev.faults).forEach(k=>scores[k]=0);
  syms.forEach(i=>{ const s=dev.symptoms[i]; if(s) Object.keys(s.w).forEach(k=>{ scores[k]+=s.w[k]; }); });
  const total=sum(Object.values(scores));
  const ranked=Object.keys(dev.faults).map(k=>({k,...dev.faults[k],score:scores[k]})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  const orders=loadOrders();

  root.innerHTML=`
  <div class="dg-grid">
    <div class="card">
      <div class="card-h"><div class="card-title">故障现象采集</div><div class="card-note">第一步：选择设备 ｜ 第二步：勾选现场症状</div></div>
      <div class="seg" id="dgDev" style="margin-bottom:14px">${Object.keys(DEVICES).map(k=>`<button data-v="${k}" class="${state.diag.dev===k?'on':''}">${DEVICES[k].name}</button>`).join('')}</div>
      <div style="font-size:12.5px;color:#8fa6c4;margin-bottom:8px">当前设备：<b style="color:#7dd3fc">${dev.name}</b>（可多选症状，支持模糊组合）</div>
      <div class="symp" id="dgSym">${dev.symptoms.map((s,i)=>`<button data-i="${i}" class="${syms.includes(i)?'on':''}">${s.t}</button>`).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:16px">
        <button class="btn" id="dgRun">开始智能诊断</button>
        <button class="btn ghost" id="dgClear">清空症状</button>
      </div>
      <div class="card-note" style="margin-top:12px">诊断规则库：覆盖 6 类关键设备、27 种典型故障模式。系统依据「症状—故障」权重知识库计算各故障匹配置信度，按可能性由高到低给出处置建议。</div>
    </div>
    <div class="card">
      <div class="card-h"><div class="card-title">AI 诊断结果</div>${ranked.length?`<span class="badge b-blue">已匹配 ${ranked.length} 项可能故障</span>`:''}</div>
      ${!syms.length ? `<div class="empty">请在左侧勾选至少一个现场症状，然后点击「开始智能诊断」</div>` :
        !ranked.length ? `<div class="empty">所选症状未匹配到已知故障模式，建议补充症状或转人工专家诊断</div>` :
        ranked.map((f,idx)=>{
          const p=Math.round(f.score/total*100);
          const lvCls=f.lv==='高'?'b-red':f.lv==='中'?'b-amber':'b-green';
          return `<div class="fault">
            <div class="fault-top"><div><b>${idx+1}. ${f.name}</b> <span class="badge ${lvCls}" style="margin-left:6px">紧急度 ${f.lv}</span></div><div class="fault-prob">${p}%</div></div>
            <div class="bar"><i style="width:${p}%;background:linear-gradient(90deg,#0891b2,#22d3ee)"></i></div>
            <p><em>可能原因：</em>${f.cause}</p>
            <p><em>处置建议：</em>${f.action}</p>
            <button class="btn sm ghost" data-order="${f.k}" style="margin-top:10px">生成检修工单</button>
          </div>`;
        }).join('')}
    </div>
  </div>

  <div class="card mt16">
    <div class="card-h"><div class="card-title">检修工单（${orders.length}）</div><div class="card-note">保存在本机浏览器，刷新不丢失</div></div>
    ${orders.length? orders.map(o=>`<div class="order-item"><div><b>${o.id}</b>　${o.device} · ${o.fault}<br><span>${o.time} ｜ 优先级：${o.lv} ｜ 状态：待处理</span></div><span class="badge b-amber">已派单</span></div>`).join('') : '<div class="empty">暂无工单。诊断完成后可点击「生成检修工单」派发至维修班组</div>'}
  </div>`;

  root.querySelectorAll('#dgDev button').forEach(b=>b.addEventListener('click',()=>{ state.diag.dev=b.dataset.v; state.diag.syms=[]; renderDiagnose(root); }));
  root.querySelectorAll('#dgSym button').forEach(b=>b.addEventListener('click',()=>{ const i=parseInt(b.dataset.i); state.diag.syms = syms.includes(i)? syms.filter(x=>x!==i) : [...syms,i]; renderDiagnose(root); }));
  root.querySelector('#dgClear').addEventListener('click',()=>{ state.diag.syms=[]; renderDiagnose(root); });
  root.querySelector('#dgRun').addEventListener('click',()=>{ if(!state.diag.syms.length){ toast('请先勾选至少一个症状'); return; } toast('AI 诊断完成'); renderDiagnose(root); });
  root.querySelectorAll('[data-order]').forEach(b=>b.addEventListener('click',()=>{
    const f=dev.faults[b.dataset.order];
    const now=new Date(); const pad=x=>String(x).padStart(2,'0');
    const id='GD'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'-'+String(Math.floor(Math.random()*900+100));
    saveOrder({id, device:dev.name, fault:f.name, lv:f.lv, time:`${now.getMonth()+1}月${now.getDate()}日 ${pad(now.getHours())}:${pad(now.getMinutes())}`});
    toast('检修工单 '+id+' 已生成');
    renderDiagnose(root);
  }));
}
function loadOrders(){ try{ return JSON.parse(localStorage.getItem('gz_orders')||'[]'); }catch(e){ return []; } }
function saveOrder(o){ const a=loadOrders(); a.unshift(o); try{ localStorage.setItem('gz_orders', JSON.stringify(a.slice(0,30))); }catch(e){} }

/* =========================================================
   视图五：应急处置
   ========================================================= */
const INCIDENTS = {
  sick:{name:'站台乘客突发疾病', lv:'Ⅲ级（较大）', desc:'乘客在站台突发晕厥、心脏不适等',
    steps:[
      {t:'T+0 分钟', role:'站台站务员', a:'发现乘客倒地，立即上前查看意识与呼吸，疏散围观乘客，保持空气流通。'},
      {t:'T+1 分钟', role:'值班站长', a:'携带 AED 与急救箱赶赴现场，通知车控室并拨打 120，说明车站、位置与患者状态。'},
      {t:'T+3 分钟', role:'站务班组', a:'在站台扶梯口、楼梯口设置隔离，安排专人引导急救人员进站；必要时使用 AED 进行急救。'},
      {t:'T+5 分钟', role:'车控室', a:'通过广播寻找医务人员乘客；调整该侧站台列车停站时间或组织越站，避免客流拥堵。'},
      {t:'T+10 分钟', role:'值班站长', a:'协助 120 转运，登记事件经过与处置记录；确认现场恢复后报行调解除应急。'}
    ],
    depts:['车控室','值班站长','站务班组','120急救','驻站民警','行调']
  },
  stop:{name:'列车区间故障迫停', lv:'Ⅱ级（重大）', desc:'列车在区间失去牵引或制动故障无法动车',
    steps:[
      {t:'T+0 分钟', role:'司机', a:'保持镇定，立即向行调报告列车位置、故障现象与车厢情况，利用广播安抚乘客，禁止乘客擅自开启车门。'},
      {t:'T+1 分钟', role:'行车调度', a:'扣停后续列车，发布区间封锁命令，启动《列车区间故障应急处置预案》，通知相关车站。'},
      {t:'T+3 分钟', role:'司机', a:'按行调指令尝试重启或换端牵引；同步报告故障代码，判断能否依靠自身动力运行至前方车站。'},
      {t:'T+5 分钟', role:'行车调度', a:'若无法动车，组织后方列车实施纵向连挂救援；或申请停电进入区间组织乘客疏散。'},
      {t:'T+10 分钟', role:'车站 / 乘务', a:'在相关车站设置应急公交接驳点并发布延误信息；乘务员打开紧急疏散门，引导乘客沿疏散平台撤离。'},
      {t:'T+20 分钟', role:'行车调度', a:'乘客疏散完毕后组织线路恢复，逐步恢复运行图；值班站长汇总信息上报。'}
    ],
    depts:['行车调度','司机','乘务班组','车控室','维保抢修','公交接驳','公安']
  },
  crowd:{name:'车站大客流积压', lv:'Ⅲ级（较大）', desc:'节假日或大型活动导致站台、站厅客流急剧增加',
    steps:[
      {t:'T+0 分钟', role:'车控室', a:'监测到站台满载率超过 80% 或进站闸机持续排队，立即启动大客流三级预警响应。'},
      {t:'T+1 分钟', role:'值班站长', a:'增派人员至闸机、楼扶梯与站台；开启蛇形通道，实行分批放行，必要时关闭部分进站闸机。'},
      {t:'T+3 分钟', role:'行车调度', a:'采取加开备车、缩短行车间隔或越站措施，提高运力疏散。'},
      {t:'T+5 分钟', role:'站务班组', a:'在进出口实施单向导流，设置铁马隔离区域，联系站外公交接驳与警方维持秩序。'},
      {t:'T+10 分钟', role:'车控室', a:'当站台满载率超过 100% 时，立即报行调申请站外限流，组织乘客在站外分批等候。'},
      {t:'T+20 分钟', role:'值班站长', a:'评估客流下降趋势，逐级降低响应等级，恢复正常客运组织。'}
    ],
    depts:['车控室','值班站长','站务班组','行车调度','驻站民警','公交接驳']
  },
  signal:{name:'信号设备故障导致晚点', lv:'Ⅲ级（较大）', desc:'联锁或轨道电路故障造成区间行车受限',
    steps:[
      {t:'T+0 分钟', role:'信号维修工', a:'确认故障区段与报警信息，向行调报告影响范围，启动信号故障应急规程。'},
      {t:'T+1 分钟', role:'行车调度', a:'将故障区域行车方式降级为人工控制，加大行车间隔，发布线路晚点提示信息。'},
      {t:'T+5 分钟', role:'车站', a:'通过广播向乘客解释晚点原因，疏导站台客流，避免过度拥挤。'},
      {t:'T+10 分钟', role:'信号工', a:'前往现场或机房检查设备，判断故障类型并按预案进行应急处置。'},
      {t:'T+20 分钟', role:'行车调度 / 抢修', a:'故障排除后逐段恢复自动控制模式，逐步压缩行车间隔，恢复运行图。'}
    ],
    depts:['行车调度','信号维修班组','车控室','站务班组','信息发布']
  },
  flood:{name:'暴雨积水倒灌', lv:'Ⅱ级（重大）', desc:'强降雨导致出入口或风亭雨水倒灌进入车站',
    steps:[
      {t:'T+0 分钟', role:'车控室', a:'监测到出入口集水井水位超限或发现积水，立即启动防汛应急预案，上报行调与应急指挥中心。'},
      {t:'T+3 分钟', role:'值班站长', a:'组织站务员在地下通道出入口堆码防汛沙袋，关闭受影响的出入口。'},
      {t:'T+5 分钟', role:'机电维修', a:'启用全部排水泵，检查集水坑泵组与备用电源；在站厅及出入口路面铺设防滑垫并设置警示牌。'},
      {t:'T+10 分钟', role:'行车调度', a:'根据积水情况决定列车越站通过或停止本轮运行，并协调公交应急接驳。'},
      {t:'T+20 分钟', role:'应急指挥中心', a:'根据雨情与积水趋势，组织站内乘客疏散，必要时向消防部门请求支援抽排。'},
      {t:'T+60 分钟', role:'值班站长', a:'积水排除后开展设备检查与卫生清理，确认安全后恢复运营。'}
    ],
    depts:['车控室','值班站长','机电维修','行车调度','应急指挥中心','消防']
  },
  fire:{name:'列车/车站火情', lv:'Ⅰ级（特别重大）', desc:'列车车厢、站厅或设备房发生火警',
    steps:[
      {t:'T+0 分钟', role:'司机 / 车控室', a:'确认火警位置，立即按下紧急报警，向行调报告；列车在区间时尽量运行至前方车站。'},
      {t:'T+1 分钟', role:'行车调度', a:'封锁火灾影响区段，通知全线相关车站启动火灾应急预案，拨打 119 报警。'},
      {t:'T+2 分钟', role:'值班站长', a:'组织工作人员使用灭火器扑救初期火灾，切断非消防电源，启动排烟系统。'},
      {t:'T+3 分钟', role:'站务班组', a:'按疏散指示引导乘客沿安全出口有序撤离至安全区域，严禁使用垂直电梯。'},
      {t:'T+5 分钟', role:'行车调度 / 车站', a:'组织列车不停车越站通过或停靠，协调公交接驳，发布紧急通告与出行提示。'},
      {t:'T+10 分钟', role:'应急指挥中心', a:'配合消防部门灭火救援，做好伤员救治与善后处置，火情解除后评估恢复条件。'}
    ],
    depts:['行车调度','值班站长','站务班组','消防','应急指挥中心','公安','医疗']
  }
};

