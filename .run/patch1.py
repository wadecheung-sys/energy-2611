import io
def rw(p, pairs):
    s=io.open(p,'rb').read().decode('utf-8')
    for old,new,tag in pairs:
        old=old.replace('\n','\r\n'); new=new.replace('\n','\r\n')
        assert s.count(old)==1, tag+' '+str(s.count(old))
        s=s.replace(old,new)
    io.open(p,'wb').write(s.encode('utf-8')); print(p,'ok')
rw('config/prod.env.js',[("  // 百度地图密钥（浏览器端 AK，Referer 白名单需包含访问地址，如 localhost:8089）。留空 = 不请求百度地图，地图组件使用离线底图\n  BAIDU_MAP_AK: '\"\"',\n",''),'env'])
rw('index.html',[("    <!-- 百度地图脚本已改为按需加载：仅地图组件渲染时加载，密钥见 config/prod.env.js 的 BAIDU_MAP_AK；未配置或加载失败时使用离线底图 -->\n",
 "    <!-- 百度地图脚本已移除：原密钥对应应用已被停用（任何来源都会弹窗）；港区地图改用工程内置的离线卫星影像瓦片（static/geo/tiles） -->\n"),],'index')
p='src/components/map.vue'; s=io.open(p,'rb').read().decode('utf-8').replace('\r\n','\n').replace('\n','\r\n'); io.open(p,'wb').write(s.encode('utf-8'))
p='src/pages/colligation/colligationEnergy.vue'
rw(p,[
("    <!--地图-->\n    <div id=\"map\">\n      <!-- <v-map v-if=\"projectFactory.length\" :factorys=\"projectFactory\"></v-map> -->\n    </div>\n",
 "    <!--地图：港区影像（离线卫星瓦片）；「平面布置图」为可切换的另一视图-->\n    <div id=\"map\" v-show=\"!showPlan\">\n      <v-map :factorys=\"projectFactory\"></v-map>\n    </div>\n",'map'),
("      <div class=\"powerConsume_wrap\">\n        总能耗：\n        <span class=\"power_num\">{{totalDay}} tce</span>\n      </div>\n    </div>\n",
 "      <div class=\"powerConsume_wrap\">\n        总能耗：\n        <span class=\"power_num\">{{totalDay}} tce</span>\n      </div>\n      <span class=\"map-switch\" :title=\"showPlan ? '切换为港区影像地图' : '切换为平面布置图'\" @click=\"showPlan = !showPlan\">{{ showPlan ? '港区影像' : '平面布置图' }}</span>\n    </div>\n",'switch'),
("    <div class=\" index_toggle\">\n","    <div class=\" index_toggle\" v-show=\"showPlan\">\n",'toggle'),
("        indexBg: indexBg,\n","        indexBg: indexBg,\n        showPlan: false, //false = 港区影像地图；true = 平面布置图\n",'data'),
("  .collection-warp {\n    position: relative;\n    overflow: hidden;\n",
 "  .collection-warp {\n    position: relative;\n    overflow: hidden;\n    min-height: 100%;\n\n    // 地图层在底，平面布置图居中，统计条与图表面板在最上\n    #map {\n      position: absolute;\n      left: 0;\n      top: 0;\n      width: 100%;\n      height: 100%;\n      z-index: 1;\n    }\n    .map-switch {\n      position: absolute;\n      right: 60px;\n      top: 0;\n      padding: 4px 14px;\n      font-size: 14px;\n      line-height: 20px;\n      color: #eaf9ff;\n      border: 1px solid #015B99;\n      border-radius: 2px;\n      background: rgba(9, 20, 37, 0.75);\n      cursor: pointer;\n      &:hover {\n        color: #7bf8fa;\n        border-color: #7bf8fa;\n      }\n    }\n",'style-root'),
("    .count-line, .chart-box {\n      position: absolute;\n      width: 100%;\n    }\n","    .count-line, .chart-box {\n      position: absolute;\n      width: 100%;\n      z-index: 3;\n    }\n",'style-z'),
("    .index_toggle {\n        width: 100%;\n        height: 100%;\n        position: relative;\n        overflow: hidden;\n",
 "    .index_toggle {\n        width: 100%;\n        height: 100%;\n        position: relative;\n        z-index: 2;\n        overflow: hidden;\n",'style-index'),
])
