<template>
  <div class="energy-evaluation-wrap" v-loading="loadLock" element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="班组类型：">
          <el-select v-model="formInline.type" placeholder="请选择">
            <el-option v-for="item in grouptypes" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日期类型：" class="title-height">
          <!-- <el-button :type="formInline.datetype == 'date' ? 'primary' : ''" @click="switchDateType('date')">日</el-button> -->
          <el-button :type="formInline.datetype == 'month' ? 'primary' : ''" @click="switchDateType('month')">月</el-button>
          <el-button :type="formInline.datetype == 'year' ? 'primary' : ''" @click="switchDateType('year')">年</el-button>
        </el-form-item>
        <el-form-item label="日期：" class="title-height">
          <el-date-picker v-model="formInline.date" :type="formInline.datetype" :value-format="date_format"
            :format="date_format"></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="query">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="content-block">
      <el-row :gutter="5">
        <el-col :sm="24" :md="24">
          <div class="right-bar">
            <div class="box-list">
              <el-table id="alermTable" :data="contentList" min-height="600" style="width: 100%" :row-class-name="rowClassName">
                <el-table-column prop="no" label="序号">
                </el-table-column>
                <el-table-column prop="group_name" label="班组">
                </el-table-column>
                <el-table-column prop="zyl" label="区间作业量（标箱）">
                </el-table-column>
                <el-table-column prop="ep" label="区间能耗（kwh）">
                </el-table-column>
                <el-table-column prop="epavg" label="单箱能耗（kwh/标箱）">
                </el-table-column>
                <el-table-column prop="rank" label="排名">
                </el-table-column>
                <el-table-column prop="quota" label="定额（kwh/标箱）">
                </el-table-column>
                <div slot="empty">
                  <empty-data></empty-data>
                </div>
              </el-table>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
import { getSession, getNowFormatDate } from '@/utils/tools'
import emptyData from '@/pages/common/empty'

let that = this;

export default {
  name: 'energyEvaluation',
  components: { emptyData },
  data() {
    return {
      loadLock: false,
      pid: getSession("projectId"),
      grouptypes: [],
      //筛选表单项
      formInline: {
        type: '',
        datetype: 'month',
        date: getNowFormatDate('month'),
      },
      date_format: 'yyyy-MM',
      contentList: [],
    }
  },
  beforeCreate: function () {
    that = this;
  },

  created() {
    this.getgrouptype();
  },
  methods: {
    rowClassName({row, rowIndex}){
      if(row.epavg>row.quota){
        return 'alerm-row';
      }
    },
    switchDateType(type) {
      this.formInline.datetype = type;
      this.$nextTick(() => {
        if(type == 'date'){
          this.formInline.date = getNowFormatDate();
          this.date_format = 'yyyy-MM-dd';
        }
        if(type == 'month'){
          this.formInline.date = getNowFormatDate('month');
          this.date_format = 'yyyy-MM';
        }
        if(type == 'year'){
          this.formInline.date = getNowFormatDate('year')+'';
          this.date_format = 'yyyy';
        }
      })
    },
    //班组类型
    getgrouptype() {
      this.$post('php', 'company_team/get_group_type').then((response) => {
        this.grouptypes = response.data
        this.formInline.type = response.data[0].id;
        this.query();
      }).catch((response) => {
        console.log(response);
      });
    },
    query: function () {
      this.loadLock = true;
      let $this = this;
      this.$post('php', 'company_team/get_check_data', $this.formInline)
        .then((response) => {
          $this.loadLock = false;
          if (response.code === 200) {
            $this.contentList = response.data.list;
          } else {
            $this.contentList = [];
          }
        })
    },
  }
}
</script>
<style scoped lang="scss">
.el-table--enable-row-transition .el-table__body td {
  border: 1px solid rgb(34, 42, 68);
}
/deep/ .box-list .el-table .cell{
      text-align: center;
}

/deep/ .box-list .el-table .alerm-row .cell{
  color: #ff7950;
}

/deep/ .box-list .el-table td.el-table__cell{
    border-right: 1px solid #174cb0;
    border-left: 1px solid #174cb0;
}

.energy-evaluation-wrap {
  width: 100%;
  color: $light;

  .condition-warp {
    padding: 10px;
    background-color: $stable;
    width: 100%;

    .title-height {
      // margin-left:16px;
      // margin-right:8px;
    }

    .grid-row {
      margin: 5px;
    }
  }

  ul {
    padding: 0;
    margin: 0;
  }

  //按钮
  .default_btn {
    background: #0C1424;
    color: $light;
    border: none;
    padding: 10px 25px;
    margin-left: 10px;

    &.selected {
      background: $positive;
    }

    &:hover {
      background: $positive;
    }
  }

  .left-bar,
  .right-bar {
    background-color: $stable;
  }

  .content-block {
    margin-top: $box-outer-gap;

    #pie-chart-box {
      width: 100%;
      height: 200px;
    }

    .left-bar {
      padding: 10px 0;
      background-color: rgba(9, 3, 0, 0.45);

      .cut-line {
        height: 1px;
        margin: 0 30px;
        background-color: #353C4A;
      }

      .name {
        margin: 0 auto;
        font-size: $font-size-base;
        text-align: center;
      }

      .block-default {
        position: relative;
        text-align: center;
        margin: 29px 40px 0;
        padding: 5px 0 10px;
        font-size: $font-size-base;
        border-radius: 4px;
        width: 200px;

        &:last-child {
          margin-top: 10px;
        }

        .type-name {
          position: absolute;
          top: 7px;
          left: 15px;
        }

        div {
          margin: 6px 0;
        }

        .sum {
          margin-top: 3px;
          font-size: 26px;
        }

        .arrow {
          margin-left: 3px;

          &.up {
            color: $alerm;
          }

          &.down {
            color: $normal;
          }
        }

        .doxi {
          color: $positive-fa;
        }

        i.iconfont {
          font-size: $font-size-larger;
        }

        &.elec {
          @include gradual-background-color(bottom, #B9ACEB, #8163F4);
        }

        &.water {
          @include gradual-background-color(bottom, #68C9E3, #6385F5);
        }

        &.gas {
          @include gradual-background-color(bottom, #68D4BF, #35A9C8);
        }
      }
    }

    .right-bar {
      padding: 15px 0;

      .box-title {
        margin-left: 10px;
        display: inline-block;
      }

      .top-bar {
        overflow: hidden;

        .right {
          padding-right: 20px;
        }
      }
    }

    .box-list {
      ul {
        overflow: hidden;

        .box-item {
          display: inline-block;
          width: 16.666%;
          height: 306px;
          float: left;

          .grid-content {
            margin: 17px 16px;
            padding: 10px 5px;
            // background-color: $bg;
            background-color: rgba(9, 3, 0, 0.25);
            text-align: center;

            /deep/ path:first-child {
              stroke: rgba(123, 248, 250, 0.1);
            }

            .name {
              font-size: $font-size-base;
            }

            .item {
              margin: 10px 5px;
              overflow: hidden;

              .title,
              .val {
                float: left;
                width: 50%;
              }

              .title {
                padding-right: 10px;
                text-align: right;
              }

              .val {
                padding-left: 1px;
                text-align: left;

                .status-block {
                  float: left;
                  width: 50%;
                  height: 24px;
                  line-height: 24px;
                  text-align: center;
                  border-radius: 2px;

                  &.nomal {
                    background-color: #01b882;
                  }

                  &.warning {
                    background-color: #efaf34;
                  }

                  &.alerm {
                    background-color: #ff7950;
                  }
                }
              }

            }
          }
        }
      }

    }
  }

}
</style>
