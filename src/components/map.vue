<template>
  <div class="warp map-warp" :class="['theme-' + theme, dragging ? 'is-dragging' : '']"
       @wheel.prevent="onWheel" @mousedown.prevent="onDragStart">
    <!-- 离线卫星影像瓦片层 -->
    <div class="tile-layer">
      <img v-for="t in tiles" :key="t.key" class="tile" :src="t.src" draggable="false"
           :style="{ left: t.left + 'px', top: t.top + 'px', width: t.size + 'px', height: t.size + 'px' }">
    </div>
    <!-- 点位 / 提示层（ECharts） -->
    <div id="bmap" ref="chart"></div>
    <!-- 工具条 -->
    <div class="map-tools">
      <span class="tool-btn" title="放大" @click="zoomBy(0.5)">+</span>
      <span class="tool-btn" title="缩小" @click="zoomBy(-0.5)">−</span>
      <span class="tool-btn" title="复位" @click="resetView">⟲</span>
      <span class="tool-btn tool-text" :title="'切换为' + (theme === 'dark' ? '原始影像' : '夜色') + '底图'"
            @click="theme = theme === 'dark' ? 'image' : 'dark'">{{ theme === 'dark' ? '影像' : '夜色' }}</span>
    </div>
    <div class="map-hint">滚轮缩放 · 拖拽平移 · 点击港区查看详情</div>
    <div class="map-attrib">影像来源：Esri World Imagery</div>
  </div>
</template>

<script>
  import * as pyr from '../utils/tilePyramid';
  import { PORT_AREAS } from '../local/data/portAreas';

  // 仅作为坐标系使用的“世界矩形”（墨卡托投影后的经纬度状坐标），本身不显示
  const GEO_NAME = '__port_tiles_geo__';
  function registerMercatorFrame (echarts) {
    if (echarts.getMap && echarts.getMap(GEO_NAME)) return;
    echarts.registerMap(GEO_NAME, {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [[[-180, 180], [-180, -180], [180, -180], [180, 180], [-180, 180]]]
        }
      }]
    });
  }

  function fmtNum (v) {
    if (v === undefined || v === null || v === '' || isNaN(Number(v))) return '—';
    return Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  export default {
    name: 'bmap',
    props: {
      // 港区点位：[{ id, name, point: [lng, lat], access: '1'|'0', energy: 综合能耗 tce, rank: 排名 }]
      // 不传或为空时使用唐山港默认港区数据
      factorys: { type: Array, default: function () { return []; } },
      type: { type: String, default: '' }
    },
    data () {
      return {
        view: { center: pyr.DEFAULT_VIEW.center.slice(), zoom: pyr.DEFAULT_VIEW.zoom },
        size: [800, 600],
        theme: 'dark',
        dragging: false
      };
    },
    computed: {
      points () {
        const list = (this.factorys && this.factorys.length) ? this.factorys : PORT_AREAS;
        return list.filter(function (f) { return f && f.point && f.point.length >= 2; }).map(function (f) {
          return {
            name: f.name,
            value: [f.point[0], pyr.projectY(f.point[1]), f.point[2] === undefined ? 1 : f.point[2]],
            id: f.id,
            access: f.access,
            energy: f.energy,
            rank: f.rank,
            label: { position: f.point[0] > pyr.LABEL_FLIP_LNG ? 'left' : 'right' }
          };
        });
      },
      activePoints () { return this.points.filter(function (p) { return p.access && p.access !== '0'; }); },
      inactivePoints () { return this.points.filter(function (p) { return !p.access || p.access === '0'; }); },
      tiles () { return pyr.listTiles(this.view, this.size[0], this.size[1]); }
    },
    watch: {
      points () { this.renderPoints(); }
    },
    mounted () {
      const self = this;
      this.measureSize();
      this.initChart();
      this.bindGlobalEvents();
      this.$nextTick(function () { self.measureSize(); self.chart.resize(); self.renderPoints(); });
    },
    beforeDestroy () {
      if (this._resizeHandler) window.removeEventListener('resize', this._resizeHandler);
      window.removeEventListener('mousemove', this._onDragMove);
      window.removeEventListener('mouseup', this._onDragEnd);
      if (this.chart) { this.chart.dispose(); this.chart = null; }
    },
    methods: {
      measureSize () {
        const el = this.$el;
        if (!el) return;
        this.size = [Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)];
      },
      initChart () {
        const self = this;
        const echarts = this.$echarts;
        registerMercatorFrame(echarts);
        this.chart = echarts.init(this.$refs.chart);
        this.renderPoints();
        this.chart.on('click', function (params) {
          const d = params.data;
          if (!d) return;
          if (d.access && d.access !== '0') {
            self.$router.push({ path: '/energyInfo', query: { id: d.id } }).catch(function () {});
          } else {
            self.$message('此港区还未开通,敬请期待');
          }
        });
      },
      // 点位层：已开通港区带涟漪，未开通港区为灰色点
      renderPoints () {
        if (!this.chart) return;
        const label = { show: true, formatter: '{b}', position: 'right', color: '#eaf9ff', fontSize: 13,
          textBorderColor: 'rgba(4,20,40,0.9)', textBorderWidth: 2, distance: 8 };
        const tooltip = {
          trigger: 'item',
          backgroundColor: 'rgba(9,20,37,0.92)',
          borderColor: '#015B99',
          textStyle: { color: '#e6f7ff' },
          formatter: function (p) {
            const d = p.data;
            if (!d) return '';
            if (!d.access || d.access === '0') {
              return '<b>' + d.name + '</b><p style="color:#8a94a6">规划建设中，暂未接入能耗数据</p>';
            }
            return '<b>' + d.name + '</b>' +
              '<p>综合能耗：' + fmtNum(d.energy) + ' tce</p>' +
              (d.rank ? '<p>用能排名：第 ' + d.rank + ' 名</p>' : '') +
              '<p style="color:#8a94a6">点击查看港区详情</p>';
          }
        };
        this.chart.setOption({
          animation: false,
          tooltip: tooltip,
          geo: this.geoOption(),
          series: [
            {
              name: '已开通港区',
              type: 'effectScatter',
              coordinateSystem: 'geo',
              data: this.activePoints,
              symbolSize: 12,
              rippleEffect: { brushType: 'stroke', scale: 3.2, period: 4 },
              showEffectOn: 'render',
              label: label,
              itemStyle: { color: '#7bf8fa', shadowBlur: 12, shadowColor: '#7bf8fa' },
              emphasis: { scale: 1.5 }
            },
            {
              name: '未开通港区',
              type: 'scatter',
              coordinateSystem: 'geo',
              data: this.inactivePoints,
              symbolSize: 9,
              label: Object.assign({}, label, { color: '#b8c2d0' }),
              itemStyle: { color: '#8a94a6', borderColor: '#0b1a2e', borderWidth: 2 },
              emphasis: { scale: 1.4 }
            }
          ]
        }, true);
      },
      // 坐标系与瓦片层对齐：像素比例 = 256 × 2^zoom / 360（经度方向），纬度方向经墨卡托换算后 1:1
      geoOption () {
        return {
          map: GEO_NAME,
          roam: false,
          silent: true,
          aspectScale: 1,
          layoutCenter: ['50%', '50%'],
          layoutSize: 256 * Math.pow(2, pyr.BASE_ZOOM),
          zoom: Math.pow(2, this.view.zoom - pyr.BASE_ZOOM),
          center: [this.view.center[0], pyr.projectY(this.view.center[1])],
          itemStyle: { areaColor: 'transparent', borderColor: 'transparent', borderWidth: 0 },
          label: { show: false },
          emphasis: { itemStyle: { areaColor: 'transparent' }, label: { show: false } }
        };
      },
      // 视野变化：瓦片层为响应式自动重算，这里同步坐标系
      applyView (view) {
        this.view = pyr.clampView(view);
        if (this.chart) this.chart.setOption({ geo: this.geoOption() });
      },
      zoomBy (delta) {
        this.applyView(pyr.zoomAround(this.view, this.view.zoom + delta, [this.size[0] / 2, this.size[1] / 2], this.size[0], this.size[1]));
      },
      resetView () {
        this.applyView({ center: pyr.DEFAULT_VIEW.center.slice(), zoom: pyr.DEFAULT_VIEW.zoom });
      },
      onWheel (e) {
        const rect = this.$el.getBoundingClientRect();
        const anchor = [e.clientX - rect.left, e.clientY - rect.top];
        const delta = e.deltaY > 0 ? -0.4 : 0.4;
        this.applyView(pyr.zoomAround(this.view, this.view.zoom + delta, anchor, this.size[0], this.size[1]));
      },
      onDragStart (e) {
        // 左键拖拽平移
        if (e.button !== 0) return;
        this._drag = { x: e.clientX, y: e.clientY, view: { center: this.view.center.slice(), zoom: this.view.zoom } };
        this.dragging = true;
      },
      onDragMove (e) {
        const d = this._drag;
        if (!d) return;
        this.applyView(pyr.panBy(d.view, e.clientX - d.x, e.clientY - d.y));
      },
      onDragEnd () {
        this._drag = null;
        this.dragging = false;
      },
      bindGlobalEvents () {
        const self = this;
        this._onDragMove = function (e) { self.onDragMove(e); };
        this._onDragEnd = function () { self.onDragEnd(); };
        this._resizeHandler = function () {
          self.measureSize();
          if (self.chart) self.chart.resize();
        };
        window.addEventListener('mousemove', this._onDragMove);
        window.addEventListener('mouseup', this._onDragEnd);
        window.addEventListener('resize', this._resizeHandler);
      }
    }
  };
</script>

<style scoped lang="scss">
  .map-warp {
    position: relative;
    overflow: hidden;
    height: 100%;
    min-height: 480px;
    background: #081734;
    cursor: grab;
    user-select: none;

    &.is-dragging { cursor: grabbing; }

    .tile-layer {
      position: absolute;
      left: 0;
      top: 0;
      right: 0;
      bottom: 0;
      background: #081734;

      .tile {
        position: absolute;
        display: block;
        pointer-events: none;
      }

      // 四周压暗，与页面深色底融合
      &::after {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        background: radial-gradient(ellipse at center, rgba(8, 23, 52, 0) 45%, rgba(8, 23, 52, 0.6) 100%);
      }
    }

    // 夜色：去色 → 棕褐 → 旋转到蓝色，得到低饱和的深蓝影像
    &.theme-dark .tile-layer .tile {
      filter: saturate(0.25) brightness(0.6) contrast(1.15) sepia(1) hue-rotate(175deg) saturate(2.2);
    }

    #bmap {
      position: absolute;
      left: 0;
      top: 0;
      right: 0;
      bottom: 0;
    }

    .map-tools {
      position: absolute;
      right: 12px;
      top: 12px;
      z-index: 3;
      display: flex;
      gap: 6px;

      .tool-btn {
        width: 30px;
        height: 30px;
        line-height: 28px;
        text-align: center;
        font-size: 18px;
        color: #eaf9ff;
        background: rgba(9, 20, 37, 0.75);
        border: 1px solid #015B99;
        border-radius: 2px;
        cursor: pointer;

        &:hover { color: #7bf8fa; border-color: #7bf8fa; }
      }
      .tool-text { width: auto; padding: 0 10px; font-size: 13px; }
    }

    .map-hint,
    .map-attrib {
      position: absolute;
      left: 12px;
      z-index: 3;
      font-size: 12px;
      color: rgba(234, 249, 255, 0.7);
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
      pointer-events: none;
    }
    .map-hint { bottom: 26px; }
    .map-attrib { bottom: 8px; color: rgba(234, 249, 255, 0.45); }
  }
</style>
