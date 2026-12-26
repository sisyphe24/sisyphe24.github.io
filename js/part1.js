
/* =========================================================
   轨智云 · 城市轨道交通AI运营辅助平台  （单文件演示版）
   ========================================================= */
'use strict';

/* ---------- 基础数据：线网 ---------- */
const HOURS = [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
const DEMO_SCALE = 0.625; // 演示客流折算系数：把车站客流基数折算到与天津轨交线网日均规模相当的水平
const LINES = {
  L1:{name:'1号线',color:'#f87171',desc:'东西干线',terminus:'刘园 — 双桥河',run:66,cycle:140,flow:23500,cap:1460},
  L2:{name:'2号线',color:'#fbbf24',desc:'机场联络干线',terminus:'曹庄 — 滨海国际机场',run:52,cycle:112,flow:19800,cap:1460},
  L3:{name:'3号线',color:'#60a5fa',desc:'南北干线',terminus:'小淀 — 南站',run:50,cycle:108,flow:17500,cap:1460},
  L9:{name:'9号线',color:'#34d399',desc:'津滨轻轨',terminus:'天津站 — 东海路',run:52,cycle:112,flow:24500,cap:1460}
};
/* 真实车站：天津轨道交通 1、2、3、9 号线，共 94 座车站（含 3 座换乘站）
   客流基数 base 为课程设计演示用数值，按天津线网日均规模等比例折算，不代表官方数据 */
const STATIONS = {
  /* ---- 1 号线：刘园 → 双桥河（32 站） ---- */
  a01:{name:'刘园',x:60,y:48,base:26000,type:'居住区',lines:['L1']},
  a02:{name:'瑞景新苑',x:90.5,y:68.3,base:18000,type:'居住区',lines:['L1']},
  a03:{name:'佳园里',x:121,y:88.5,base:16000,type:'居住区',lines:['L1']},
  a04:{name:'本溪路',x:151.5,y:108.8,base:15000,type:'居住区',lines:['L1']},
  a05:{name:'勤俭道',x:182,y:129,base:17000,type:'居住区',lines:['L1']},
  a06:{name:'洪湖里',x:212.5,y:149.3,base:19000,type:'居住区',lines:['L1']},
  a07:{name:'西站',x:243,y:169.5,base:60000,type:'综合交通枢纽',lines:['L1']},
  a08:{name:'西北角',x:273.5,y:189.8,base:28000,type:'商业居住',lines:['L1']},
  a09:{name:'西南角',x:304,y:210,base:52000,type:'商业核心',lines:['L1','L2']},
  a10:{name:'二纬路',x:327.5,y:235.4,base:20000,type:'商业办公',lines:['L1']},
  a11:{name:'海光寺',x:351.1,y:260.8,base:50000,type:'商业医疗',lines:['L1']},
  a12:{name:'鞍山道',x:374.6,y:286.2,base:26000,type:'医疗商业',lines:['L1']},
  a13:{name:'营口道',x:398.2,y:311.5,base:64000,type:'商业核心',lines:['L1','L3']},
  a14:{name:'小白楼',x:421.7,y:336.9,base:34000,type:'商业办公',lines:['L1']},
  a15:{name:'下瓦房',x:445.2,y:362.3,base:58000,type:'综合换乘枢纽',lines:['L1']},
  a16:{name:'南楼',x:468.8,y:387.7,base:22000,type:'商业居住',lines:['L1']},
  a17:{name:'土城',x:492.3,y:413.1,base:23000,type:'居住商业',lines:['L1']},
  a18:{name:'陈塘庄',x:515.8,y:438.5,base:17000,type:'居住区',lines:['L1']},
  a19:{name:'复兴门',x:539.4,y:463.8,base:16000,type:'居住区',lines:['L1']},
  a20:{name:'华山里',x:562.9,y:489.2,base:15000,type:'居住区',lines:['L1']},
  a21:{name:'财经大学',x:586.5,y:514.6,base:28000,type:'高校',lines:['L1']},
  a22:{name:'双林',x:610,y:540,base:26000,type:'居住高校',lines:['L1']},
  a23:{name:'李楼',x:640,y:540,base:12000,type:'居住区',lines:['L1']},
  a24:{name:'梨双路北',x:670,y:540,base:9000,type:'居住区',lines:['L1']},
  a25:{name:'洪泥河东',x:700,y:540,base:8000,type:'居住区',lines:['L1']},
  a26:{name:'高庄子',x:730,y:540,base:9000,type:'居住区',lines:['L1']},
  a27:{name:'上郭庄',x:760,y:540,base:8000,type:'居住区',lines:['L1']},
  a28:{name:'国家会展中心',x:790,y:540,base:18000,type:'会展商务',lines:['L1']},
  a29:{name:'国瑞路',x:820,y:540,base:10000,type:'居住区',lines:['L1']},
  a30:{name:'东沽路',x:850,y:540,base:12000,type:'居住区',lines:['L1']},
  a31:{name:'咸水沽北',x:880,y:540,base:9000,type:'居住区',lines:['L1']},
  a32:{name:'双桥河',x:910,y:540,base:10000,type:'居住区',lines:['L1']},
  /* ---- 2 号线：曹庄 → 滨海国际机场（20 站，含西南角） ---- */
  b01:{name:'曹庄',x:40,y:210,base:15000,type:'居住区',lines:['L2']},
  b02:{name:'卞兴',x:84,y:210,base:12000,type:'居住区',lines:['L2']},
  b03:{name:'芥园西道',x:128,y:210,base:14000,type:'居住区',lines:['L2']},
  b04:{name:'咸阳路',x:172,y:210,base:15000,type:'居住区',lines:['L2']},
  b05:{name:'长虹公园',x:216,y:210,base:32000,type:'公园景区',lines:['L2']},
  b06:{name:'广开四马路',x:260,y:210,base:18000,type:'居住区',lines:['L2']},
  b07:{name:'鼓楼',x:348,y:210,base:32000,type:'文化旅游',lines:['L2']},
  b08:{name:'东南角',x:392,y:210,base:30000,type:'商业核心',lines:['L2']},
  b09:{name:'建国道',x:436,y:210,base:16000,type:'居住商业',lines:['L2']},
  b10:{name:'远洋国际中心',x:524,y:210,base:19000,type:'商业办公',lines:['L2']},
  b11:{name:'天津站',x:480,y:210,base:95000,type:'综合交通枢纽',lines:['L2','L3','L9']},
  b12:{name:'顺驰桥',x:568,y:210,base:17000,type:'居住区',lines:['L2']},
  b13:{name:'靖江路',x:612,y:210,base:28000,type:'居住商业',lines:['L2']},
  b14:{name:'翠阜新村',x:656,y:210,base:16000,type:'居住区',lines:['L2']},
  b15:{name:'屿东城',x:700,y:210,base:19000,type:'居住区',lines:['L2']},
  b16:{name:'登州路',x:744,y:210,base:13000,type:'居住区',lines:['L2']},
  b17:{name:'国山路',x:788,y:210,base:11000,type:'产业园区',lines:['L2']},
  b18:{name:'空港经济区',x:832,y:210,base:16000,type:'产业园区',lines:['L2']},
  b19:{name:'滨海国际机场',x:876,y:210,base:34000,type:'机场枢纽',lines:['L2']},
  /* ---- 3 号线：小淀 → 南站（25 站，含天津站、营口道） ---- */
  c01:{name:'小淀',x:480,y:30,base:13000,type:'居住区',lines:['L3']},
  c02:{name:'丰产河',x:480,y:50,base:9000,type:'居住区',lines:['L3']},
  c03:{name:'华北集团',x:480,y:70,base:14000,type:'产业园区',lines:['L3']},
  c04:{name:'天士力',x:480,y:90,base:12000,type:'产业园区',lines:['L3']},
  c05:{name:'宜兴埠',x:480,y:110,base:11000,type:'居住区',lines:['L3']},
  c06:{name:'铁东路',x:480,y:130,base:12000,type:'居住区',lines:['L3']},
  c07:{name:'北站',x:480,y:150,base:26000,type:'交通枢纽',lines:['L3']},
  c08:{name:'中山路',x:480,y:170,base:18000,type:'居住商业',lines:['L3']},
  c09:{name:'金狮桥',x:480,y:190,base:15000,type:'居住区',lines:['L3']},
  c10:{name:'津湾广场',x:452.7,y:244,base:16000,type:'商业景区',lines:['L3']},
  c11:{name:'和平路',x:425.3,y:278,base:28000,type:'商业核心',lines:['L3']},
  c12:{name:'西康路',x:375.7,y:336,base:17000,type:'居住商业',lines:['L3']},
  c13:{name:'吴家窑',x:353.3,y:360,base:16000,type:'居住区',lines:['L3']},
  c14:{name:'天塔',x:331,y:384,base:20000,type:'景区地标',lines:['L3']},
  c15:{name:'周邓纪念馆',x:308.7,y:408,base:15000,type:'文化设施',lines:['L3']},
  c16:{name:'红旗南路',x:286.3,y:432,base:22000,type:'居住商业',lines:['L3']},
  c17:{name:'王顶堤',x:264,y:456,base:18000,type:'居住区',lines:['L3']},
  c18:{name:'华苑',x:241.7,y:480,base:17000,type:'产业园区',lines:['L3']},
  c19:{name:'大学城',x:219.3,y:504,base:24000,type:'高校',lines:['L3']},
  c20:{name:'高新区',x:197,y:528,base:19000,type:'产业园区',lines:['L3']},
  c21:{name:'学府工业区',x:174.7,y:552,base:15000,type:'产业园区',lines:['L3']},
  c22:{name:'杨伍庄',x:152.3,y:576,base:11000,type:'居住区',lines:['L3']},
  c23:{name:'南站',x:130,y:600,base:34000,type:'高铁枢纽',lines:['L3']},
  /* ---- 9 号线（津滨轻轨）：天津站 → 东海路（21 站，含天津站） ---- */
  d01:{name:'大王庄',x:503,y:226,base:17000,type:'居住商业',lines:['L9']},
  d02:{name:'十一经路',x:526,y:242,base:19000,type:'商业办公',lines:['L9']},
  d03:{name:'直沽',x:549,y:258,base:21000,type:'居住商业',lines:['L9']},
  d04:{name:'东兴路',x:572,y:274,base:15000,type:'居住区',lines:['L9']},
  d05:{name:'中山门',x:595,y:290,base:20000,type:'居住区',lines:['L9']},
  d06:{name:'一号桥',x:618,y:306,base:13000,type:'居住区',lines:['L9']},
  d07:{name:'二号桥',x:641,y:322,base:12000,type:'居住区',lines:['L9']},
  d08:{name:'张贵庄',x:664,y:338,base:11000,type:'居住区',lines:['L9']},
  d09:{name:'新立',x:687,y:354,base:10000,type:'居住区',lines:['L9']},
  d10:{name:'东丽开发区',x:710,y:370,base:12000,type:'产业园区',lines:['L9']},
  d11:{name:'小东庄',x:733,y:386,base:8000,type:'居住区',lines:['L9']},
  d12:{name:'军粮城',x:756,y:402,base:9000,type:'居住区',lines:['L9']},
  d13:{name:'钢管公司',x:779,y:418,base:7000,type:'产业园区',lines:['L9']},
  d14:{name:'胡家园',x:802,y:434,base:8000,type:'居住区',lines:['L9']},
  d15:{name:'塘沽',x:825,y:450,base:17000,type:'商业核心',lines:['L9']},
  d16:{name:'泰达',x:848,y:466,base:19000,type:'产业园区',lines:['L9']},
  d17:{name:'市民广场',x:871,y:482,base:16000,type:'商业办公',lines:['L9']},
  d18:{name:'太湖路',x:894,y:498,base:10000,type:'居住区',lines:['L9']},
  d19:{name:'会展中心',x:917,y:514,base:11000,type:'会展商务',lines:['L9']},
  d20:{name:'东海路',x:940,y:530,base:8000,type:'滨海景区',lines:['L9']}
};
const LINE_PATHS = {
  L1:['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10','a11','a12','a13','a14','a15','a16','a17','a18','a19','a20','a21','a22','a23','a24','a25','a26','a27','a28','a29','a30','a31','a32'],
  L2:['b01','b02','b03','b04','b05','b06','a09','b07','b08','b09','b11','b10','b12','b13','b14','b15','b16','b17','b18','b19'],
  L3:['c01','c02','c03','c04','c05','c06','c07','c08','c09','b11','c10','c11','a13','c12','c13','c14','c15','c16','c17','c18','c19','c20','c21','c22','c23'],
  L9:['b11','d01','d02','d03','d04','d05','d06','d07','d08','d09','d10','d11','d12','d13','d14','d15','d16','d17','d18','d19','d20']
};
/* 地图文字标注：[dx, dy, text-anchor] */
const MAP_LABELS = {
  a01:[10,4,'start'], a07:[-10,-6,'end'], a09:[-10,22,'end'], a13:[-12,4,'end'], a15:[-12,16,'end'],
  a22:[0,22,'middle'], a28:[-10,26,'middle'], a32:[0,24,'middle'],
  b01:[0,22,'middle'], b05:[0,-12,'middle'], b07:[0,-12,'middle'], b08:[0,22,'middle'],
  b11:[14,-8,'start'], b13:[0,-12,'middle'], b19:[0,22,'middle'],
  c01:[12,2,'start'], c07:[12,4,'start'], c09:[-10,4,'end'], c14:[-12,4,'end'], c19:[-12,4,'end'], c23:[-10,4,'end'],
  d03:[10,-4,'start'], d15:[-10,16,'end'], d16:[10,-6,'start'], d20:[-4,-12,'middle']
};

/* 小时分布形态（按运营 6:00—23:00，共 18 个时段） */
const SHAPE_WEEKDAY = [0.020,0.090,0.150,0.080,0.045,0.040,0.045,0.045,0.040,0.045,0.055,0.100,0.140,0.075,0.045,0.030,0.020,0.010];
const SHAPE_WEEKEND = [0.020,0.040,0.060,0.075,0.090,0.095,0.085,0.080,0.080,0.075,0.075,0.070,0.065,0.055,0.035,0.020,0.015,0.015];
const sum = a => a.reduce((x,y)=>x+y,0);
const SHAPE_NORM = {weekday: SHAPE_WEEKDAY.map(v=>v/sum(SHAPE_WEEKDAY)), weekend: SHAPE_WEEKEND.map(v=>v/sum(SHAPE_WEEKEND))};

const WEATHER = {
  sunny:{name:'晴',f:1.00}, cloudy:{name:'多云',f:1.02}, rain:{name:'小雨',f:1.06},
  storm:{name:'暴雨',f:0.90}, snow:{name:'雨雪',f:0.95}
};
const EVENTS = { none:{name:'无',f:1.00}, show:{name:'演唱会 / 体育赛事',f:1.18}, holiday:{name:'节假日',f:1.12}, expo:{name:'会展活动',f:1.08} };
const DAYS = {weekday:{name:'工作日',f:1.00}, weekend:{name:'周末',f:0.86}};

const LEVELS = [
  {min:12000, name:'红色预警', cls:'b-red',    color:'#f87171', text:'客流严重积压，建议实施站外限流并启动应急响应'},
  {min:8000,  name:'橙色预警', cls:'b-orange', color:'#fb923c', text:'接近设计通行能力，建议加开列车、增派站务人员'},
  {min:5000,  name:'黄色预警', cls:'b-amber',  color:'#facc15', text:'客流较高，建议加强站台引导与闸机疏导'},
  {min:0,     name:'正常',     cls:'b-green',  color:'#34d399', text:'运营秩序正常，保持常态巡检'}
];
function levelOf(peak){ return LEVELS.find(l=>peak>=l.min); }

/* ---------- 通用工具 ---------- */
const $ = s => document.querySelector(s);
const fmt = (n,d=0) => Number(n).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct = (n,d=1) => (n*100).toFixed(d)+'%';
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),2200); }

/* ---------- AI 客流预测模型（演示用：时序形态 × 修正因子 + 确定性扰动） ---------- */
function predictStation(id, opt){
  const st = STATIONS[id];
  const day = (opt && opt.day) || 'weekday';
  const wt = WEATHER[(opt && opt.weather) || 'sunny'];
  const ev = EVENTS[(opt && opt.event) || 'none'];
  const daily = st.base * DEMO_SCALE * DAYS[day].f * wt.f * ev.f;
  const shape = SHAPE_NORM[day];
  const arr = HOURS.map((h,i)=>{
    let v = daily * shape[i];
    if (ev.name !== '无' && (h>=18 && h<=21)) v *= 1.10;           // 活动夜间加成
    if (wt.name === '暴雨' && (h>=7 && h<=9)) v *= 1.08;            // 暴雨早高峰更多选地铁
    const wob = Math.sin(st.base/1300 + i*1.73) * 0.035;            // 车站个性扰动
    return Math.max(0, Math.round(v * (1 + wob)));
  });
  const peakIdx = arr.indexOf(Math.max(...arr));
  const total = sum(arr);
  return {arr, daily:total, peak:arr[peakIdx], peakHour:HOURS[peakIdx], peakIdx, toRaw:[...arr]};
}
function actualLastWeek(id, opt, pred){
  return pred.arr.map((v,i)=> Math.round(v * (1 + Math.cos(i*2.13 + STATIONS[id].base/2000) * 0.055)));
}

/* =========================================================
   路由 & 外壳
   ========================================================= */

function currentRoute(){
  const h = (location.hash || '#/overview').replace('#/','').split('?')[0];
  return ROUTES[h] ? h : 'overview';
}
function router(){
  const r = currentRoute();
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active', el.dataset.r===r));
  $('#topTitle').textContent = ROUTES[r].title;
  $('#topSub').textContent = ROUTES[r].sub;
  ROUTES[r].render($('#view'));
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', router);

/* 顶部时钟 */
