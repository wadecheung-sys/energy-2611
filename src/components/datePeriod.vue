<!--周期及时间区间选择框[默认时间为昨天]-->
<template>
  <div class="date-period-warp">
    <el-button
      v-for="item in date_list"
      :class="['default_btn', item.id === curSelectedDate.id?'selected':'']"
      @click="changeDate(item)">{{item.name}}
    </el-button>
    <span class="select_name">时间范围：</span>
    <el-date-picker
      v-model="date_from"
      type="date"
      placeholder="选择开始日期"
      align="right"
      :type="curSelectedDate.type"
      :format="curSelectedDate.format"
      :value-format="curSelectedDate.format"
      :picker-options="pickerOptionsFrom"></el-date-picker>
    <span class="split_line">—</span>
    <el-date-picker
      v-model="date_to"
      type="date"
      placeholder="选择结束日期"
      align="right"
      :type="curSelectedDate.date_des"
      :format="curSelectedDate.date_format"
      :value-format="curSelectedDate.date_format"
      :picker-options="pickerOptionsTo"></el-date-picker>
  </div>
</template>
<script>
  import {getSession, getLastDay} from '@/utils/tools'

  export default {
    name: 'datePeriod',
    components: {},
    props: ['typeArr'],//typeArr[Array]:day/month/year;默认日月年
    data() {
      return {
        dateArr: {
          day: {
            id: 1,
            name: "日",
            value: 'day_data',
            type: 'date',//类型
            format: 'yyyy-MM-dd',//格式化prtten
          },
          month: {
            id: 2,
            name: "月",
            value: 'month_data',
            type: 'month',
            format: 'yyyy-MM',
          },
          year: {
            id: 3,
            name: "年",
            value: 'year_data',
            type: 'year',
            format: 'yyyy',
          }
        },
        date_list: [],
        curSelectedDate:{},//当前选中的周期及时间对象
        date_from: "",
        date_to: "",
        pickerOptionsFrom: {
          disabledDate: time => {
            if (this.date_to) {
              return time.getTime() > new Date(this.date_to).getTime();
            } else {
              return time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000;
            }
          }
        },
        pickerOptionsTo: {
          disabledDate: time => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return (time.getTime() < new Date(beginDateVal).getTime() - 1 * 24 * 60 * 60 * 1000 + 1 || time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000);
            } else {
              return time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000;
            }
          }
        },
      }
    },
    created() {
      //构造定制化日期类型
      let types = [];
      if (!this.typeArr) {
        types = ['day', 'month', 'year']
      } else {
        types = types.concat(this.typeArr)
      }
      let $this = this;
      types.forEach((typeItem)=> {
        $this.date_list.push($this.dateArr[typeItem]);
      })

      //默认选中第一个
      this.curSelectedDate = this.date_list[0];
    },

    mounted() {
      this.initDate();
    },
    methods: {
      initDate() {
        switch (this.curSelectedDate.id) {
          case 1:
            this.date_from = getLastDay('', "month") + "-01";
            this.date_to = getLastDay();
            break;
          case 2:
            this.date_from = getLastDay('', "year") + "-01";
            this.date_to = getLastDay('', "month");
            break;
          case 3:
            this.date_from = getLastDay('', 'year').toString();
            this.date_to = getLastDay('', 'year').toString();
            break;
        }
      },
      changeDate(item) {
        this.curSelectedDate = item;
        this.initDate();
      },
    }
  }
</script>
<style scoped lang="scss">
  .date-period-warp {
    display: inline-block;
    //按钮
    .default_btn {
      background: #0c1424;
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
  }
</style>
