<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="top_wrap">
        <i class="el-icon-arrow-left" @click="returnBack"></i>
      </div>
      <!--信息表格-->
      <div class="table_wrap">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column prop="order" label="序号" width="80">
          </el-table-column>
          <el-table-column prop="phone" label="接收手机号" width="170">
          </el-table-column>
          <el-table-column prop="user_name" label="接收人" width="150">
          </el-table-column>
          <el-table-column prop="role_name" label="接收人岗位" width="170">
          </el-table-column>
          <el-table-column prop="senddate" label="发送时间" width="200">
          </el-table-column>
          <el-table-column prop="receivedate" label="接收时间" width="200">
          </el-table-column>
          <el-table-column prop="content" label="发送内容" show-overflow-tooltip>
          </el-table-column>
          <el-table-column prop="sendstatus" label="发送状态" width="120">
          </el-table-column>
          <el-table-column prop="errcode" label="失败原因" width="180">
          </el-table-column>
        </el-table>
      </div>
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page.sync="current_page" :page-size="size_num" layout="total, prev, pager, next, jumper" :total="total_num">
      </el-pagination>
    </div>
</template>

<script>
export default {
  name: 'msgCheck',
  
  data () {
    return {
      loadLock: false,
      date: this.$route.query.date,
      tableData: [],
      current_page: 1,
      size_num: 19,
      total_num: 0
    }
  },
  mounted () {
    this.loadLock = true;
    this.initTable(1);
  },
        methods: {
          initTable(page){
            this.$post('php','message_manage/getMessageInfo',{
              date: this.date,
              pagSize: this.size_num,
              pagNum: page
            })
            .then((response)=>{
              this.loadLock = false;
              if(response.status == 200){
                let data = response.data.data_list;
                this.total_num = parseInt(data.total);
                this.tableData = data.MessageInfoData;
                let len = this.tableData.length;
                for(let i = 0;i < len; i++ ){
                  this.tableData[i].order = i+1;
                }
              }else{
                this.$message({
                  type: 'error',
                  message: response.msg
                });
              }

            }).catch((response)=>{
            console.log(response);
          });
          },
          handleSizeChange(val) {
              this.initTable(val);
          },
          handleCurrentChange(val) {
              this.initTable(val);
          },
          returnBack(){
            this.$router.push({path: '/msgManagement'});
          }
        }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      background: $stable;
      padding: $box-inner-gap;
      .top_wrap{
        padding: 10px 0;
        i{
          font-size: 30px;
          color: $light;
          cursor: pointer;
        }
      }
    }
</style>
