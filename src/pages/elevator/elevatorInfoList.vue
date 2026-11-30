<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top_wrap clear">
      <div class="left item_wrap">
        <span class="select_name">电梯编号：</span>
        <el-select v-model="now_order" @focus="initSelect">
          <el-option v-for="item in order_list" :key="item.id" :label="item.name" :value="item.id">
          </el-option>
        </el-select>
      </div>
      <div class="left item_wrap">
        <span class="select_name">电梯位置：</span>
        <el-select v-model="now_local">
          <el-option v-for="item in local_list" :key="item.id" :label="item.name" :value="item.id">
          </el-option>
        </el-select>
      </div>
      <el-button type="primary" @click="query(1)">查询</el-button>

    </div>
    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <el-button type="primary" @click="addFlag = true" icon="el-icon-plus" class="right fun_btn">新增</el-button>
      </div>
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column prop="number" label="编号">
        </el-table-column>
        <el-table-column prop="location" label="位置">
        </el-table-column>
        <el-table-column prop="manufacturer" label="生产厂家">
        </el-table-column>
        <el-table-column prop="phone" label="联系方式">
        </el-table-column>
        <el-table-column prop="maintain" label="维保单位" width="300">
        </el-table-column>
        <el-table-column prop="telephone" label="联系方式">
        </el-table-column>
        <el-table-column prop="vtss" label="安装时间">
        </el-table-column>
        <el-table-column prop="type" label="型号">
        </el-table-column>
        <el-table-column prop="rated" label="额定速度(m/s)">
        </el-table-column>
        <el-table-column prop="capacity" label="额定载重量(kg)">
        </el-table-column>
        <el-table-column label="操作" width="240">
          <template slot-scope="scope">
            <el-link type="primary" @click="editInfo(scope.$index, scope.row)">编辑</el-link>
            <el-link type="primary" @click="maintain(scope.$index, scope.row)">检修</el-link>
            <el-link type="primary" @click="check(scope.row)">查看</el-link>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!--新增-->
    <el-dialog title="新增" :visible.sync="addFlag" @close="clearForm('add_form','addFlag')" class="gg-dialog">
      <div class="clear box_body" style="height: 345px;">
        <el-form ref="add_form" :model="add_form" @close="clearForm('add_form','addFlag')" :rules="edit_rules">
          <div class="left clear">
            <el-form-item label="编号：" label-width="155px" prop="order">
              <el-input v-model="add_form.order" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="位置：" label-width='155px' prop="location">
              <el-input v-model="add_form.location" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="生产厂家：" label-width='155px' prop="manufacturer">
              <el-input v-model="add_form.manufacturer" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="生产厂家联系方式：" label-width='155px' prop="manufacturer_tel">
              <el-input v-model="add_form.manufacturer_tel" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="维保单位：" label-width='155px' prop="maintenance">
              <el-input v-model="add_form.maintenance" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="维保单位联系方式：" label-width='155px' prop="maintenance_tel">
              <el-input v-model="add_form.maintenance_tel" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="安装时间：" label-width='155px' prop="date">
              <el-date-picker v-model="add_form.date" type="date" placeholder="选择日期" align="right" format='yyyy-MM-dd'
                              value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="型号：" label-width='155px' prop="model">
              <el-input v-model="add_form.model" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="额定速度(m/s)：" label-width='155px' prop="rated">
              <el-input v-model="add_form.rated" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="额定载重量(kg)：" label-width='155px' prop="capacity">
              <el-input v-model="add_form.capacity" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="box_footer clear left">
            <el-form-item>
              <el-button type="text" size="small" @click="clearForm('add_form','addFlag')">取消</el-button>
              <el-button type="text" size="small" @click="addSubmit('add_form')">确定</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>

    </el-dialog>

    <!--编辑-->
    <el-dialog title="编辑" :visible.sync="editFlag" @close="editFlag=false" class="gg-dialog">
      <div class="clear box_body" style="height: 345px;">
        <el-form ref="edit_form" :model="edit_form" @close="editFlag=false" :rules="edit_rules">
          <div class="left clear">
            <el-form-item label="编号：" label-width="155px" prop="order">
              <el-input v-model="edit_form.order" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="位置：" label-width='155px' prop="location">
              <el-input v-model="edit_form.location" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="生产厂家：" label-width='155px' prop="manufacturer">
              <el-input v-model="edit_form.manufacturer" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="生产厂家联系方式：" label-width='155px' prop="manufacturer_tel">
              <el-input v-model="edit_form.manufacturer_tel" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="维保单位：" label-width='155px' prop="maintenance">
              <el-input v-model="edit_form.maintenance" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="维保单位联系方式：" label-width='155px' prop="maintenance_tel">
              <el-input v-model="edit_form.maintenance_tel" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="安装时间：" label-width='155px' prop="date">
              <el-date-picker v-model="edit_form.date" type="date" placeholder="选择日期" align="right" format='yyyy-MM-dd'
                              value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="型号：" label-width='155px' prop="model">
              <el-input v-model="edit_form.model" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="额定速度(m/s)：" label-width='155px' prop="rated">
              <el-input v-model="edit_form.rated" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="额定载重量(kg)：" label-width='155px' prop="capacity">
              <el-input v-model="edit_form.capacity" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="box_footer clear left">
            <el-form-item>
              <el-button type="text" size="small" @click="editFlag=false">取消</el-button>
              <el-button type="text" size="small" @click="editSubmit('edit_form')">确定</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>

    </el-dialog>

    <!--检修-->
    <el-dialog title="检修登记及结果" :visible.sync="maintainFlag" @close="clearForm('maintain_form','maintainFlag')" class="gg-dialog">
      <div class="clear box_body" style="height: 345px;">
        <el-form ref="maintain_form" :model="maintain_form" @close="clearForm('maintain_form','maintainFlag')"
                 :rules="maintain_rules">
          <div class="left clear">
            <el-form-item label="检修员：" label-width="155px" prop="name">
              <el-input v-model="maintain_form.name" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="检修时间：" label-width='155px' prop="examine_date">
              <el-date-picker v-model="maintain_form.examine_date" type="date" placeholder="选择日期" align="right"
                              format='yyyy-MM-dd' value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="检修内容：" label-width='155px' prop="check_con">
              <el-input v-model="maintain_form.check_con" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="检修结果：" label-width='153px' prop="check_result">
              <el-input v-model="maintain_form.check_result" placeholder="请填写"></el-input>
            </el-form-item>
          </div>
          <div class="left clear">
            <el-form-item label="下次检修时间：" label-width='155px' prop="next_examine_date">
              <el-date-picker v-model="maintain_form.next_examine_date" type="date" placeholder="选择日期" align="right"
                              format='yyyy-MM-dd' value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </div>
          <div class="box_footer clear left">
            <el-form-item>
              <el-button type="text" size="small" @click="clearForm('maintain_form','maintainFlag')">取消</el-button>
              <el-button type="text" size="small" @click="maintainSubmit('maintain_form')">确定</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>

    </el-dialog>

    <!--查看-->
    <el-dialog title="检修记录" :visible.sync="checkFlag" width="70%" @close="checkFlag=false" class="gg-dialog">
      <el-table :data="check_data" border>
        <el-table-column property="uname" label="检修员" width="150"></el-table-column>
        <el-table-column property="dtime" label="检修时间" width="220"></el-table-column>
        <el-table-column property="contents" label="检修内容" width="355"></el-table-column>
        <el-table-column property="result" label="检修结果" width="355"></el-table-column>
        <el-table-column property="next_time" label="下次检修时间" width="220"></el-table-column>
      </el-table>
      <el-pagination background @size-change="changeCheck" @current-change="changeCurrentCheck"
                     :current-page.sync="current_check_page" :page-size="check_num"
                     layout="total, prev, pager, next, jumper" :total="check_total">
      </el-pagination>
    </el-dialog>

    <!--页码-->
    <el-pagination class="page-warp" background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                   :current-page.sync="current_page" :page-size="size_num" layout="total, prev, pager, next, jumper"
                   :total="total_num">
    </el-pagination>
  </div>
</template>

<script>
  export default {
    name: 'msgManagement',
    data () {
      return {
        loadLock: false,
        now_order: 0,
        order_list: [],
        now_local: 0,
        local_list: [],
        tableData: [],
        current_page: 1,
        size_num: 12,
        total_num: 0,
        //编辑
        editFlag: false,
        edit_id: '',
        edit_form: {
          order: '',
          location: '',
          manufacturer: '',
          manufacturer_tel: '',
          maintenance: '',
          maintenance_tel: '',
          date: '',
          model: '',
          rated: '',
          capacity: ''
        },
        edit_rules: {
          order: [{required: true, message: '请输入编号', trigger: 'blur'}],
          location: [{required: true, message: '请输入位置', trigger: 'blur'}],
          manufacturer: [{required: false}],
          manufacturer_tel: [{required: false}],
          maintenance: [{required: false}],
          maintenance_tel: [{required: false}],
          date: [{required: true, message: '请选择安装时间', trigger: 'blur'}],
          model: [{required: false}],
          rated: [{required: true, message: '请输入额定速度', trigger: 'blur'}],
          capacity: [{required: true, message: '请输入额定载重量', trigger: 'blur'}],
        },
        //检修
        maintainFlag: false,
        maintain_id: '',
        maintain_form: {
          name: '',
          examine_date: '',
          check_con: '',
          check_result: '',
          next_examine_date: ''
        },
        maintain_rules: {
          name: [{required: true, message: '请填写检修员', trigger: 'blur'}],
          examine_date: [{required: true, message: '请选择时间', trigger: 'blur'}],
          check_con: [{required: true, message: '请填写内容', trigger: 'blur'}],
          check_result: [{required: true, message: '请填写结果', trigger: 'blur'}],
          next_examine_date: [{required: true, message: '请选择时间', trigger: 'blur'}],
        },
        //查看
        checkFlag: false,
        check_data: [],
        current_check_page: 1,
        check_num: 10,
        check_total: 100,
        //新增
        addFlag: false,
        add_form: {
          order: '',
          location: '',
          manufacturer: '',
          manufacturer_tel: '',
          maintenance: '',
          maintenance_tel: '',
          date: '',
          model: '',
          rated: '',
          capacity: ''
        },
      };
    },
    mounted () {
      this.loadLock = true;
      this.initSelect();
      this.query(1);
    },
    methods: {
      initSelect () {
        this.$post('php', 'elevator/get_raw_type_list', {})
          .then((response) => {
            this.order_list = [];
            this.local_list = [];
            let temp = {id: 0, name: '全部'};
            let temp_number = response.data.data_list.number;
            this.order_list.push(temp);
            for (let i in temp_number) {
              if (temp_number.hasOwnProperty(i)) {
                this.order_list.push({id: temp_number[i], name: temp_number[i]});
              }
            }
            let temp_local = response.data.data_list.location;
            this.local_list.push(temp);
            for (let i in temp_local) {
              if (temp_local.hasOwnProperty(i)) {
                this.local_list.push({id: temp_local[i], name: temp_local[i]});

                /*this.local_list.sort(function(a,b){
                      return b.localeCompare(a);       //排序,英文排序,汉字排在英文后面
                  });*/
                /*if(temp_local[i] == 'A'){
                  this.local_list[1] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == 'B'){
                  this.local_list[2] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == 'C'){
                  this.local_list[3] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == 'D'){
                  this.local_list[4] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == 'E'){
                  this.local_list[5] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == 'F'){
                  this.local_list[6] = {id:temp_local[i],name:temp_local[i]}
                }else if(temp_local[i] == '货梯'){
                  this.local_list[7] = {id:temp_local[i],name:temp_local[i]}
                }*/
              }
            }

          })
          .catch((response) => {});
      },
      query (page) {
        this.$post('php', 'elevator/get_list', {
          per_page: this.size_num,
          cur_page: page,
          number: this.now_order,
          location: this.now_local
        })
          .then((response) => {
            this.loadLock = false;
            this.tableData = response.data.data_list;
            this.total_num = response.data.total_rows;
          })
          .catch((response) => {});
      },
      handleSizeChange (val) {
        this.query(val);
      },
      handleCurrentChange (val) {
        this.query(val);
      },
      //编辑
      editInfo (index, row) {
        this.edit_id = row.id;
        this.edit_form.order = row.number;
        this.edit_form.location = row.location;
        this.edit_form.manufacturer = row.manufacturer;
        this.edit_form.manufacturer_tel = row.phone;
        this.edit_form.maintenance = row.maintain;
        this.edit_form.maintenance_tel = row.telephone;
        this.edit_form.date = row.vtss;
        this.edit_form.model = row.type;
        this.edit_form.rated = row.rated;
        this.edit_form.capacity = row.capacity;
        this.editFlag = true;
      },
      editSubmit (formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.$post('php', 'elevator/edit', {
              id: this.edit_id,
              number: this.edit_form.order,
              location: this.edit_form.location,
              manufacturer: this.edit_form.manufacturer,
              phone: this.edit_form.manufacturer_tel,
              maintain: this.edit_form.maintenance,
              telephone: this.edit_form.maintenance_tel,
              type: this.edit_form.model,
              rated: this.edit_form.rated,
              capacity: this.edit_form.capacity,
              vtss: this.edit_form.date
            })
              .then((response) => {
                if (response.status == 200) {
                  this.$message({
                    type: 'success',
                    message: '修改成功'
                  });

                  //重新渲染页面
                  this.initSelect();
                  this.query(this.current_page);
                } else {
                  this.$message({
                    type: 'error',
                    message: response.msg
                  });
                }
                this.editFlag = false;
              })
              .catch((response) => {});
          } else {
            return false;
          }
        });
      },
      //检修
      maintain (index, row) {
        this.maintain_id = row.id;
        this.maintainFlag = true;
      },
      maintainSubmit (formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.$post('php', 'elevator_repairer/add', {
              inf_id: this.maintain_id,
              uname: this.maintain_form.name,
              contents: this.maintain_form.check_con,
              result: this.maintain_form.check_result,
              dtime: this.maintain_form.examine_date,
              next_time: this.maintain_form.next_examine_date
            })
              .then((response) => {
                if (response.status == 200) {
                  this.$message({
                    type: 'success',
                    message: '操作成功'
                  });
                  this.clearForm('maintain_form', 'maintainFlag');
                } else {
                  this.$message({
                    type: 'error',
                    message: response.msg
                  });
                }
                this.editFlag = false;
              })
              .catch((response) => {});
          } else {
            return false;
          }
        });
      },
      //查看
      check (row) {
        this.check_id = row.id;
        this.changeCheck(1);
        this.checkFlag = true;
      },
      changeCheck (val) {
        this.$post('php', 'elevator_repairer/get_list', {
          per_page: this.check_num,
          cur_page: val,
          inf_id: this.check_id
        })
          .then((response) => {
            let temp_data = response.data.data_list;
            this.check_total = response.data.total_rows;
            this.check_data = response.data.data_list;
          })
          .catch((response) => {});
      },
      changeCurrentCheck (val) {
        this.changeCheck(val);
      },
      //新增
      addSubmit (formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.$post('php', 'elevator/add', {
              number: this.add_form.order,
              location: this.add_form.location,
              manufacturer: this.add_form.manufacturer,
              phone: this.add_form.manufacturer_tel,
              maintain: this.add_form.maintenance,
              telephone: this.add_form.maintenance_tel,
              type: this.add_form.model,
              rated: this.add_form.rated,
              capacity: this.add_form.capacity,
              vtss: this.add_form.date
            })
              .then((response) => {
                if (response.status == 200) {
                  this.$message({
                    type: 'success',
                    message: '添加成功'
                  });
                  this.query(this.current_page);
                  this.clearForm('add_form', 'addFlag');
                } else {
                  this.$message({
                    type: 'error',
                    message: response.msg
                  });
                }
                this.clearForm('add_form', 'addFlag');
              })
              .catch((response) => {});
          } else {
            return false;
          }
        });
      },
      clearForm (formName, flag) {
        let _this = this;
        _this.$refs[formName].resetFields();
        _this[flag] = false;
      },
      messageInfo (response) {
        if (response.status == 200) {
          this.$message({
            type: 'success',
            message: '操作成功'
          });
        } else {
          this.$message({
            type: 'error',
            message: response.msg
          });
        }

      }
    }
  };
</script>

<style scoped lang="scss">
  .con_wrap {
    padding: 10px;
    height: 821px;
    .top_wrap {
      padding: $box-inner-gap;
      background: $stable;
      width: 100%;
      height: 44px;
      line-height: 44px;
      span {
        color: $light;
        height: 32px;
        line-height: 32px;
      }
      .item_wrap {
        margin-right: 20px;
        font-size: $font-size-small;

        .select_name {
          margin-right: 10px;
        }
        .split_line {
          margin: 0 10px;
        }
      }
      .info_wrap {
        span {
          margin-left: 20px;
        }
      }
      .fun_btn {
        background: #0C1424;
        color: $light;
        border: none;
      }
    }

    // .table_wrap{
    //   .top-bar {
    //     margin: 0 0 10px;
    //     overflow: hidden;

    //     .el-button {
    //       margin: 0 5px;
    //     }
    //   }
    // }
    .table_wrap {
      background-color: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }
    .page-warp {
      background-color: $stable;
    }
    .el-dialog {
      .el-form {
        div {
          width: 95%;
          margin: 0 auto;
        }
        .box_footer {
          text-align: right;
          padding-right: 20px;
        }
      }
    }
  }
</style>
