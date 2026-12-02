# -*- coding: utf-8 -*-
"""在林业模板副本上做最小数据改造：只替换数据源与文字，不动 template/style/图表配置。"""
import io, os, re, sys, shutil

ROOT = r'E:/otherProject/energy_2612_v4/screen-template/src/view/home/components'
TPL = r'E:/otherProject/energy_2612_v4/.run/forestry_template_ref/src/view/home/components'

# 每次都从原始模板副本开始（item8 为手写离线地图，不覆盖），保证脚本可重复执行
for _i in (1, 2, 3, 4, 5, 6, 7, 9, 10):
    shutil.copyfile(os.path.join(TPL, 'item%d' % _i, 'index.vue'),
                    os.path.join(ROOT, 'item%d' % _i, 'index.vue'))

def patch(item, reps, regexps=()):
    p = os.path.join(ROOT, 'item%s' % item, 'index.vue')
    s = io.open(p, encoding='utf-8').read().replace('\r\n', '\n')
    orig = s
    for old, new in reps:
        n = s.count(old)
        if n == 0:
            print('  !! item%s literal MISSING : %s' % (item, old[:70].replace('\n', '\\n')))
            sys.exit(1)
        if n == 1:
            s = s.replace(old, new, 1)
        elif len(old) < 20 and '\n' not in old:
            # 短文字（图例/单位/标题）允许多处全局替换
            s = s.replace(old, new)
        else:
            print('  !! item%s literal x%d (ambiguous) : %s' % (item, n, old[:70].replace('\n', '\\n')))
            sys.exit(1)
    for pat, new in regexps:
        m = re.findall(pat, s, flags=re.S)
        if len(m) != 1:
            print('  !! item%s regex x%d : %s' % (item, len(m), pat[:70]))
            sys.exit(1)
        s = re.sub(pat, lambda _m, _n=new: _n, s, count=1, flags=re.S)
    if s == orig:
        print('  !! item%s no change' % item); sys.exit(1)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print('  item%-2s patched  (%d literals, %d blocks)' % (item, len(reps), len(regexps)))

IMPORT_ENERGY = "\nimport { screenState, current, STATIC } from '@/data/energy.js'"

# ---------------- item1 绿电供应构成（环形 + 树 + 可点击图例） ----------------
patch(1, [
    ("import { ref, computed, onMounted } from 'vue'",
     "import { ref, computed, onMounted, watch, nextTick } from 'vue'" + IMPORT_ENERGY),
    ("const name = ref('森林资源结构统计')", "const name = ref('绿电供应构成')"),
], [
    (r'// 初始化数据[\s\S]*?(?=// 点击切换显示/隐藏)',
     """// 数据源：绿电供应构成（6 类含外购绿电），随日/月/年周期联动
const buildList = () => {
  const rows = current().greenComposition || []
  return rows.map((item) => ({
    name: item.name,
    value: item.value,
    checked: true,
    color1: item.color1,
    color2: item.color2
  }))
}
const initData = () => { list.value = buildList() }
const getData = () => {
  list.value = buildList()
  nextTick(() => { echartsRef.value?.drawEcharts() })
}
watch(() => screenState.period, () => { getData() })

"""),
])

# ---------------- item2 分类用能趋势（双面积折线） ----------------
patch(2, [
    ("import { ref, onMounted, onBeforeUnmount } from 'vue'",
     "import { ref, onMounted, onBeforeUnmount, watch } from 'vue'" + IMPORT_ENERGY),
    ('年度造林', '当期用能'),
    ('生态修复', '同期用能'),
    ('万亩', 'tce'),
    ('${params[0].name} 年', '${params[0].name}'),
    ('// ============ lifecycle ============',
     "watch(() => screenState.period, () => { setTimeout(() => drawEcharts(), 80) })\n\n// ============ lifecycle ============"),
], [
    (r'// 生成最近7年[\s\S]*?(?=// 严格按照你指定的风格绘制图表)',
     """// 数据源：分类用能趋势（总体折标 tce），X 轴随日/月/年变粒度
function generateRandomData() {
  const t = current().energyTrendByType.total
  return t.x.map((name, i) => ({ name: name, value1: t.cur[i], value2: t.prev[i] }))
}

"""),
])
# 上面 '年度造林' 等在文件中出现多次，改用 replace_all 语义
p2 = os.path.join(ROOT, 'item2', 'index.vue')
s2 = io.open(p2, encoding='utf-8').read()
for a, b in [('年度造林', '当期用能'), ('生态修复', '同期用能'), ('万亩', 'tce')]:
    s2 = s2.replace(a, b)
io.open(p2, 'w', encoding='utf-8', newline='').write(s2)

# ---------------- item3 分类用能构成（渐变横柱） ----------------
patch(3, [
    ("import { ref, onMounted, onBeforeUnmount } from 'vue'",
     "import { ref, onMounted, onBeforeUnmount, watch } from 'vue'" + IMPORT_ENERGY),
    ("const nameList = ref(['松材线虫', '美国白蛾', '杨树天牛', '落叶病', '蛀干害虫'])",
     "const nameList = ref([])"),
    ('病虫害监测', '分类用能构成'),
    ('病虫害数量', '折标能耗'),
    ('// ============ lifecycle ============',
     "watch(() => screenState.period, () => { generateData(); setTimeout(() => drawEcharts(), 80) })\n\n// ============ lifecycle ============"),
], [
    (r'// 随机数方法[\s\S]*?(?=// 严格按照你指定的风格绘制图表)',
     """// 数据源：分类用能构成（原始量 × 折标系数 → tce），随周期联动
function generateData() {
  const bars = current().energyBars || []
  nameList.value = bars.map(b => b.name)
  chartData.value = bars.map(b => ({ name: b.name, value: b.tce }))
}

"""),
])

# ---------------- item4 能耗预警事件列表 ----------------
patch(4, [
    ('import Icon from "./icon.vue"', 'import Icon from "./icon.vue"\nimport { STATIC } from \'@/data/energy.js\''),
], [
    (r'// 林区告警模板[\s\S]*?(?=// 样式匹配)',
     """// 数据源：能耗预警事件（超标设备与用能异常）
const list = ref([])
const timer = ref(null)
const generateAlertData = () => { list.value = STATIC.ALERT_EVENTS.slice() }

"""),
    (r'// 样式匹配[\s\S]*?\n\}\n\n// 生命周期',
     """// 样式匹配
const getAlertClass = (level) => {
  switch (level) {
    case "超标预警": return "urgent-alert"
    case "用能异常": return "warning-alert"
    case "发电异常": return "warning-alert"
    case "设备异常": return "info-alert"
    case "指标提醒": return "success-alert"
    case "能耗波动": return "info-alert"
    default: return ""
  }
}

// 生命周期"""),
])

# ---------------- item5 分类绿电产能（柱 + 双线双轴） ----------------
patch(5, [
    ("import { ref, onMounted, onBeforeUnmount } from 'vue'",
     "import { ref, onMounted, onBeforeUnmount, watch } from 'vue'" + IMPORT_ENERGY),
    ('    let unit = "";\n    if (item.label === "林业碳汇") unit = " 万吨";\n    if (item.label === "生态修复投入" || item.label === "林业产业产值") unit = " 亿元";',
     '    let unit = " kWh";'),
    ('${title}月', '${title}'),
    ('// ============ lifecycle ============',
     "watch(() => screenState.period, () => { setTimeout(() => drawEcharts(), 80) })\n\n// ============ lifecycle ============"),
], [
    (r'  // 横轴 1-12月[\s\S]*?(?=  const option = \{)',
     """  // 数据源：分类绿电产能（X 轴随日/月/年变粒度）
  const g = current().greenTrendByPeriod
  const pv = g.pv, wind = g.wind, purchase = g.purchase
  const xData = pv.x
  const barColor = { color1: "rgba(255,180,95,0.95)", color2: "rgba(255,222,122,0.55)" }
  const carbonData = pv.generation.map(v => ({ value: v, ...barColor }))
  const repairData = wind.generation.map(v => Number(v).toFixed(2))
  const industryData = purchase.generation.map(v => Number(v).toFixed(2))

"""),
])
p5 = os.path.join(ROOT, 'item5', 'index.vue')
s5 = io.open(p5, encoding='utf-8').read()
for a, b in [('林业碳汇', '光伏发电量'), ('生态修复投入', '风电发电量'),
             ('林业产业产值', '外购绿电'), ('碳汇/万吨', '绿电/kWh'), ('产值/亿元', '辅轴/kWh')]:
    s5 = s5.replace(a, b)
io.open(p5, 'w', encoding='utf-8', newline='').write(s5)

# ---------------- item6 节能整改待办列表 ----------------
patch(6, [
    ('import Icon from "./icon.vue"', 'import Icon from "./icon.vue"\nimport { STATIC } from \'@/data/energy.js\''),
], [
    (r'// 林业任务模板[\s\S]*?(?=// 标签样式)',
     """// 数据源：节能整改待办
const list = ref([])
const timer = ref(null)
const generateAlertData = () => {
  list.value = STATIC.TODO_TASKS.map(t => ({ ...t, levelType: t.state }))
}

"""),
    (r'// 标签样式[\s\S]*?\n\}\n\n// 生命周期',
     """// 标签样式
const getAlertClass = (type) => {
  switch (type) {
    case "紧急": return "urgent-alert"
    case "进行中": return "warning-alert"
    case "待处理": return "info-alert"
    case "已排期": return "success-alert"
    default: return ""
  }
}

// 生命周期"""),
])

# ---------------- item7 四个 KPI 卡片 ----------------
patch(7, [
    ("import { ref, onMounted } from 'vue'",
     "import { ref, onMounted, watch } from 'vue'" + IMPORT_ENERGY),
    ('// 生命周期',
     "watch(() => screenState.period, () => { generateRandomData() })\n\n// 生命周期"),
], [
    (r'// 林业数据生成[\s\S]*?(?=// 获取图标元素)',
     """// 数据源：能源核心指标（随日/月/年周期联动）
function generateRandomData() {
  const k = current().kpis || []
  const icons = [icon1, icon2, icon3, icon4]
  topList.value = k.map((item, i) => {
    // 绿电总发电量原始为 kWh，展示换算为万kWh 以免长数字贴边溢出
    const isKwh = item.unit === 'kWh'
    return {
      name: item.label,
      value: isKwh ? +(item.value / 10000).toFixed(2) : item.value,
      unit: isKwh ? '万kWh' : item.unit,
      precision: (item.unit === '颗' || item.unit === '次') ? 0 : 2,
      lottie: icons[i]
    }
  })
}

"""),
])

# ---------------- item9 重点设备能耗明细表 ----------------
patch(9, [
    ("import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'",
     "import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'\nimport { STATIC } from '@/data/energy.js'"),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.forest }">林区</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.forest }">设备</div>'),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.area }">面积(万亩)</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.area }">折标能耗</div>'),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.rate }">覆盖率</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.rate }">占比</div>'),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.fire }">火险等级</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.fire }">单位能耗</div>'),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.pest }">病虫害率</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.pest }">指标值</div>'),
    ('<div class="tableHeadItem" :style="{ flex: colFlex.carbon }">碳汇(万吨)</div>',
     '<div class="tableHeadItem" :style="{ flex: colFlex.carbon }">超标率</div>'),
], [
    (r'// 生成10条林业随机数据[\s\S]*?(?=// 自动滚动)',
     """// 数据源：重点设备能耗明细（取自真实超标设备）
const generateForestList = () => {
  deviceList.value = STATIC.DEVICE_TABLE.map(r => ({
    forest: r.device,
    area: r.energy,
    rate: r.ratio,
    fireLevel: r.unit,
    pestRate: r.target,
    carbon: r.exceed,
    status: r.status
  }))
}

"""),
])

# ---------------- item10 用能考核完成率雷达 ----------------
patch(10, [
    ("import { ref, onMounted, onBeforeUnmount } from 'vue'",
     "import { ref, onMounted, onBeforeUnmount, watch } from 'vue'" + IMPORT_ENERGY),
    ("const chartTitle = '巡护任务完成率'", "const chartTitle = '用能考核完成率'"),
    ("  const currentWeekData = indicators.value.map(() => getRandomValue())\n  const lastWeekData = indicators.value.map(() => getRandomValue())",
     """  const factor = { day: 0.93, month: 0.97, year: 1 }[screenState.period] || 1
  const currentWeekData = STATIC.RADAR.current.map(v => +(v * factor).toFixed(1))
  const lastWeekData = STATIC.RADAR.previous.map(v => +(v * factor).toFixed(1))"""),
    ("data: ['本周', '上周']", "data: ['本期', '上期']"),
    ("name: '巡护任务完成率',", "name: '用能考核完成率',"),
    ("name: '本周',", "name: '本期',"),
    ("name: '上周',", "name: '上期',"),
    ('// ============ lifecycle ============',
     "watch(() => screenState.period, () => { setTimeout(() => drawEcharts(), 80) })\n\n// ============ lifecycle ============"),
], [
    (r"const indicators = ref\(\[[\s\S]*?\n\]\)",
     """const indicators = ref([
  { name: '电力', max: 100, unit: '%', color: '#00c2ff' },
  { name: '水耗', max: 100, unit: '%', color: '#00c2ff' },
  { name: '油料', max: 100, unit: '%', color: '#00c2ff' },
  { name: '燃气', max: 100, unit: '%', color: '#f9cf67' },
  { name: '吞吐量', max: 100, unit: '%', color: '#f9cf67' },
  { name: '碳排', max: 100, unit: '%', color: '#f9cf67' }
])"""),
])

print('\nALL PATCHES APPLIED')
