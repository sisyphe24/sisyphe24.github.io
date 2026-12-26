const ROUTES = {
  overview:{title:'运营总览', sub:'天津轨道交通 · 全网运行态势一屏掌握', render:renderOverview},
  forecast:{title:'客流预测', sub:'AI 客流预测模型 · 多场景推演与预警建议', render:renderForecast},
  dispatch:{title:'行车调度', sub:'参数化运输能力测算 · 智能行车间隔推荐', render:renderDispatch},
  diagnose:{title:'设备诊断', sub:'症状驱动的智能故障诊断 · 自动生成检修工单', render:renderDiagnose},
  emergency:{title:'应急处置', sub:'典型突发事件 · AI 生成标准化处置流程', render:renderEmergency},
  assistant:{title:'智能客服', sub:'面向乘客的智能问答助手 · 7×24 小时在线', render:renderAssistant},
  energy:{title:'能耗分析', sub:'车站能耗透视 · AI 节能策略测算', render:renderEnergy}
};
/* ---------- 启动 ---------- */
try{ const c=JSON.parse(localStorage.getItem('gz_chat')||'[]'); if(Array.isArray(c)&&c.length) state.chat=c; }catch(e){}
if(!state.chat.length) state.chat=[{role:'bot',text:'您好，我是轨智云智能客服助手，很高兴为您服务！\n我可以帮您查询票价、首末班车时间、换乘路线、实时拥挤度、失物招领等信息，请问有什么可以帮您？'}];
router();
