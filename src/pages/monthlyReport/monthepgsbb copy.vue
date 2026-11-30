<template>
  <!-- 月报表 -->
  <div class="con_wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="select_wrap condition-warp">
      <el-form :inline="true">
        <el-form-item label="选择日期：">
          <el-date-picker v-model="date_from" type="year" placeholder="请选择" align="right" format='yyyy'
            value-format="yyyy" :picker-options="pickerOptions0">
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <!-- <el-button type="primary" class="btn left" @click="initTable()">查询</el-button> -->
        </el-form-item>

        <div class="tool-box right">
          <ul class="tool-list">
            <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
            </el-button>
          </ul>
        </div>

      </el-form>
    </div>
    <div class="table_wrap" v-if="['2022', '2023', '2024', '2025'].includes(type)">
      <el-table :data="tableData1[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用电消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            :formatter="formatNumber"></el-table-column>
          <el-table-column prop="total" label="合计" width="180" :formatter="formatNumber"></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData2[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用油消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            :formatter="formatNumber"></el-table-column>
          <el-table-column prop="total" label="合计" width="180" :formatter="formatNumber"></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData3[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用水消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            :formatter="formatNumber"></el-table-column>
          <el-table-column prop="total" label="合计" width="180" :formatter="formatNumber"></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData4[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年能耗汇总统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            :formatter="formatNumber"></el-table-column>
          <el-table-column prop="total" label="合计" width="180" :formatter="formatNumber"></el-table-column>
        </el-table-column>
      </el-table>
    </div>
    <!-- <div class="table_wrap" v-else-if="['2024', '2025'].includes(type)">
      <el-table id="alermTable" :data="dianData" min-height="600" border style="width: 100%;margin-bottom: 30px;"
        :span-method="arraySpanMethod" :row-class-name="tabRowClassName" :cell-class-name="cellstyle">
        <el-table-column prop="date" label="电" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>
          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" :data="youData" min-height="600" border style="width: 100%;margin-bottom: 30px;"
        :span-method="arraySpanMethod" :row-class-name="tabRowClassName" :cell-class-name="cellstyle">
        <el-table-column prop="date" label="油" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>

          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="升" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" :data="shuiData" min-height="600" border style="width: 100%;margin-bottom: 30px;"
        :span-method="arraySpanMethod" :row-class-name="tabRowClassName" :cell-class-name="cellstyle">
        <el-table-column prop="date" label="水" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>

          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" :data="huizong" min-height="600" border style="width: 100%;margin-bottom: 30px;"
        :span-method="arraySpanMethod" :row-class-name="tabRowClassName" :cell-class-name="cellstyle">
        <el-table-column prop="date" label="汇总统计表" width="100%">
          <el-table-column prop="label" label="名称" width="120">
          </el-table-column>
          <el-table-column prop="yue1" label="1月份" width="100">
          </el-table-column>
          <el-table-column prop="yue2" label="2月份" width="100">
          </el-table-column>
          <el-table-column prop="yue3" label="3月份" width="100">
          </el-table-column>
          <el-table-column prop="yue4" label="4月份" width="100">
          </el-table-column>
          <el-table-column prop="yue5" label="5月份" width="100">
          </el-table-column>
          <el-table-column prop="yue6" label="6月份" width="100">
          </el-table-column>
          <el-table-column prop="yue7" label="7月份" width="100">
          </el-table-column>
          <el-table-column prop="yue8" label="8月份" width="100">
          </el-table-column>
          <el-table-column prop="yue9" label="9月份" width="100">
          </el-table-column>
          <el-table-column prop="yue10" label="10月份" width="100">
          </el-table-column>
          <el-table-column prop="yue11" label="11月份" width="100">
          </el-table-column>
          <el-table-column prop="yue12" label="12月份" width="100">
          </el-table-column>
          <el-table-column prop="hj" label="合计" width="100">
          </el-table-column>
          <el-table-column prop="zb" label="与指标对比" width="100">
          </el-table-column>
          <el-table-column prop="jcb" label="节超比" width="100">
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
          </el-table-column>
        </el-table-column>
      </el-table>
    </div> -->
    <div class="table_wrap" v-else>
      <el-table id="alermTable" v-for="(table, key) in dianData" :data="table" min-height="600" border
        style="width: 100%;margin-bottom: 30px;" :span-method="arraySpanMethod" :row-class-name="tabRowClassName"
        :cell-class-name="cellstyle">
        <el-table-column prop="date" :label="key" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>
          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="万度" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" v-for="(table, key) in youData" :data="table" min-height="600" border
        style="width: 100%;margin-bottom: 30px;" :span-method="arraySpanMethod" :row-class-name="tabRowClassName"
        :cell-class-name="cellstyle">
        <el-table-column prop="date" :label="key" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>

          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="升" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="升" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" v-for="(table, key) in shuiData" :data="table" min-height="600" border
        style="width: 100%;margin-bottom: 30px;" :span-method="arraySpanMethod" :row-class-name="tabRowClassName"
        :cell-class-name="cellstyle">
        <el-table-column prop="date" :label="key" width="100%">
          <el-table-column prop="label" label="名称" width="120"></el-table-column>

          <el-table-column prop="" label="1月份" width="100">
            <el-table-column prop="montha1" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb1" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc1" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="2月份" width="100">
            <el-table-column prop="montha2" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb2" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc2" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="3月份" width="100">
            <el-table-column prop="montha3" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb3" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc3" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="4月份" width="100">
            <el-table-column prop="montha4" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb4" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc4" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="5月份" width="100">
            <el-table-column prop="montha5" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb5" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc5" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="6月份" width="100">
            <el-table-column prop="montha6" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb6" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc6" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="7月份" width="100">
            <el-table-column prop="montha7" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb7" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc7" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="8月份" width="100">
            <el-table-column prop="montha8" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb8" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc8" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="9月份" width="100">
            <el-table-column prop="montha9" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb9" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc9" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="10月份" width="100">
            <el-table-column prop="montha10" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb10" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc10" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="11月份" width="100">
            <el-table-column prop="montha11" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb11" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc11" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="12月份" width="100">
            <el-table-column prop="montha12" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthb12" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthc12" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>
          <el-table-column prop="" label="合计" width="100">
            <el-table-column prop="monthasum" label="吨" width="100"></el-table-column>
            <el-table-column prop="monthbsum" label="标准煤（吨）" width="100"></el-table-column>
            <el-table-column prop="monthcsum" label="CO2（吨）" width="100"></el-table-column>
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
            <el-table-column prop="bz" label="" width="100">
            </el-table-column>
          </el-table-column>
        </el-table-column>
      </el-table>

      <el-table id="alermTable" :data="huizong" min-height="600" border style="width: 100%;margin-bottom: 30px;"
        :span-method="arraySpanMethod" :row-class-name="tabRowClassName" :cell-class-name="cellstyle">
        <el-table-column prop="date" label="汇总统计表" width="100%">
          <el-table-column prop="label" label="名称" width="120">
          </el-table-column>
          <el-table-column prop="yue1" label="1月份" width="100">
          </el-table-column>
          <el-table-column prop="yue2" label="2月份" width="100">
          </el-table-column>
          <el-table-column prop="yue3" label="3月份" width="100">
          </el-table-column>
          <el-table-column prop="yue4" label="4月份" width="100">
          </el-table-column>
          <el-table-column prop="yue5" label="5月份" width="100">
          </el-table-column>
          <el-table-column prop="yue6" label="6月份" width="100">
          </el-table-column>
          <el-table-column prop="yue7" label="7月份" width="100">
          </el-table-column>
          <el-table-column prop="yue8" label="8月份" width="100">
          </el-table-column>
          <el-table-column prop="yue9" label="9月份" width="100">
          </el-table-column>
          <el-table-column prop="yue10" label="10月份" width="100">
          </el-table-column>
          <el-table-column prop="yue11" label="11月份" width="100">
          </el-table-column>
          <el-table-column prop="yue12" label="12月份" width="100">
          </el-table-column>
          <el-table-column prop="hj" label="合计" width="100">
          </el-table-column>
          <el-table-column prop="zb" label="与指标对比" width="100">
          </el-table-column>
          <el-table-column prop="jcb" label="节超比" width="100">
          </el-table-column>

          <el-table-column prop="" label="备注" width="100">
          </el-table-column>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script>
import emptyData from '@/pages/common/empty';
export default {
  name: 'monthepkb',
  components: { emptyData },
  data: function () {
    return {
      loadLock: false,
      dianData: [],
      youData: [],
      shuiData: [],
      huizong: [],
      pickerOptions0: {
        disabledDate: (time) => {
          return time.getTime() > Date.now();
        }
      },
      date_from: '2025',
      loadingBtnFlag: '1', 	//'1':没有loading，'2'下载loading '3'打印loading
      type: '2025',
      months: [
        '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'
      ],
      // 用电
      tableData1: {
        '2022': [
          {
            label: '电能消耗合计（万kWh）',
            values: [203.44, 186.95, 178.74, 168.49, 188.89, 178.03, 186.82, 187.68, 176.01, 149.23, 169.06, 165.63],
            total: 2138.96
          },
          {
            label: '装卸生产（万kWh）',
            values: [148.16, 137.65, 130.24, 118.04, 141.01, 129.55, 132.85, 141.72, 130.68, 111.97, 122.28, 125.72],
            total: 1569.87
          },
          {
            label: '岸桥（万kWh）',
            values: [53.12, 49.96, 50.68, 42.36, 57.77, 52.48, 54.69, 58.55, 54.61, 43.25, 45.36, 48.68],
            total: 611.51
          },
          {
            label: '场桥（万kWh）',
            values: [62.25, 64.22, 61.29, 67.99, 72.90, 61.40, 60.76, 76.59, 52.74, 50.03, 47.43, 45.05],
            total: 722.62
          },
          {
            label: '人工轨道吊（万kWh）',
            values: [30.87, 30.87, 28.59, 30.78, 33.01, 32.75, 25.58, 32.49, 22.39, 21.39, 20.66, 21.99],
            total: 331.37
          },
          {
            label: '自动化轨道吊（万kWh）',
            values: [27.44, 28.99, 29.22, 33.44, 35.37, 24.88, 31.20, 40.22, 26.98, 25.40, 23.61, 19.59],
            total: 346.35
          },
          {
            label: '电动轮胎吊（万kWh）',
            values: [3.94, 4.36, 3.48, 3.76, 4.51, 3.77, 3.98, 3.88, 3.37, 3.23, 3.16, 3.46],
            total: 44.90
          },
          {
            label: '现场照明（万kWh）',
            values: [26.51, 22.64, 18.92, 20.45, 17.69, 16.65, 15.74, 17.65, 18.93, 18.46, 21.65, 20.45],
            total: 235.74
          },
          {
            label: '辅助生产（万kWh）',
            values: [55.28, 49.30, 48.50, 50.45, 47.88, 48.48, 53.97, 45.96, 45.33, 37.26, 46.78, 39.91],
            total: 569.09
          },
          {
            label: '生产办公楼（万kWh）',
            values: [23.04, 20.54, 19.86, 21.53, 19.38, 18.57, 20.36, 19.45, 18.82, 18.35, 20.53, 18.31],
            total: 238.75
          },
          {
            label: '候工楼及给排水（万kWh）',
            values: [31.38, 27.91, 27.81, 28.07, 27.72, 29.1, 32.88, 25.77, 25.75, 18.09, 25.34, 20.64],
            total: 320.45
          },
          {
            label: '路灯等设施（万kWh）',
            values: [0.86, 0.85, 0.83, 0.85, 0.78, 0.81, 0.73, 0.74, 0.76, 0.82, 0.91, 0.95],
            total: 9.89
          },
          {
            label: '标准煤（吨）合计（tce）',
            values: [250.03, 229.76, 219.67, 207.08, 232.14, 218.79, 229.61, 230.66, 216.32, 183.40, 207.77, 203.56],
            total: 2628.78
          },
          {
            label: '装卸生产（tce）',
            values: [182.09, 169.17, 160.06, 145.07, 173.30, 159.22, 163.27, 174.17, 160.61, 137.61, 150.28, 154.51],
            total: 1929.37
          },
          {
            label: '辅助生产（tce）',
            values: [67.94, 60.58, 59.61, 62.00, 58.84, 59.58, 66.33, 56.48, 55.71, 45.79, 57.49, 49.05],
            total: 699.41
          },
          {
            label: 'CO2（吨）',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            total: 0
          }
        ],
        '2023': [
          {
            label: '电能消耗合计（万kWh）',
            values: [203.2, 172.59, 174.68, 192.72, 173.37, 180.46, 203.71, 193.28, 176.81, 192.09, 200.38, 192.14],
            total: 2255.44
          },
          {
            label: '装卸生产（万kWh）',
            values: [158.21, 124.32, 128.31, 150.27, 128.67, 131.66, 147.68, 136.88, 134.99, 142.19, 149.18, 145.58],
            total: 1677.94
          },
          {
            label: '岸桥（万kWh）',
            values: [66.65, 45.64, 53.38, 62.78, 53.61, 52.48, 61.88, 54.26, 55.25, 56.71, 59.16, 58.67],
            total: 680.47
          },
          {
            label: '场桥（万kWh）',
            values: [53.04, 49.06, 64.06, 61.82, 67.39, 68.35, 70.34, 71.4, 48.87, 73.17, 74.16, 67.88],
            total: 769.54
          },
          {
            label: '人工轨道吊（万kWh）',
            values: [25.01, 23.47, 22.83, 24.69, 23.78, 27.35, 35.1, 35.82, 14.64, 28.34, 28.84, 24.92],
            total: 314.78
          },
          {
            label: '自动化轨道吊（万kWh）',
            values: [24.13, 21.85, 37.55, 33.6, 40.75, 38.15, 33.09, 33.05, 32.15, 42.62, 42.66, 41.13],
            total: 420.74
          },
          {
            label: '电动轮胎吊（万kWh）',
            values: [3.9, 3.73, 3.68, 3.54, 2.86, 2.85, 2.15, 2.54, 2.08, 2.21, 2.66, 1.82],
            total: 34.02
          },
          {
            label: '现场照明（万kWh）',
            values: [18.35, 21.45, 18.24, 20.45, 18.93, 17.76, 18.35, 17.53, 16.93, 17.85, 21.64, 20.45],
            total: 227.93
          },
          {
            label: '辅助生产（万kWh）',
            values: [44.99, 48.27, 46.37, 42.45, 44.7, 48.8, 56.03, 56.4, 41.82, 49.9, 51.2, 46.56],
            total: 577.5
          },
          {
            label: '生产办公楼（万kWh）',
            values: [24.63, 22.56, 20.85, 19.54, 18.82, 18.87, 20.48, 21.33, 16.77, 21.63, 21.54, 20.34],
            total: 247.36
          },
          {
            label: '候工楼及给排水（万kWh）',
            values: [19.48, 24.93, 24.77, 22.19, 25.12, 29.12, 34.83, 34.31, 24.35, 27.57, 28.88, 25.41],
            total: 320.96
          },
          {
            label: '路灯等设施（万kWh）',
            values: [0.88, 0.78, 0.75, 0.72, 0.76, 0.81, 0.72, 0.76, 0.71, 0.7, 0.78, 0.81],
            total: 9.18
          },
          {
            label: '标准煤（吨）合计（tce）',
            values: [249.73, 212.12, 214.68, 236.86, 213.07, 221.78, 250.37, 237.54, 217.3, 236.08, 246.27, 236.14],
            total: 2771.93
          },
          {
            label: '装卸生产（tce）',
            values: [194.44, 152.79, 157.69, 184.68, 158.14, 161.81, 181.5, 168.23, 165.9, 174.75, 183.34, 178.92],
            total: 2062.19
          },
          {
            label: '辅助生产（tce）',
            values: [55.29, 59.33, 56.99, 52.17, 54.94, 59.97, 68.87, 69.31, 51.4, 61.33, 62.92, 57.22],
            total: 709.74
          },
          {
            label: 'CO2（吨）',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            total: 0
          },
        ],
        '2024': [{
          label: '电能消耗合计（万kWh）',
          values: [249.93, 199.52, 214.56, 190.05, 233.56, 236.74, 255.16, 253.38, 241.12, 241.4, 231.53, 279.53],
          total: 2826.48
        }, {
          label: '装卸生产（万kWh）',
          values: [146.43, 160.73, 188.06, 160.95, 214.39, 207.91, 217.99, 214.21, 206.65, 210.85, 195.72, 232.27],
          total: 2413.81
        }, {
          label: '岸桥（万kWh）',
          values: [68.4, 61.25, 66.73, 67.31, 86.88, 90.06, 86.14, 82.34, 83.59, 83.7, 76.09, 90.7],
          total: 943.19
        }, {
          label: '场桥（万kWh）',
          values: [67.2, 61.48, 70.81, 62.5, 67.35, 68.98, 70.92, 69.29, 70.19, 64.21, 60.32, 68.38],
          total: 801.62
        }, {
          label: '人工轨道吊（万kWh）',
          values: [25.68, 25.65, 26.76, 27.75, 31.73, 26.31, 31.99, 28.13, 34.23, 31.74, 28.05, 30.13],
          total: 348.15
        }, {
          label: '自动化轨道吊（万kWh）',
          values: [38.01, 33.05, 41.36, 32.23, 33.05, 40.3, 36.38, 38.3, 33.37, 28.71, 29.72, 35.32],
          total: 419.8
        }, {
          label: '电动轮胎吊（万kWh）',
          values: [3.51, 2.78, 2.69, 2.52, 2.57, 2.37, 2.55, 2.86, 2.59, 3.76, 2.55, 2.93],
          total: 33.68
        }, {
          label: '现场照明（万kWh）',
          values: [10.83, 13.09, 14.28, 11.65, 8.5, 7.87, 8.12, 7.54, 10.14, 11.92, 12.2, 14.62],
          total: 130.74
        }, {
          label: '公司电车（万kWh）',
          values: [1.86, 1.49, 1.81, 0.62, 2.82, 3.86, 3.39, 1.4, 1.09, 2.49, 3.32, 3.93],
          total: 28.09
        }, {
          label: '协力电车（万kWh）',
          values: [55.79, 23.42, 34.43, 18.87, 48.85, 37.14, 49.42, 53.64, 41.63, 48.54, 43.79, 54.64],
          total: 510.17
        }, {
          label: '辅助生产（万kWh）',
          values: [45.85, 38.79, 26.5, 29.1, 19.17, 28.83, 37.17, 39.17, 34.47, 30.55, 35.81, 47.26],
          total: 412.67
        }, {
          label: '生产办公楼（万kWh）',
          values: [15.67, 14.34, 10.06, 13.47, 13.47, 13.85, 16.75, 16.72, 14.94, 14.34, 14.15, 18.85],
          total: 176.61
        }, {
          label: '候工楼及给排水（万kWh）',
          values: [28.69, 23.26, 15.39, 14.62, 4.92, 14.34, 19.71, 21.86, 18.65, 15.11, 20.52, 27.22],
          total: 224.29
        }, {
          label: '路灯等设施（万kWh）',
          values: [1.49, 1.19, 1.05, 1.01, 0.78, 0.64, 0.71, 0.59, 0.88, 1.1, 1.14, 1.19],
          total: 11.77
        }, {
          label: '标准煤（吨）合计（tce）',
          values: [307.17, 245.21, 263.69, 233.57, 287.04, 290.95, 313.59, 311.4, 296.34, 296.68, 284.55, 343.54],
          total: 3473.74
        }, {
          label: '装卸生产（tce）',
          values: [250.82, 197.54, 231.12, 197.8, 263.48, 255.52, 267.91, 263.26, 253.97, 259.14, 240.54, 285.46],
          total: 2966.57
        }, {
          label: '辅助生产（tce）',
          values: [56.35, 47.67, 32.57, 35.76, 23.56, 35.43, 45.68, 48.14, 42.36, 37.55, 44.01, 58.08],
          total: 507.17
        }, {
          label: 'CO2（吨）',
          values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          total: 0
        },
        ],
        '2025': [{
          label: '电能消耗合计（万kWh）',
          values: [272.41, 263.75, 274.02, 247.36, 309.29, 0, 0, 0, 0, 0, 0, 0],
          total: 1057.55
        },
        {
          label: '装卸生产（万kWh）',
          values: [225.27, 222.01, 247.52, 218.26, 270.18, 0, 0, 0, 0, 0, 0, 0],
          total: 913.07
        },
        {
          label: '岸桥（万kWh）',
          values: [85.76, 79.26, 82.04, 78.62, 87.08, 0, 0, 0, 0, 0, 0, 0],
          total: 325.68
        },
        {
          label: '场桥（万kWh）',
          values: [65.97, 65.27, 78.26, 68.69, 103.84, 0, 0, 0, 0, 0, 0, 0],
          total: 278.19
        },
        {
          label: '人工轨道吊（万kWh）',
          values: [28.17, 28.17, 37.5, 28.18, 37.25, 0, 0, 0, 0, 0, 0, 0],
          total: 122.02
        },
        {
          label: '自动化轨道吊（万kWh）',
          values: [34.91, 34.43, 37.63, 37.74, 63.53, 0, 0, 0, 0, 0, 0, 0],
          total: 144.71
        },
        {
          label: '电动轮胎吊（万kWh）',
          values: [2.89, 2.67, 3.13, 2.77, 3.06, 0, 0, 0, 0, 0, 0, 0],
          total: 11.46
        },
        {
          label: '现场照明（万kWh）',
          values: [14.49, 12.67, 11.2, 9.27, 9.96, 0, 0, 0, 0, 0, 0, 0],
          total: 47.63
        },
        {
          label: '公司电车（万kWh）',
          values: [3.42, 2.92, 2.92, 1.85, 3.02, 0, 0, 0, 0, 0, 0, 0],
          total: 11.1
        },
        {
          label: '协力电车（万kWh）',
          values: [55.63, 61.89, 73.11, 59.84, 66.29, 0, 0, 0, 0, 0, 0, 0],
          total: 250.47
        },
        {
          label: '辅助生产（万kWh）',
          values: [47.14, 41.74, 26.5, 29.1, 39.11, 0, 0, 0, 0, 0, 0, 0],
          total: 144.48
        },
        {
          label: '生产办公楼（万kWh）',
          values: [16.16, 17.22, 10.06, 13.47, 16, 0, 0, 0, 0, 0, 0, 0],
          total: 56.91
        },
        {
          label: '候工楼及给排水（万kWh）',
          values: [29.77, 23.5, 15.39, 14.62, 22.11, 0, 0, 0, 0, 0, 0, 0],
          total: 83.28
        },
        {
          label: '路灯等设施（万kWh）',
          values: [1.21, 1.02, 1.05, 1.01, 1, 0, 0, 0, 0, 0, 0, 0],
          total: 4.29
        },
        {
          label: '标准煤（吨）合计（tce）',
          values: [334.79, 324.15, 336.77, 304.01, 380.12, 0, 0, 0, 0, 0, 0, 0],
          total: 1299.73
        },
        {
          label: '装卸生产（tce）',
          values: [276.86, 272.86, 304.21, 268.24, 332.06, 0, 0, 0, 0, 0, 0, 0],
          total: 1122.16
        },
        {
          label: '辅助生产（tce）',
          values: [57.94, 51.3, 32.57, 35.76, 48.06, 0, 0, 0, 0, 0, 0, 0],
          total: 177.57
        },
        {
          label: 'CO2（吨）',
          values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          total: 0
        },]
      },
      // 用油
      tableData2: {
        '2022': [
          {
            label: '汽油（升）',
            values: [2658, 3452, 3256, 3168, 2877, 2690, 3222, 3222, 2250, 3122, 3120, 3150],
            total: 36187
          },
          {
            label: '标准煤（吨）',
            values: [2.89, 3.76, 3.55, 3.45, 3.13, 2.93, 3.51, 3.51, 2.45, 3.4, 3.4, 3.43],
            total: 39.4
          },
          {
            label: 'CO2（吨）',
            values: [5.87, 7.62, 7.19, 7, 6.35, 5.94, 7.12, 7.12, 4.97, 6.9, 6.89, 6.96],
            total: 79.93
          },
          {
            label: '柴油（升）',
            values: [79796.34, 74824.58, 69330.95, 80205.9, 79347.53, 71507.89, 78267.39, 83601, 31833.74, 39395.28, 28120.56, 32172.88],
            total: 748404.04
          },
          {
            label: '堆高机（升）',
            values: [22804.84, 14908.48, 14594.48, 19170.24, 16414.77, 22220.47, 21732.11, 19333.14, 16091.7, 21399.56, 18159.8, 20925.93],
            total: 227755.52
          },
          {
            label: '正面吊（升）',
            values: [55622.75, 58504.75, 53813.66, 60334.76, 61894.88, 48541.51, 52973.12, 62738.65, 14095.17, 17327.72, 8874.4, 10591.55],
            total: 505312.92
          },
          {
            label: '其他（升）',
            values: [1368.75, 1411.35, 922.81, 700.9, 1037.88, 745.91, 3562.16, 1529.21, 1646.87, 668, 1086.36, 655.4],
            total: 15335.6
          },
          {
            label: '标准煤（吨）',
            values: [99.99, 93.76, 86.88, 100.51, 99.43, 89.61, 98.08, 104.76, 39.89, 49.37, 35.24, 40.32],
            total: 937.83
          },
          {
            label: 'CO2（吨）',
            values: [216.89, 203.38, 188.44, 218, 215.67, 194.36, 212.73, 227.23, 86.53, 107.08, 76.43, 87.45],
            total: 2034.18
          },
          {
            label: '协力单位柴油（升）',
            values: [83135.69, 58746.21, 73086.49, 68041.54, 66562.21, 60825, 73090.59, 62888.81, 54618.78, 50260.87, 58478.77, 57988.97],
            total: 767723.93
          },
          {
            label: '标准煤（吨）',
            values: [104.18, 73.62, 91.59, 85.26, 83.41, 76.22, 91.59, 78.81, 68.44, 62.98, 73.28, 72.67],
            total: 962.04
          },
          {
            label: 'CO2（吨）',
            values: [225.97, 159.67, 198.65, 184.94, 180.92, 165.32, 198.66, 170.93, 148.46, 136.61, 158.95, 157.62],
            total: 2086.7
          }
        ],
        '2023': [
          {
            label: '汽油（升）',
            values: [2758.55, 2762.42, 2750.43, 2758.35, 2768.24, 2762.34, 2752.34, 2763.22, 2756.38, 2758.63, 2763.88, 2768.1],
            total: 33122.88
          },
          {
            label: '标准煤（吨）',
            values: [3, 3.01, 2.99, 3, 3.01, 3.01, 3, 3.01, 3, 3, 3.01, 3.01],
            total: 36.07
          },
          {
            label: 'CO2（吨）',
            values: [6.09, 6.1, 6.08, 6.09, 6.11, 6.1, 6.08, 6.1, 6.09, 6.09, 6.1, 6.11],
            total: 73.16
          },
          {
            label: '柴油（升）',
            values: [37388.88, 33614.62, 42037.5, 48804.99, 48562.76, 59527.23, 70960.94, 68158.43, 65403.63, 69971.57, 58368.3, 61519.16],
            total: 664318.01
          },
          {
            label: '堆高机（升）',
            values: [23615.38, 22143.59, 28282.37, 28863.49, 29048.38, 33006.73, 36722.49, 33152.22, 33152.22, 41726.1, 36702.49, 34471.36],
            total: 380886.82
          },
          {
            label: '正面吊（升）',
            values: [12505.49, 10904.46, 13151.06, 19208.52, 19087.3, 25741, 33655.34, 33513.81, 27036.1, 27137.89, 21049.65, 25590.26],
            total: 268580.88
          },
          {
            label: '其他（升）',
            values: [1268.01, 566.57, 604.07, 732.98, 427.08, 779.5, 583.11, 1492.4, 5215.31, 1107.58, 616.16, 1457.54],
            total: 14850.31
          },
          {
            label: '标准煤（吨）',
            values: [46.85, 42.12, 52.68, 61.16, 60.85, 74.59, 88.92, 85.41, 81.96, 87.68, 73.14, 77.09],
            total: 832.46
          },
          {
            label: 'CO2（吨）',
            values: [101.62, 91.37, 114.26, 132.65, 132, 161.8, 192.87, 185.26, 177.77, 190.18, 158.65, 167.21],
            total: 1805.64
          },
          {
            label: '协力单位柴油（升）',
            values: [37007.7, 34490.31, 46252.8, 50689.15, 58131.2, 58087.01, 72037.35, 65846.16, 68675.95, 71737.46, 69750.81, 65296.56],
            total: 698002.44
          },
          {
            label: '标准煤（吨）',
            values: [46.37, 43.22, 57.96, 63.52, 72.84, 72.79, 90.27, 82.51, 86.06, 89.89, 87.41, 81.82],
            total: 874.67
          },
          {
            label: 'CO2（吨）',
            values: [100.59, 93.75, 125.72, 137.77, 158, 157.88, 195.8, 178.97, 186.66, 194.98, 189.58, 177.48],
            total: 1897.19
          },
        ],
        '2024': [{
          label: '汽油（升）',
          values: [1594.59, 1283.78, 1405.41, 1605.83, 1376.09, 1603.63, 1664.93, 1499.17, 1690.21, 1234.36, 1137.95, 1721.1],
          total: 17817.05
        },
        {
          label: '标准煤（吨）',
          values: [1.74, 1.4, 1.53, 1.75, 1.5, 1.75, 1.81, 1.63, 1.84, 1.34, 1.24, 1.87],
          total: 19.4
        },
        {
          label: 'CO2（吨）',
          values: [3.52, 2.84, 3.1, 3.55, 3.04, 3.54, 3.68, 3.31, 3.73, 2.73, 2.51, 3.8],
          total: 39.35
        },
        {
          label: '柴油（升）',
          values: [93837, 56734, 72814, 65200, 73605, 77118, 69640, 81111, 81327, 77766, 67632, 74828],
          total: 891612
        },
        {
          label: '其中：堆高机（升）',
          values: [37081.45, 17539.56, 26949.05, 19992, 15754, 19242, 18643, 26553, 25360, 20228, 17379, 18337],
          total: 263058.06
        },
        {
          label: '正面吊（升）',
          values: [56050.89, 38676.71, 45202.3, 44598, 57347, 57125, 50212.06, 53857, 55271, 57007, 49665, 54831.15],
          total: 619843.11
        },
        {
          label: '其他（升）',
          values: [704.66, 517.73, 662.65, 610, 504, 751, 784.94, 701, 696, 531, 588, 1659.85],
          total: 8710.83
        },
        {
          label: '标准煤（吨）',
          values: [117.59, 71.09, 91.24, 81.7, 92.23, 96.64, 87.27, 101.64, 101.91, 97.45, 84.75, 93.77],
          total: 1117.28
        },
        {
          label: 'CO2（吨）',
          values: [255.05, 154.2, 197.91, 177.22, 200.06, 209.61, 189.28, 220.46, 221.05, 211.37, 183.83, 203.38],
          total: 2423.43
        },
        {
          label: '协力单位柴油（升）',
          values: [43831.39, 35870.26, 46604.43, 40407.34, 37923.63, 33429.21, 24356.06, 27095.81, 24520.53, 21018.15, 16245.38, 15746.3],
          total: 367048.49
        },
        {
          label: '标准煤（吨）',
          values: [54.93, 44.95, 58.4, 50.63, 47.52, 41.89, 30.52, 33.95, 30.73, 26.34, 20.36, 19.73],
          total: 459.95
        },
        {
          label: 'CO2（吨）',
          values: [119.14, 97.5, 126.67, 109.83, 103.08, 90.86, 66.2, 73.65, 66.65, 57.13, 44.16, 42.8],
          total: 997.65
        },
        ],
        '2025': [{
          label: '柴油（升）',
          values: [1129.74, 1049.58, 1405.41, 1605.83, 1067.97, 0, 0, 0, 0, 0, 0, 0],
          total: 5190.56
        },
        {
          label: '堆高机（升）',
          values: [1.23, 1.14, 1.53, 1.75, 1.16, 0, 0, 0, 0, 0, 0, 0],
          total: 5.65
        },
        {
          label: '正面吊（升）',
          values: [2.5, 2.32, 3.1, 3.55, 2.36, 0, 0, 0, 0, 0, 0, 0],
          total: 11.46
        },
        {
          label: '其他（升）',
          values: [49910, 33514, 38400, 35415, 36450, 0, 0, 0, 0, 0, 0, 0],
          total: 157239
        },
        {
          label: '标准煤（吨）',
          values: [11955, 11022, 15930, 11464, 10754, 0, 0, 0, 0, 0, 0, 0],
          total: 50371
        },
        {
          label: 'CO2（吨）',
          values: [37297, 22015, 21897, 23150, 24914, 0, 0, 0, 0, 0, 0, 0],
          total: 104359
        },
        {
          label: '协力单位柴油（升）',
          values: [658, 477, 573, 801, 782, 0, 0, 0, 0, 0, 0, 0],
          total: 2509
        },
        {
          label: '标准煤（吨）',
          values: [62.54, 42, 48.12, 44.38, 45.68, 0, 0, 0, 0, 0, 0, 0],
          total: 197.04
        },
        {
          label: 'CO2（吨）',
          values: [135.66, 91.09, 104.37, 96.26, 80.91, 0, 0, 0, 0, 0, 0, 0],
          total: 427.38
        },
        {
          label: '汽油（升）',
          values: [8268.73, 9426, 8630.24, 7197.9, 7488, 0, 0, 0, 0, 0, 0, 0],
          total: 33522.87
        },
        {
          label: '标准煤（吨）',
          values: [10.36, 11.81, 10.81, 9.02, 9.38, 0, 0, 0, 0, 0, 0, 0],
          total: 42.01
        },
        {
          label: 'CO2（吨）',
          values: [22.47, 25.62, 23.46, 19.56, 20.35, 0, 0, 0, 0, 0, 0, 0],
          total: 91.12
        },
        ]
      },
      // 用水
      tableData3: {
        '2022': [
          {
            label: '新鲜水用量（吨）',
            values: [4822.32, 7499.5, 8064.24, 8226.09, 7373.72, 7013.66, 5655.68, 6014.4, 5871.18, 5488.76, 5217.68, 836.55],
            total: 72083.78
          },
          {
            label: '标准煤（吨）',
            values: [1.24, 1.93, 2.07, 2.11, 1.9, 1.8, 1.45, 1.55, 1.51, 1.41, 1.34, 0.22],
            total: 18.53
          },
        ],
        '2023': [
          {
            label: '新鲜水用量（吨）',
            values: [1716.39, 2879.76, 5539.82, 6893.25, 7607.99, 9336.89, 5300.49, 8080.25, 10622.81, 9604.53, 3904.31, 3721.64],
            total: 75208.12
          },
          {
            label: '标准煤（吨）',
            values: [0.44, 0.74, 1.42, 1.77, 1.96, 2.4, 1.36, 2.08, 2.73, 2.47, 1, 0.96],
            total: 19.34
          },
        ],
        '2024': [{
          label: '新鲜水用量（吨）',
          values: [4034.2, 4165, 7420, 7369.2, 6481.2, 8648.8, 10297, 10525.2, 8953.8, 5269.2, 3499.6, 3270.4],
          total: 79933.6
        },
        {
          label: '标准煤（吨）',
          values: [1.04, 1.07, 1.91, 1.89, 1.67, 2.22, 2.65, 2.71, 2.3, 1.35, 0.9, 0.84],
          total: 20.55
        },
        ],
        '2025': [{
          label: '新鲜水用量（吨）',
          values: [2403.2, 3530, 6002.4, 7745.6, 6780.5, 0, 0, 0, 0, 0, 0, 0],
          total: 19681.2
        },
        {
          label: '标准煤（吨）',
          values: [0.62, 0.91, 1.54, 1.99, 1.74, 0, 0, 0, 0, 0, 0, 0],
          total: 5.06
        },

        ]
      },
      // 综合
      tableData4: {
        '2022': [
          {
            label: '吞吐量（万TEU）',
            values: [12.67, 6.55, 7.49, 7.75, 9.26, 9.58, 11.51, 12.61, 13.94, 14.64, 14.61, 14.62],
            total: 135.25
          },
          {
            label: '吞吐量（万吨）',
            values: [156.712, 115.112, 150.6024, 161.9327, 170.6543, 155.1392, 154.0567, 147.2718, 150.168, 156.9844, 161.084, 144.565],
            total: 1824.2825
          },
          {
            label: '装卸生产能耗Ez（tce）',
            values: [386.26, 336.55, 338.53, 330.84, 356.14, 325.04, 352.94, 357.74, 268.94, 249.96, 258.8, 267.49],
            total: 3829.24
          },
          {
            label: '辅助生产能耗Ef（tce）',
            values: [72.08, 66.27, 65.23, 67.57, 63.87, 64.31, 71.3, 61.54, 59.64, 50.6, 62.23, 52.7],
            total: 757.34
          },
          {
            label: '吞吐量单耗（tce/万TEU）',
            values: [36.17, 61.47, 53.89, 51.4, 45.37, 40.63, 36.87, 33.24, 23.58, 20.53, 21.97, 21.9],
            total: 33.91
          },
          {
            label: '码头生产单位吞吐量可比综合能源消耗（tce/万TEU）',
            values: [33.12, 56.34, 49.37, 47.13, 41.52, 37.23, 33.8, 30.4, 21.65, 18.82, 20.2, 20.07],
            total: 31.08
          },
          {
            label: '吞吐量单耗（tce/万吨）',
            values: [2.92, 3.5, 2.68, 2.46, 2.46, 2.51, 2.75, 2.85, 2.19, 1.91, 1.99, 2.21],
            total: 2.51
          },
          {
            label: 'CO2排放量合计（吨）',
            values: [448.73, 370.67, 394.29, 409.94, 402.94, 365.63, 418.51, 405.28, 239.95, 250.58, 242.27, 252.02],
            total: 4200.81
          },
          {
            label: '码头生产单位吞吐量CO2排放量（t/万t）',
            values: [2.86, 3.22, 2.62, 2.53, 2.36, 2.36, 2.72, 2.75, 1.6, 1.6, 1.5, 1.74],
            total: 2.3
          }
        ],
        '2023': [
          {
            label: '吞吐量（万TEU）',
            values: [23.59, 8, 11.77, 13.08, 14.97, 16.43, 16.39, 13.24, 14.42, 15.18, 15.2, 12.34],
            total: 174.61
          },
          {
            label: '吞吐量（万吨）',
            values: [155.5797, 107.8631, 181.3207, 177.7975, 200.4346, 256.4243, 287.673, 267.9565, 271.7878, 268.2929, 312.4433, 251.9267],
            total: 2739.5001
          },
          {
            label: '装卸生产能耗Ez（tce）',
            values: [279.03, 243.16, 270.36, 300.9, 292.23, 312.39, 365.46, 344.65, 329.69, 353.22, 343.77, 334.6],
            total: 3769.45
          },
          {
            label: '辅助生产能耗Ef（tce）',
            values: [67.84, 58.47, 60.11, 65.51, 59.99, 63.26, 68.86, 66.58, 60.83, 64.46, 65.67, 63.43],
            total: 765.02
          },
          {
            label: '吞吐量单耗（tce/万TEU）',
            values: [14.68, 37.66, 28.01, 28, 23.49, 374.57, 26.48, 31.01, 27.12, 27.61, 27.02, 32.34],
            total: 25.97
          },
          {
            label: '码头生产单位吞吐量可比综合能源消耗（tce/万TEU）',
            values: [13.52, 34.68, 25.78, 25.71, 21.57, 20.97, 24.27, 28.46, 24.79, 25.18, 24.67, 29.55],
            total: 23.81
          },
          {
            label: '吞吐量单耗（tce/万吨）',
            values: [2.23, 2.79, 1.82, 2.06, 1.75, 1.46, 1.51, 1.53, 1.44, 1.56, 1.31, 1.58],
            total: 1.66
          },
          {
            label: '二氧化碳排放量（吨）',
            values: [208.31, 191.21, 246.05, 276.52, 296.11, 325.78, 394.75, 370.33, 370.52, 391.26, 354.34, 350.8],
            total: 3775.99
          },
          {
            label: '码头生产单位吞吐量CO2排放量（t/万t）',
            values: [1.34, 1.77, 1.36, 1.56, 1.48, 1.27, 1.37, 1.38, 1.36, 1.46, 1.13, 1.39],
            total: 1.38
          },
        ],
        '2024': [{
          label: '吞吐量（万TEU）',
          values: [15.15, 13.68, 17.08, 14.63, 21.11, 23.06, 19.31, 18.97, 18.76, 19.79, 18.37, 20.82],
          total: 220.73
        },
        {
          label: '吞吐量（万吨）',
          values: [266.61, 219.12, 303.75, 237.34, 265.19, 293.34, 307.48, 265.74, 324.5, 279.36, 246.95, 263.25],
          total: 3272.64
        },
        {
          label: '装卸生产能耗Ez（tce）',
          values: [425.07, 298.9, 382.29, 331.89, 404.74, 395.79, 387.51, 400.49, 388.45, 384.27, 346.89, 400.84],
          total: 4563.21
        },
        {
          label: '辅助生产能耗Ef（tce）',
          values: [57.39, 64.83, 34.48, 37.66, 25.23, 37.66, 48.33, 50.85, 44.67, 38.9, 44.91, 58.92],
          total: 527.72
        },
        {
          label: '能耗总量（tce）',
          values: [482.46, 363.72, 416.77, 369.55, 429.97, 433.45, 435.84, 451.34, 433.12, 423.17, 391.8, 459.76],
          total: 5090.93
        },
        {
          label: '吞吐量单耗（tce/万TEU）',
          values: [31.85, 26.59, 24.4, 25.26, 20.37, 18.8, 22.57, 23.79, 23.09, 21.38, 21.33, 22.08],
          total: 23.06
        },
        {
          label: '码头生产单位吞吐量可比综合能源消耗（tce/万TEU）',
          values: [29.04, 24.4, 22.16, 23, 18.45, 17.08, 20.56, 21.68, 21.02, 19.44, 19.44, 20.16],
          total: 21
        },
        {
          label: '吞吐量单耗（tce/万吨）',
          values: [1.81, 1.66, 1.37, 1.56, 1.62, 1.48, 1.42, 1.7, 1.33, 1.51, 1.59, 1.75],
          total: 1.56
        },
        {
          label: 'CO2排放量合计（吨）',
          values: [377.71, 254.54, 327.69, 290.59, 306.18, 304.01, 259.16, 297.42, 291.43, 271.22, 230.49, 249.99],
          total: 3460.43
        },
        {
          label: '码头生产单位吞吐量CO2排放量（t/万t）',
          values: [1.42, 1.16, 1.08, 1.22, 1.15, 1.04, 0.84, 1.12, 0.9, 0.97, 0.93, 0.95],
          total: 1.06
        },
        ],
        '2025': [{
          label: '吞吐量（万TEU）',
          values: [19.75, 20.58, 20.64, 20.47, 24.08, 0, 0, 0, 0, 0, 0, 0],
          total: 81.44
        },
        {
          label: '吞吐量（万吨）',
          values: [286.8, 222.72, 313.67, 285.11, 309.05, 0, 0, 0, 0, 0, 0, 0],
          total: 1108.31
        },
        {
          label: '能耗总量（tce）',
          values: [409.54, 380.01, 398.78, 361.14, 393.39, 0, 0, 0, 0, 0, 0, 0],
          total: 1549.47
        },
        {
          label: '装卸生产能耗Ez（tce）',
          values: [350.99, 312.23, 364.66, 323.39, 343.58, 0, 0, 0, 0, 0, 0, 0],
          total: 1366.85
        },
        {
          label: '辅助生产能耗Ef（tce）',
          values: [58.55, 67.78, 34.11, 37.76, 49.81, 0, 0, 0, 0, 0, 0, 0],
          total: 182.63
        },
        {
          label: '吞吐量单耗（tce/万TEU）',
          values: [20.74, 18.47, 19.32, 17.64, 16.33, 0, 0, 0, 0, 0, 0, 0],
          total: 19.03
        },
        {
          label: '码头生产单位吞吐量可比综合能源消耗（tce/万TEU）',
          values: [18.96, 16.95, 17.55, 16.06, 14.91, 0, 0, 0, 0, 0, 0, 0],
          total: 17.35
        },
        {
          label: '吞吐量单耗（tce/万吨）',
          values: [1.43, 1.71, 1.27, 1.27, 1.27, 0, 0, 0, 0, 0, 0, 0],
          total: 1.4
        },
        {
          label: '二氧化碳排放量（吨）',
          values: [160.63, 119.03, 130.93, 119.37, 46.46, 0, 0, 0, 0, 0, 0, 0],
          total: 529.96
        },
        {
          label: '码头生产单位吞吐量CO2排放量（t/万t）',
          values: [0.56, 0.53, 0.42, 0.42, 0.15, 0, 0, 0, 0, 0, 0, 0],
          total: 0.48
        },]
      },
    };
  },
  created() {
    this.loadLock = true;
    this.initTable()
  },
  watch: {
    'date_from': function (n) {
      this.loadLock = true;
      if (['2022', '2023', '2024', '2025'].includes(n)) {
        setTimeout(() => {
          this.loadLock = false;
          this.type = n
        }, 1000);
      }
      // else if (['2024', '2025'].includes(n)) {
      //   setTimeout(() => {
      //     this.loadLock = false;
      //     this.type = n
      //     this.dianData = this.tableData1[n];
      //     this.youData = this.tableData2[n];
      //     this.shuiData = this.tableData3[n];
      //     this.huizong = this.tableData4[n];
      //   }, 1000);
      // }
      else {
        this.type = n
        this.initTable()
      }
    }
  },
  methods: {
    arraySpanMethod() {

    },
    cellstyle(obj) {
      let arr = ['岸桥（万kWh）', '场桥（万kWh）', '现场照明（万kWh）', '公司电车（万kWh）', '协力电车（万kWh）', '生产办公楼（万kWh）', '候工楼及给排水（万kWh）', '路灯等设施（万kWh）', '装卸生产（tce）', '辅助生产（tce）', '堆高机（升）', '正面吊（升）', '其他（升）']
      let arr1 = ['人工轨道吊（万kWh）', '自动化轨道吊（万kWh）', '电动轮胎吊（万kWh）', '人工轨道吊', '自动轨道吊', '轮胎吊', '堆高机', '正面吊', '其他']
      if (arr.includes(obj.row.label) && obj.columnIndex == 0) {
        return 'bbb'
      } else if (arr1.includes(obj.row.label) && obj.columnIndex == 0) {
        return 'ccc'
      } else if (obj.columnIndex != 0) {
        return 'ddd'
      } else {
        return ''
      }
    },
    formatNumber(row, column, cellValue) {
      return cellValue.toFixed(2); // 格式化数字为两位小数
    },
    tabRowClassName({ row, rowIndex }) {
      let index = rowIndex + 1;
      if (index % 2 == 0) {
        return 'warning-row'
      }
    },
    //初始化表数据
    initTable() {
      this.loadLock = true;
      let btime = this.date_from == undefined ? '' : this.date_from;
      this.$post('php', 'Tsg_report_js_gs/index', {
        company_id: 32,
        date_from: btime
      })
        .then((response) => {
          console.log(response);
          this.loadLock = false;
          this.youData = response.data.you;
          this.shuiData = response.data.shui;
          this.dianData = response.data.dian;
          this.huizong = response.data.huizong;
        }).catch((response) => {
          console.log(response);
        });
    },
    download() {
      let a = document.createElement('a');
      a.setAttribute('href', this.phpRootUrl + 'Tsg_report_js_gs/index?date_from=' + this.date_from + '&company_id=32');
      a.setAttribute('download', '');
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
      this.loadingBtnFlag = '1';
    },
  }
}
</script>

<style scoped lang="scss">
.timeModel {
  span {
    width: 52px;
    height: 32px;
    line-height: 32px;
    color: #FFFFFF;
    border-radius: 2px;
    display: inline-block;
    text-align: center;
  }

  .seled {
    background: #3374F6;
  }
}

.numwaper {
  padding: 0 10px;
}

.numwapers1 {
  width: 30%;
  display: inline-block;
}

.warning-row {
  background: #1B294F !important;
}

.con_wrap {
  height: 85vh;
  overflow: hidden;

  .select_wrap {
    padding: $box-inner-gap;
    background: $stable;

    .select_name {
      color: $light;
      font-size: 14px;
      width: 71px;
      text-align: right;
      margin-left: 5px;
    }

    .area-select-box {
      margin-left: 10px;
      background: none;
      max-width: 150px;
    }

  }

  /*按钮样式*/
  .btn {
    width: 81px;
    background: #3374F6;
  }

  .is_deal,
  .is_register {
    background: #121E33;
    border-color: #494646;
  }

  .table_wrap {
    height: 100%;
    background: $stable;
    margin-top: $box-outer-gap;
    padding: 1vh 1vh 8vh;

    /deep/ .el-table__body-wrapper::-webkit-scrollbar {
      width: 6px; // 横向滚动条
      height: 10px; // 纵向滚动条 必写
    }

    .top-bar {
      padding: 0 10px;
      color: #FFFFFF;
      font-size: 15px;
    }

    .el-table__body-wrapper {
      background: $stable;
    }

    .connect_line {
      color: #ddd;
    }

    .el-link.el-link--primary {
      margin: 0 7.5px;
    }
  }

  .detail_name,
  .detail_con {
    color: $light;
  }

  // .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
  //   background: none;
  // }
  // .el-table--striped .el-table__body tr.el-table__row--striped td{background: #212D53!important;}
}

.el-table--striped .el-table__body tr.el-table__row--striped.el-table__row--striped.el-table__row--striped td {
  background-color: #212D53 !important;
  /*替换为你需要的颜色，觉得优先级不够就加!important*/
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.bbb {
  padding-left: 10px !important;
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.ccc {
  padding-left: 20px !important;
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.ddd {
  text-align: center;
}

/deep/.table_wrap .el-table {
  margin-bottom: 3vh !important;
}
</style>
