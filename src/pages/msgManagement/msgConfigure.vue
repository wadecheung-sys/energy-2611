<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top_wrap clear">
      <div class="left clear item_wrap">
        <span class="select_name left">报警等级：</span>
        <el-select v-model="level">
          <el-option v-for="item in level_list" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </div>
      <div class="left clear item_wrap">
        <span class="select_name left">通知角色：</span>
        <el-select v-model="post_id">
          <el-option v-for="item in role_list" :key="item.id" :label="item.role_name" :value="item.id"></el-option>
        </el-select>
      </div>
      <el-button class="left" type="primary" @click="query(1)">查询</el-button>
      <el-button class="right" type="primary" @click="addItem" icon="el-icon-plus">新增</el-button>

    </div>
    <!--信息表格-->
    <div class="table_wrap">
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column prop="order" label="序号" width="190">
        </el-table-column>
        <el-table-column prop="alerm_level" label="报警等级(报警配置设定)" width="290">
        </el-table-column>
        <el-table-column prop="role_name" label="通知岗位(多个)" width="290">
        </el-table-column>
        <el-table-column prop="user_name" label="创建人" width="290">
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="290">
        </el-table-column>
        <el-table-column label="操作" align="center">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="btn" @click="editItem(scope.$index, scope.row)">编辑</el-link>
            <el-link type="danger" :underline="false" class="btn" @click="delOpen(scope.$index, scope.row)">删除</el-link>
          </template>
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>

      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                     :current-page.sync="current_page" :page-size="size_num" layout="total, prev, pager, next, jumper"
                     :total="total_num">
      </el-pagination>
      <el-dialog title="新增" :visible.sync="addFlag" class="little_dialog gg-dialog" @close="clearForm('add_form','addFlag')"
                 label-width="100px" width="385px">
        <el-form ref="add_form" :model="add_form" :rule="add_rules">
          <el-form-item label="报警等级：" prop="level">
            <el-select v-model="add_form.level" placeholder="请选择" class='left'>
              <el-option v-for="item in 5" :key="item" :label="item" :value="item"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="通知角色：" prop="role_id">
            <el-select v-model="add_form.role_id" placeholder="请选择" class="left" multiple
                       @change="getUser('add_form','add_info_list')" @remove-tag="getUser('add_form','add_info_list')">
              <el-option v-for="item in form_role_list" :key="item.id" :label="item.role_name"
                         :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <div class="role_wrap" v-if="show_add_role">
          <p class="title">该角色包含人员</p>
          <div class="tip_con clear" v-if="show_add_tip">
            <i class="iconfont left">&#xe66e;</i>
            <span class="left">该角色不包含任何手机号码用户请重新配置或补充用户信息</span>
          </div>
          <el-table :data="add_info_list" border style="width: 100%;" class="dialog_table" v-else max-height='400'>
            <el-table-column property="user_name" label="姓名" width="100" show-overflow-tooltip></el-table-column>
            <el-table-column property="phone" label="电话" width="123"></el-table-column>
            <el-table-column property="role_name" label="角色" width="120" show-overflow-tooltip></el-table-column>
          </el-table>
        </div>
        <div class="box_footer clear">
          <el-button type="primary" size="small" @click="addSubmit('add_form')" class="right" :disabled="show_add_tip">确定
          </el-button>
          <el-button size="small" @click="clearForm('add_form','addFlag')" class="right">取消</el-button>
        </div>
      </el-dialog>

      <el-dialog title="编辑" :visible.sync="editFlag" class="little_dialog gg-dialog" @close="clearForm('edit_form','editFlag')"
                 label-width="100px" width="385px">
        <el-form ref="edit_form" :model="edit_form" :rule="edit_rules">
          <el-form-item label="报警等级：" prop="level">
            <el-select v-model="edit_form.level" placeholder="请选择" class='left'>
              <el-option v-for="item in 5" :key="item" :label="item" :value="item"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="通知角色：" prop="role_id">
            <el-select v-model="edit_form.role_id" placeholder="请选择" class="left"
                       @change="getUser('edit_form','edit_info_list')">
              <el-option v-for="item in form_role_list" :key="item.id" :label="item.role_name"
                         :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <div class="role_wrap" v-if="show_edit_role">
          <p class="title">该角色包含人员</p>
          <div class="tip_con clear" v-if="show_edit_tip">
            <i class="iconfont left">&#xe66e;</i>
            <span class="left">该角色不包含任何手机号码用户请重新配置或补充用户信息</span>
          </div>
          <el-table :data="edit_info_list" border v-else max-height="400">
            <el-table-column property="user_name" label="姓名" width="100" show-overflow-tooltip></el-table-column>
            <el-table-column property="phone" label="电话" width="123"></el-table-column>
            <el-table-column property="role_name" label="角色" show-overflow-tooltip width="120"></el-table-column>
          </el-table>
        </div>
        <div class="box_footer clear">

          <el-button type="primary" size="small" @click="editSubmit('edit_form')" class="right" :disabled="show_edit_tip">
            确定
          </el-button>
          <el-button size="small" @click="clearForm('edit_form','editFlag')" class="right">取消</el-button>
        </div>
      </el-dialog>

      <el-dialog title="删除" class="gg_dialog" :visible.sync="delFlag" width="385px">
        <div class="clear box_body">
          <p>您确定删除该条配置吗？</p>
        </div>
        <div class="box_footer clear">
          <el-button type="primary" size="small" @click="delItem" class="right">确定</el-button>
          <el-button size="small" @click="delFlag = false" class="right">取消</el-button>

        </div>
      </el-dialog>


    </div>

  </div>
</template>

<script>
  import emptyData from '@/pages/common/empty'
  export default {
    name: 'msgConfigure',
    components: {
      emptyData,
    },
    data () {
      return {
        loadLock: false,
        level: '',
        post_id: '',
        role_list: [],
        tableData: [],
        current_page: 1,
        size_num: 18,
        total_num: 0,
        addFlag: false,
        add_form: {
          level: 1,
          role_id: []
        },
        add_rules: {
          level: [{required: true, message: '请选择等级', trigger: 'blur'}],
          role_id: [{required: true, message: '请选择角色', trigger: 'blur'}],
        },
        add_info_list: [],
        show_none_tip: false,
        delFlag: false,
        del_id: '',
        editFlag: false,
        edit_form: {
          level: 1,
          role_id: ''
        },
        edit_role_name: '',
        edit_id: '',
        edit_rules: {
          level: [{required: true, message: '请选择等级', trigger: 'blur'}],
          role_id: [{required: true, message: '请选择角色', trigger: 'blur'}],
        },
        edit_info_list: [],
        level_list: [
          {
            id: '',
            name: '全部'
          },
          {
            id: 1,
            name: '1'
          },
          {
            id: 2,
            name: '2'
          },
          {
            id: 3,
            name: '3'
          },
          {
            id: 4,
            name: '4'
          },
          {
            id: 5,
            name: '5'
          },
        ],
        form_role_list: [],
        show_add_role: false,
        show_edit_role: false,
        show_add_tip: false,
        show_edit_tip: false
      };
    },
    mounted () {
      this.loadLock = true;
      this.getRole();
    },
    methods: {
      getRole () {
        this.$post('php', 'message_manage/getRoles', {})
          .then((response) => {
            if (response.status === 200) {
              let temp = [{id: '', role_name: '全部'}];
              this.role_list = temp.concat(response.data.data_list);
              this.form_role_list = response.data.data_list;
              this.query(1);
            } else {
              this.$message({
                type: 'error',
                message: response.msg
              });
            }
          }).catch((response) => {
          console.log(response);
        });
      },
      query (page) {
        this.$post('php', 'message_manage/query', {
          alerm_level: this.level,
          role_id: this.post_id,
          pagSize: this.size_num,
          pagNum: page
        })
          .then((response) => {
            this.loadLock = false;
            if (response.status === 200) {
              let data = response.data.data_list;
              this.total_num = parseInt(data.total);

              this.tableData = data.configData;
              for (let i = 0; i < this.total_num; i++) {
                this.tableData[i].order = i + 1;
              }
            } else {
              this.$message({
                type: 'error',
                message: response.msg
              });
            }
          }).catch((response) => {
          console.log(response);
        });
      },
      addItem () {
        this.addFlag = true;
      },
      editItem (index, row) {
        this.edit_form.level = row.alerm_level;
        this.edit_role_name = row.role_name;
        for (let i in this.role_list) {
          if (this.role_list[i].role_name === this.edit_role_name) {
            this.edit_form.role_id = this.role_list[i].id;
          }
        }
        this.getUser('edit_form', 'edit_info_list');
        this.edit_id = row.id;
        this.editFlag = true;
      },
      delOpen (index, row) {
        this.delFlag = true;
        this.del_id = row.id;
      },
      delItem () {
        this.$post('php', 'message_manage/delete', {
          id: this.del_id
        })
          .then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.delFlag = false;
              this.query(this.current_page);
            } else {
              this.$message({
                message: response.msg,
                type: 'error'
              });
            }
          });
      },
      handleSizeChange (val) {
        this.query(val);
      },
      handleCurrentChange (val) {
        this.query(val);
      },
      clearForm (formName, form_flag) {
        this[form_flag] = false;
        this.$refs[formName].resetFields();
      },
      getUser (form_name, list_name) {
        let temp = this[form_name].role_id;
        let flag = form_name.split('_')[0];
        let flag_name = 'show_' + flag + '_role';
        let parameter_str;
        if (form_name == 'add_form') {
          parameter_str = temp.join(',');
        } else {
          parameter_str = temp;
        }
        if (temp.length !== 0) {
          this[flag_name] = true;
          let tip_name = 'show_' + flag + '_tip';
          this.$post('php', 'message_manage/getUserByRoleId', {
            role_id: parameter_str
          })
            .then((response) => {
              if (response.status === 200) {
                this[tip_name] = false;
                this[list_name] = response.data;
              } else if (response.status === 205) {
                this[tip_name] = true;
                this[list_name] = [];
              } else {
                this.$message({
                  message: response.msg,
                  type: 'error'
                });
              }
            });
        } else {
          this[flag_name] = false;
        }
      },
      addSubmit () {
        let len = this.add_form.role_id.length;
        if (len === 0) {
          this.$message({
            message: '请选择通知角色',
            type: 'error'
          });
          return false;
        } else {
          let parameter_str = this.add_form.role_id.join(',');
          this.$post('php', 'message_manage/save', {
            role_id: parameter_str,
            alerm_level: this.add_form.level,
          })
            .then((response) => {
              if (response.status === 200) {
                this.$message({
                  message: response.msg,
                  type: 'success'
                });
                this.clearForm('add_form', 'addFlag');
                this.query(this.current_page);
                this.show_add_role = false;
              } else if (response.status === 205) {
                let temp_arr = response.data.split(',');
                let msg_arr = [];
                for (let i in temp_arr) {
                  for (let j in this.form_role_list) {
                    if (temp_arr[i] == this.form_role_list[j].id) {
                      msg_arr.push(this.form_role_list[j].role_name);
                    }
                  }
                }
                let msg = msg_arr.join(',') + response.msg;
                this.$message({
                  message: msg,
                  type: 'error'
                });
              } else {
                this.$message({
                  message: response.msg,
                  type: 'error'
                });
              }
            });
        }
      },
      editSubmit () {
        this.$refs['edit_form'].validate((valid) => {
          if (valid) {
            this.$post('php', 'message_manage/update', {
              role_id: this.edit_form.role_id,
              alerm_level: this.edit_form.level,
              id: this.edit_id
            })
              .then((response) => {
                if (response.status === 200) {
                  this.$message({
                    message: response.msg,
                    type: 'success'
                  });
                  this.clearForm('edit_form', 'editFlag');
                  this.query(this.current_page);
                  this.show_edit_role = false;
                } else {
                  this.$message({
                    message: response.msg,
                    type: 'error'
                  });
                }
              });
          } else {
            return false;
          }
        });
      }
    }
  };
</script>

<style scoped lang="scss">
  .con_wrap {
    padding: 10px;

    .el-link{
      margin: 0 7px;
    }

    .top_wrap {
      padding: 10px;
      width: 100%;
      background-color: $stable;
      margin-bottom: $box-outer-gap;
      span {
        color: $light;
        height: 32px;
        line-height: 32px;
      }
      .item_wrap {
        margin-right: 20px;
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
    }
    .table_wrap{
      background-color: $stable;
      padding: $box-inner-gap;
    }
    .little_dialog {
      padding-bottom: 100px;
      .role_wrap {
        border-top: 1px solid $grey;
        margin-bottom: 10px;
        .title {
          color: $textColor;
        }
        .tip_con {
          width: 80%;
          margin: 0 auto;
          padding: 10px 0;
          i {
            color: #FF9921;
            font-size: 32px;
            line-height: 45px;
            margin-right: 10px;
          }
          span {
            color: $textColor;
            line-height: 22px;
            width: 76%;
          }
        }

      }
    }
    .box_footer {
      width: 100%;

      .el-button {
        margin-right: 15px;
      }
    }
  }
</style>
