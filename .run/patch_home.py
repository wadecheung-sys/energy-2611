# -*- coding: utf-8 -*-
"""首页驾驶舱升级：left3「各月来港航次数」→「水电气油用量及占比（日/月/年）+ 碳排放 / 绿电」；right3「能源分析」增加日 / 月 / 年切换。"""
import re
p = 'src/pages/homePage/newhome.vue'
raw = open(p, 'rb').read(); nl = '\r\n' if b'\r\n' in raw else '\n'
s = raw.decode('utf-8').replace('\r\n', '\n')

# ---- left3 模板
a = s.index('        <div class="left3 e">')
b = s.index('        <div class="left4 e">')
left3 = '''        <div class="left3 e">
          <div class="titleimg">
            <div class="title">水电气油用量及占比</div>
            <div class="period-switch">
              <span v-for="p in periods" :key="p.value" :class="{ on: ptype === p.value }" @click="switchPeriod(p.value)">{{ p.name }}</span>
            </div>
          </div>
          <div class="ny-wrap">
            <div id="ny_pie" style="width: 46%; height: 15vh"></div>
            <div class="ny-list">
              <div class="ny-item" v-for="it in energyItems" :key="it.key">
                <span class="nm">{{ it.name }}</span>
                <span class="vl">{{ it.value }}</span>
                <span class="un">{{ it.unit }}</span>
                <span class="rt">{{ it.ratio }}%</span>
              </div>
            </div>
          </div>
          <div class="ny-carbon">
            <span>本期碳排放 <b>{{ carbon.total }}</b> tCO₂</span>
            <span class="sep">|</span>
            <span>绿电 <b>{{ carbon.greenKwh }}</b> 万kWh</span>
            <span class="sep">|</span>
            <span>绿电节碳 <b>{{ carbon.greenCarbon }}</b> tCO₂</span>
          </div>
        </div>
'''
s = s[:a] + left3 + s[b:]

# ---- right3 周期切换
old = '''          <div class="titleimg">
            <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
            <div class="title">能源分析</div>
          </div>
          <div class="main">
            <div
              v-for="i in btnList"'''
assert old in s, 'right3 title'
new = '''          <div class="titleimg">
            <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
            <div class="title">能源分析</div>
            <div class="period-switch r3ps">
              <span v-for="p in periods" :key="p.value" :class="{ on: ptype === p.value }" @click="switchPeriod(p.value)">{{ p.name }}</span>
            </div>
          </div>
          <div class="main">
            <div
              v-for="i in btnList"'''
s = s.replace(old, new)

# ---- data
old = '      btnList: [\n'
assert old in s
s = s.replace(old, '''      periods: [
        { name: '日', value: 'day' },
        { name: '月', value: 'month' },
        { name: '年', value: 'year' }
      ],
      ptype: 'year',
      energyItems: [],
      carbon: {},
      nyPie: null,
      btnList: [
''', 1)

# ---- 周期切换方法 + 首页能源数据
old = '    changeBtn(data) {\n      // console.log(data)\n'
assert old in s, 'changeBtn head'
s = s.replace(old, '''    /** 日 / 月 / 年切换：刷新水电气油占比与能源分析曲线 */
    switchPeriod(v) {
      if (this.ptype === v) return;
      this.ptype = v;
      this.getHomeEnergy();
      this.changeBtn(this.changebtndata);
    },
    /** 首页驾驶舱 · 水电气油用量及占比 + 碳排放 / 绿电（见 src/local/data/upgrade.js） */
    getHomeEnergy() {
      this.$get('php', 'upgrade/home_energy', { ptype: this.ptype }).then((res) => {
        if (res.status !== 200) return;
        this.energyItems = res.data.items;
        this.carbon = res.data.carbon;
        this.$nextTick(() => this.nyPieChart());
      });
    },
    nyPieChart() {
      const el = document.getElementById('ny_pie');
      if (!el) return;
      if (!this.nyPie) this.nyPie = this.$echarts.init(el);
      this.nyPie.setOption(
        {
          color: ['#16afe5', '#00d4c8', '#ffb14a', '#ff6b6b'],
          tooltip: { confine: true, trigger: 'item', formatter: '{b}<br/>{c}%（按折标煤）' },
          series: [
            {
              type: 'pie',
              radius: ['52%', '74%'],
              center: ['50%', '50%'],
              label: { show: false },
              itemStyle: { borderColor: '#061020', borderWidth: 2 },
              data: this.energyItems.map((i) => ({ name: i.name, value: i.ratio }))
            }
          ]
        },
        true
      );
    },
    changeBtn(data) {
      // console.log(data)
''', 1)

# ---- changeBtn：非年视图时按周期重算序列
old = '''      if (datas.current_year) {
        option.series[1].data = datas.current_year;
      }
      console.log("==========", option);
      this.sjfx(option);
'''
assert old in s, 'changeBtn tail'
new = '''      if (datas.current_year) {
        option.series[1].data = datas.current_year;
      }
      // 日 / 月 / 年：以当年月序列（11 月）为基准折算
      if (this.ptype !== 'year' && datas.current_year && datas.prev_year) {
        const mi = 10;
        const days = 30;
        const shape = [0.55,0.5,0.48,0.5,0.55,0.65,0.8,0.95,1.05,1.1,1.12,1.05,0.95,1.0,1.1,1.15,1.1,1.0,0.9,0.85,0.8,0.75,0.68,0.6];
        const jit = (i, k) => 0.9 + ((Math.sin(i * 12.9898 + k) * 43758.5453) % 1 + 1) % 1 * 0.2;
        const curBase = datas.current_year[mi] || 0;
        const prevBase = datas.prev_year[mi] || 0;
        if (this.ptype === 'month') {
          option.xAxis.data = Array.from({ length: days }, (_, i) => i + 1 + '日');
          option.series[1].data = Array.from({ length: days }, (_, i) => +(curBase / days * jit(i, 1)).toFixed(2));
          option.series[0].data = Array.from({ length: days }, (_, i) => +(prevBase / days * jit(i, 7)).toFixed(2));
        } else {
          option.xAxis.data = shape.map((_, i) => (i + 1) + ':00');
          option.series[1].data = shape.map((w, i) => +(curBase / days / 24 * w * 10).toFixed(2));
          option.series[0].data = shape.map((w, i) => +(prevBase / days / 24 * w * 10 * 0.97).toFixed(2));
        }
        option.series[0].name = option.series[0].name.replace('上年', '上期');
        option.series[1].name = option.series[1].name.replace('当年', '本期');
      }
      this.sjfx(option);
'''
s = s.replace(old, new)

# ---- 移除已删除的「各月来港航次数」图表初始化与 resize 保护
old = '          this.lghcs();\n'
assert old in s, 'lghcs call'
s = s.replace(old, '', 1)
old = '      this.lghcschart.resize();'
assert old in s, 'lghcs resize'
s = s.replace(old, '      if (this.lghcschart) this.lghcschart.resize();', 1)
old = '      this.nyPieChart();' 
# 首次加载：取首页能源数据（在 getOverallData 之后）
old = '''          this.loadLock = false;
        }
      );
    },
'''
assert old in s, 'getOverallData tail'
s = s.replace(old, '''          this.loadLock = false;
          this.getHomeEnergy();
        }
      );
    },
''', 1)

# ---- 样式：追加到 </style> 之前
style = '''
.titleimg { position: relative; }
/* 首页驾驶舱 · 水电气油用量及占比 / 周期切换 */
.period-switch {
  position: absolute;
  right: 6px;
  top: 4px;
  display: inline-flex;
  border: 1px solid rgba(46, 155, 255, 0.5);
  border-radius: 12px;
  overflow: hidden;
  z-index: 3;
  span {
    padding: 0 9px;
    font-size: 12px;
    line-height: 20px;
    color: #9fc3dd;
    cursor: pointer;
    &.on {
      background: #16afe5;
      color: #04121f;
      font-weight: 700;
    }
  }
  &.r3ps {
    right: 160px;
  }
}
.ny-wrap {
  display: flex;
  align-items: center;
  height: 17vh;
  .ny-list {
    flex: 1;
    padding-left: 6px;
    .ny-item {
      display: flex;
      align-items: baseline;
      font-size: 12px;
      line-height: 3.4vh;
      .nm {
        width: 18px;
        height: 18px;
        line-height: 18px;
        text-align: center;
        border-radius: 4px;
        margin-right: 6px;
        background: rgba(22, 175, 229, 0.25);
        color: #fff;
      }
      .vl {
        color: #ffffff;
        font-weight: 700;
        font-size: 14px;
        margin-right: 3px;
      }
      .un {
        color: #84b9d2;
        flex: 1;
      }
      .rt {
        color: #ffd633;
      }
    }
  }
}
.ny-carbon {
  margin-top: 4px;
  height: 3.6vh;
  line-height: 3.6vh;
  text-align: center;
  font-size: 12px;
  color: #9fc3dd;
  background: rgba(22, 175, 229, 0.1);
  border: 1px dashed rgba(46, 155, 255, 0.4);
  b {
    color: #ffffff;
    font-size: 14px;
    margin: 0 2px;
  }
  .sep {
    margin: 0 10px;
    color: #406080;
  }
}
</style>
'''
idx = s.rindex('</style>')
s = s[:idx] + style[1:]
open(p, 'wb').write(s.replace('\n', nl).encode('utf-8'))
print('newhome ok', repr(nl))
