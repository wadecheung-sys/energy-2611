<template>
  <div class="elec-monitor-report-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="table_wrap">
      <el-table :data="tableData" max-height="690" border>
        <!--<el-table-column prop="route_id" label="回路编号" width="125"></el-table-column>-->
        <el-table-column prop="device_desc" label="回路名称" width="175" show-overflow-tooltip></el-table-column>
        <el-table-column prop="ua" label="Ua(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.ua">
            {{scope.row.ua.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ub" label="Ub(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.ub">
            {{scope.row.ub.val}}
          </template>
        </el-table-column>
        <el-table-column prop="uc" label="Uc(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.uc">
            {{scope.row.uc.val}}
          </template>
        </el-table-column>
        <el-table-column prop="uab" label="Uab(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.uab">
            {{scope.row.uab.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ubc" label="Ubc(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.ubc">
            {{scope.row.ubc.val}}
          </template>
        </el-table-column>
        <el-table-column prop="uca" label="Uca(V)" width="85">
          <template slot-scope="scope" v-if="scope.row.uca">
            {{scope.row.uca.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ia" label="Ia(A)" width="85">
          <template slot-scope="scope" v-if="scope.row.ia">
            {{scope.row.ia.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ib" label="Ib(A)" width="85">
          <template slot-scope="scope" v-if="scope.row.ib">
            {{scope.row.ib.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ic" label="Ic(A)" width="85">
          <template slot-scope="scope" v-if="scope.row.ic">
            {{scope.row.ic.val}}
          </template>
        </el-table-column>
        <el-table-column prop="p" label="P(kw)" width="85">
          <template slot-scope="scope" v-if="scope.row.p">
            {{scope.row.p.val}}
          </template>
        </el-table-column>
        <el-table-column prop="q" label="Q(kVar)" width="85">
          <template slot-scope="scope" v-if="scope.row.q">
            {{scope.row.q.val}}
          </template>
        </el-table-column>
        <el-table-column prop="s" label="S(kva)" width="85">
          <template slot-scope="scope" v-if="scope.row.s">
            {{scope.row.s.val}}
          </template>
        </el-table-column>
        <el-table-column prop="pf" label="PF" width="85">
          <template slot-scope="scope" v-if="scope.row.pf">
            {{scope.row.pf.val}}
          </template>
        </el-table-column>
        <el-table-column prop="ta" label="Ta(℃)" width="85">
          <template slot-scope="scope" v-if="scope.row.ta">
            {{scope.row.ta.val}}
          </template>
        </el-table-column>
        <el-table-column prop="tb" label="Tb(℃)" width="85">
          <template slot-scope="scope" v-if="scope.row.tb">
            {{scope.row.tb.val}}
          </template>
        </el-table-column>
        <el-table-column prop="tc" label="Tc(℃)" width="85">
          <template slot-scope="scope" v-if="scope.row.tc">
            {{scope.row.tc.val}}
          </template>
        </el-table-column>
        <el-table-column prop="td" label="Td(℃)" width="85">
          <template slot-scope="scope" v-if="scope.row.td">
            {{scope.row.td.val}}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools'

  export default {
    name: 'elecMonitorReport',
    components: {

    },
    data () {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        tableData:[]
      }
    },
    props: {
      'data': Object,
    },
    watch: {
      'data': {
        handler (Newdata) {
          this.loadLock = true;


          //所有device
          // this.tableData = Newdata.device;


          this.loadLock = false;
        },
        deep: true
      }

    },
    created () {
      // this.tableData = this.data.device;
      this.$parent.changeCon()


    },
    mounted () {
    },
    methods: {}
  }
</script>
<style scoped lang="scss">
  .elec-monitor-report-wrap {
    width: 100%;
    padding: 20px;
    .condition-warp {
      width: 100%;
    }
  }
</style>
