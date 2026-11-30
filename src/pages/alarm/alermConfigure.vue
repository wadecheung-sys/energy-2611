<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="select_wrap condition-warp">
      <el-form :inline="true">
        <el-form-item label="大类：">
          <el-select v-model="alerm_type_name" placeholder="请选择" @change="get_alerm_cate($event,'query')">
            <el-option v-for="item in alerm_type_option" :key="item.id" :label="item.type_name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="报警类别：">
          <el-select v-model="cate_name" placeholder="请选择">
            <el-option v-for="item in cate_list" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="等级：">
          <el-select v-model="all_level_name" placeholder="请选择">
            <el-option v-for="item in all_level_list" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="区域：">
          <el-select v-model="area_val" placeholder="请选择">
            <el-option v-for="item in area_list" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="left" @click="query(1)">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!--信息表格-->
    <div class="table_wrap">

      <div class="top-bar">
        <div class="box-title">报警配置表<el-button type="primary" class="btn right" @click="add">新增</el-button></div>
      </div>
      <el-table :data="tableData" min-height="650" border style="width: 100%">
        <el-table-column prop="alerm_type" label="大类" width="80">
        </el-table-column>
        <el-table-column prop="config_level" label="报警等级" width="60">
        </el-table-column>
        <el-table-column prop="category" label="报警小类" width="100" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="factory_name" label="区域" width="100" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="tag_name" label="参数" width="120" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="device_name" label="设备/商户" width="150" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="config_desc" label="报警描述" show-overflow-tooltip>
        </el-table-column>
        <el-table-column label="报警设置">
          <el-table-column prop="h_level1" label="高限" width="100" :formatter="formatStr">
          </el-table-column>
          <el-table-column prop="h_level2" label="高高限" width="100" :formatter="formatStr">
          </el-table-column>
          <el-table-column prop="l_level1" label="低限" width="100" :formatter="formatStr">
          </el-table-column>
          <el-table-column prop="l_level2" label="低低限" width="100" :formatter="formatStr">
          </el-table-column>
          <el-table-column prop="position_val" label="开关" width="100" :formatter="formatStr">
          </el-table-column>
        </el-table-column>
        <el-table-column prop="is_effect" label="是否生效" width="50">
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="btn" @click="edit(scope.$index, scope.row)">编辑</el-link>
            <el-link type="danger" :underline="false" class="btn" @click="del(scope.$index, scope.row)">删除</el-link>
          </template>
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>

      </el-table>
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                     :current-page.sync="currentPage" :page-size="size_num" layout="total, prev, pager, next, jumper"
                     :total="total_num">
      </el-pagination>
      <!--编辑-->
      <el-dialog title="编辑" :visible.sync="showFlag" class="gg-dialog">
        <div class="clear box_body" style="height: 345px;">
          <div class="left half_box clear">
            <span class="item_name left">大类：</span>
            <span class="item_con left">{{alerm_type}}</span>
          </div>
          <div class="left half_box clear">
            <span class="item_name left">区域：</span>
            <span class="item_con left"> {{ edit_factory }} </span>
          </div>
          <div class="left half_box clear">
            <span class="item_name left">设备/商户：</span>
            <span class="item_con left"> {{ device_name }} </span>
          </div>
          <div class="left half_box clear">
            <span class="item_name left">参数：</span>
            <span class="item_con left">{{edit_tag}}</span>
          </div>
          <el-form ref="edit_form" :model="edit_form" @close="clear_form">
            <div class="left half_box clear">
              <el-form-item label="报警类别：" label-width="85px" prop="edit_cate_name">
                <el-select v-model="edit_form.edit_cate_name" placeholder="请选择" class='left' @change='update_set'>
                  <el-option-group v-for="group in edit_form.edit_cate_list" :key="group.id" :label="group.name"
                                   :value="group.id" ref='edit_group'>
                    <el-option v-for="item in group.nodes" :key="item.id" :label="item.name" :value="item.id">
                    </el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
            </div>
            <div class="left half_box clear">
              <el-form-item label="等级：" label-width='85px' prop="edit_level">
                <el-select v-model="edit_form.edit_level" placeholder="请选择" class='left'>
                  <el-option v-for="item in level_list" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
            <div class="clear left des_wrap">
              <el-form-item label="报警描述：" label-width='85px' prop="edit_des">
                <textarea name="" rows="6" cols="" class="left" v-model="edit_form.edit_des"></textarea>
              </el-form-item>
            </div>
            <div class="clear left value_wrap" v-if="edit_cate_p_name == '变位告警'">
              <el-form-item label="报警设置：" prop="edit_position_val">
                <el-radio-group v-model="edit_form.edit_position_val" class="left">
                  <el-radio :label="1">开(至1)</el-radio>
                  <el-radio :label="0">关(至0)</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div class="clear left value_wrap" v-else-if="edit_cate_p_name == '动作告警'">
              <span class="item_name left">报警设置：</span>
              <span class="left">开关都报警</span>
            </div>
            <div class="clear left value_wrap" v-else>
              <span class="item_name left">报警设置：</span>
              <el-form-item label="高限：" label-width='60px' prop="edit_h_l" class="left">
                <input type="text" class="val_box left" v-model="edit_form.edit_h_l"/>
              </el-form-item>
              <el-form-item label="高高限：" label-width='70px' prop="edit_hh_l" class="left">
                <input type="text" class="val_box left" v-model="edit_form.edit_hh_l"/>
              </el-form-item>
              <el-form-item label="低限：" label-width='60px' prop="edit_l_l" class="left">
                <input type="text" class="val_box left" v-model="edit_form.edit_l_l"/>
              </el-form-item>
              <el-form-item label="低低限：" label-width='70px' prop="edit_ll_l" class="left">
                <input type="text" class="val_box left" v-model="edit_form.edit_ll_l"/>
              </el-form-item>
            </div>
            <div class="clear left value_wrap">
              <el-form-item label="是否生效：" prop="edit_effect_val">
                <el-radio-group v-model="edit_form.edit_effect_val" class="left">
                  <el-radio :label="1">是</el-radio>
                  <el-radio :label="0">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div class="box_footer clear left">
              <el-form-item>
                <el-button size="small" @click="clear_form">取消</el-button>
                <el-button type="primary" size="small" @click="editSubmit('edit_form')">确定</el-button>
              </el-form-item>
            </div>
          </el-form>
        </div>

      </el-dialog>

      <el-dialog title="删除" :visible.sync="delFlag" class="gg-dialog">
        <div class="clear box_body">
          <p class="del_p">您确定删除该条配置吗</p>
        </div>
        <div class="box_footer clear">
          <el-button  size="small" @click="delFlag = false">取消</el-button>
          <el-button type="primary" size="small" @click="del_fun">确定</el-button>
        </div>
      </el-dialog>

      <el-dialog title="新增" :visible.sync="addFlag" class="add_box gg-dialog" @close="clear_add_form" label-width="85px">
        <el-form ref="add_form" :model="add_form">
          <div class="clear box_body" style="height: 500px;">
            <div class="clear" style="height: 95px;">
              <div class="left half_box clear">
                <el-form-item label="大类：" prop="add_type_id">
                  <el-select v-model="add_form.add_type_id" placeholder="请选择" class='left'
                             @change="get_alerm_cate($event,'add')">
                    <el-option v-for="item in add_form.add_type_list" :key="item.id" :label="item.type_name"
                               :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </div>
              <div class="left half_box clear">
                <el-form-item label="报警类别：" prop="add_cate_id">
                  <el-select v-model="add_form.add_cate_id" placeholder="请选择" class="left">
                    <el-option-group v-for="group in add_form.add_cate_list" :key="group.id" :label="group.name"
                                     :value="group.id">
                      <el-option v-for="item in group.nodes" :key="item.id" :label="item.name" :value="item.id"
                                 @click.native="getItem($event)">
                      </el-option>
                    </el-option-group>
                  </el-select>
                </el-form-item>
              </div>
              <div class="left half_box clear">
                <el-form-item label="等级：" prop="add_level_id">
                  <el-select v-model="add_form.add_level_id" placeholder="请选择" class='left'>
                    <el-option v-for="item in level_list" :key="item.value" :label="item.label" :value="item.value">
                    </el-option>
                  </el-select>
                </el-form-item>
              </div>
              <div class="left half_box clear">
                <el-form-item label="区域：" prop="add_area_id">
                  <el-select v-model="add_form.add_area_id" placeholder="请选择" class='left'
                             @change="getTree(add_form.add_type_id,add_form.add_area_id)">
                    <el-option v-for="item in add_form.add_area_list" :key="item.id" :label="item.name"
                               :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <div class="clear" style="width:100%;height: 200px;overflow-y: auto;">
              <span class="item_name left">{{now_item_des}}:</span>
              <div class='left'>
                <el-tree ref="tree" :data="add_device_tree" show-checkbox node-key="id" :check-strictly="true"
                         :default-expanded-keys="[]" :default-checked-keys="[]" :props="defaultProps"
                         id="none_parent_tree" @check="getCheckedNodes">
                </el-tree>
              </div>
            </div>
            <!--<div class="clear" style="width:100%;height: 200px;overflow-y: auto;" v-else>
                            <span class="item_name left">商户：</span>
                            <div class='left'>
                                <el-tree ref="merchant_tree" :data="add_merchant_tree" show-checkbox node-key="id" :check-strictly="true" :default-expanded-keys="[]" :default-checked-keys="[]" :props="defaultProps" id="none_parent_tree" @check="getCheckedNodes">
                                </el-tree>
                            </div>

                        </div>-->
            <div class="clear device_box">
              <el-form-item label="参数：" prop="add_tag_id">
                <el-select v-model="add_form.add_tag_id" placeholder="请选择" class='left' @focus="getTags">
                  <el-option v-for="item in add_form.add_tag_list" :key="item.id" :label="item.Cname"
                             :value="item.Ename">
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
            <div class="clear des_box">
              <el-form-item label="报警描述：" prop="add_des">
                <textarea name="" rows="6" cols="" class="left" placeholder="请输入描述..."
                          v-model="add_form.add_des"></textarea>
              </el-form-item>
            </div>


            <div class="clear left value_wrap" v-if="add_cate_p_name == '越限告警'">
              <span class="item_name left">报警设置：</span>
              <el-form-item label="高限：" label-width='60px' prop="add_h_l" class="left">
                <input type="text" class="val_box left" v-model="add_form.add_h_l"/>
              </el-form-item>
              <el-form-item label="高高限：" label-width='70px' prop="add_hh_l" class="left">
                <input type="text" class="val_box left" v-model="add_form.add_hh_l"/>
              </el-form-item>
              <el-form-item label="低限：" label-width='60px' prop="add_l_l" class="left">
                <input type="text" class="val_box left" v-model="add_form.add_l_l"/>
              </el-form-item>
              <el-form-item label="低低限：" label-width='70px' prop="add_ll_l" class="left">
                <input type="text" class="val_box left" v-model="add_form.add_ll_l"/>
              </el-form-item>
            </div>
            <div class="clear left value_wrap" v-else-if="add_cate_p_name == '动作告警'">
              <span class="item_name left">报警设置：</span>
              <span class="left">开关都报警</span>
            </div>
            <div class="clear left value_wrap" v-else>
              <el-form-item label="报警设置：" prop="add_position_val">
                <el-radio-group v-model="add_form.add_position_val" class="left">
                  <el-radio label="1">开(至1)</el-radio>
                  <el-radio label="0">关(至0)</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div class="clear left value_wrap">
              <el-form-item label="是否生效：" prop="add_effect_val">
                <el-radio-group v-model="add_form.add_effect_val" class="left">
                  <el-radio label="1">是</el-radio>
                  <el-radio label="0">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div class="box_footer clear left">
              <el-form-item>
                <el-button size="small" @click="clear_add_form">取消</el-button>
                <el-button type="primary" size="small" @click="addSubmit('add_form')">确定</el-button>
              </el-form-item>
            </div>
          </div>
        </el-form>
      </el-dialog>
    </div>

  </div>

</template>

<script>
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'alermConfigure',
    components: {
      emptyData
    },
    created () {
      this.init_select();

    },
    data: function () {
      return {
        loadLock: false,
        //初始化
        tableData: [],
        alerm_type_name: 0,
        alerm_type_option: [], //大类
        cate_name: 0, //类别
        cate_list: [],
        all_level_name: 0, //报警等级
        all_level_list: [{
          value: 0,
          label: '全部'
        }, {
          value: 1,
          label: 1
        }, {
          value: 2,
          label: 2
        }, {
          value: 3,
          label: 3
        }, {
          value: 4,
          label: 4
        }, {
          value: 5,
          lable: 5
        }],
        area_val: 0, //区域
        area_list: [],
        //新增
        add_form: {
          add_type_id: '',
          add_type_list: [],
          add_cate_id: '',
          add_cate_list: [],
          add_level_id: 1,
          add_area_id: '',
          add_area_list: [],
          add_tag_id: '',
          add_tag_list: [],
          add_h_l: '',
          add_hh_l: '',
          add_l_l: '',
          add_ll_l: '',
          add_position_val: 1,
          add_effect_val: '1',
        },
        add_device_tree: [],
        add_merchant_tree: [],
        defaultProps: {
          children: 'nodes',
          label: 'text',
          value: 'device_id'
        },
        nodes_str: [],
        add_des: '',
        add_cate_p_name: '越限告警',
        add_cate_p_id: '',
        //模态框标识
        showFlag: false,
        delFlag: false,
        addFlag: false,
        //报警等级
        level_list: [{
          value: 1,
          label: 1
        }, {
          value: 2,
          label: 2
        }, {
          value: 3,
          label: 3
        }, {
          value: 4,
          label: 4
        }, {
          value: 5,
          lable: 5
        }],
        //编辑弹框的数据
        edit_form: {
          edit_cate_name: '',
          edit_cate_list: '',
          edit_level: '',
          edit_des: '',
          edit_h_l: '',
          edit_hh_l: '',
          edit_l_l: '',
          edit_ll_l: '',
          edit_position_val: '',
          edit_effect_val: ''
        },
        edit_id: '',
        alerm_type: '',
        alerm_type_id: '',
        edit_factory: '',
        device_name: '',
        edit_tag: '',
        edit_cate_id: '',
        edit_cate_p_name: '', //报警类别的名字,用来判断显示对应的设置
        edit_cate_p_id: '',
        //页码
        total_num: 1000,
        size_num: 16,
        currentPage: 1,
        //删除
        del_id: '',
        add_submit_tag: true,              //是否可以提交
        now_item_des: '设备'
      };
    },
    mounted () {
      this.loadLock = true;
    },
    methods: {
      init_select () {
        this.$ajax.all([
          this.$post('php', 'alConf/getAlermType', {}),
          this.$post('php', 'alerm/getCategoryAndRoom', {})
        ])
          .then(this.$ajax.spread((alermType, alermArea) => {
            var alermType = alermType.data;
            var alermArea = alermArea.data;

            //页面select
            this.alerm_type_option = [{
              'type_name': '全部',
              'id': 0
            }].concat(alermType);
            this.area_list = [{
              'name': '全部',
              'id': 0
            }].concat(alermArea.factory);
            let temp_cate_list = [];
            for (let i in alermArea.type) {
              temp_cate_list[i] = {};
              temp_cate_list[i].id = alermArea.type[i].id;
              temp_cate_list[i].name = alermArea.type[i].config_name;
            }
            this.cate_list = [{
              'name': '全部',
              'id': 0
            }].concat(temp_cate_list);
            //新增select
            this.add_form.add_type_list = alermType;
            this.add_form.add_type_id = alermType[0].id;
            this.add_form.add_area_list = alermArea.factory;
            this.add_form.add_area_id = alermArea.factory[0].id;

            this.query(1);
          }));

      },
      //根据大类切换报警类别、获取设备树
      get_alerm_cate (val, fun_name) {
        this.add_form.add_tag_id = '';
        this.add_form.add_tag_list = [];
        if (val == 7 || val == 8) {
          this.now_item_des = '商户';
        } else {
          this.now_item_des = '设备';
        }
        this.$post('php', 'alConf/getCategoryRelation', {
          alerm_type_id: val
        })
          .then((response) => {
            if (fun_name == 'add') {
              //新增
              this.add_form.add_cate_list = response.data;
              this.getTree(val, this.add_form.add_area_id);
            } else {
              this.cate_list = [{
                'id': 0,
                'name': '全部',
                nodes: []
              }].concat(response.data);
            }

          }).catch((response) => {
          console.log(response);
        });
      },
      //分页
      handleSizeChange (val) {
        console.log(`每页 ${val} 条`);
      },
      handleCurrentChange (val) {
        this.query(val);
      },
      //查询
      query (page_num) {
        this.loadLock = true;
        let temp_page_num = page_num;
        this.$post('php', 'alConf/query', {
          alerm_type_id: this.alerm_type_name,
          category: this.cate_name,
          confLevel: this.all_level_name,
          factory_id: this.area_val,
          pagNum: page_num,
          pagSize: this.size_num
        })
          .then((response) => {
            this.loadLock = false;
            let temp_data = response.data.data;
            for (let i in temp_data) {
              if (temp_data.hasOwnProperty(i)) {
                if (temp_data[i].device_name) {
                  temp_data[i].device_name = temp_data[i].device_name;
                } else {
                  temp_data[i].device_name = temp_data[i].business_name;
                }
              }
            }
            this.tableData = temp_data;
            this.total_num = response.data.total;
            this.currentPage = temp_page_num;
          }, err => {
            this.loadLock = false;
          });
      },
      //编辑
      edit (index, row) {
        this.edit_id = row.id;
        this.alerm_type = row.alerm_type;
        this.edit_factory = row.factory_name;
        this.device_name = row.device_name;
        this.edit_tag = row.tag_name;
        this.alerm_type_id = row.alerm_type_id;
        this.edit_form.edit_des = row.config_desc;
        this.edit_form.edit_level = row.config_level;
        this.edit_form.edit_h_l = row.h_level1;
        this.edit_form.edit_hh_l = row.h_level2;
        this.edit_form.edit_l_l = row.l_level1;
        this.edit_form.edit_ll_l = row.l_level2;
        this.edit_form.edit_cate_name = row.category;
        this.updateCateList(row.alerm_type_id);
        this.edit_cate_id = row.cate_id;
        this.edit_form.edit_position_val = row.position_val == '开(至1)' ? 1 : (row.position_val == '关(至0)' ? 0 : 2);
        this.edit_form.edit_effect_val = row.is_effect == '是' ? 1 : (row.is_effect == '否' ? 0 : '');
        this.showFlag = true;

      },
      updateCateList (alerm_type_id) {
        this.$post('php', 'alConf/getCategoryRelation', {
          alerm_type_id: alerm_type_id
        })
          .then((response) => {
            this.edit_form.edit_cate_list = response.data;
            this.update_set(this.edit_cate_id);
          }).catch((response) => {
          console.log(response);
        });
      },
      update_set (val) {
        this.edit_cate_id = val;
        this.edit_form.edit_cate_list.forEach((item, index) => {
          item.nodes.forEach((child, index) => {
            if (parseInt(child.id) == parseInt(val)) {
              this.edit_cate_p_name = item.name;
              this.edit_cate_p_id = item.id;
            }
            return false;
          });
        });
      },
      editSubmit () {
        if (this.edit_cate_p_name != '变位告警' && this.edit_cate_p_name != '动作告警') {
          this.edit_form.edit_position_val = '';
          if (!this.edit_form.edit_h_l && !this.edit_form.edit_hh_l && !this.edit_form.edit_l_l && !this.edit_form.edit_ll_l) {
            this.$message({
              type: 'error',
              message: '请至少设置高限或低限'
            });
            return false;
          } else if (this.edit_form.edit_hh_l && !this.edit_form.edit_h_l) {
            this.$message({
              type: 'error',
              message: '请先设置高限'
            });
            return false;
          } else if (this.edit_form.edit_ll_l && !this.edit_form.edit_l_l) {
            this.$message({
              type: 'error',
              message: '请先设置低限'
            });
            return false;
          }
        } else if (this.edit_cate_p_name == '动作告警') {
          this.edit_form.edit_position_val = 2;
        } else {
          if (this.edit_cate_p_name == '变位告警' && this.edit_form.edit_position_val === '') {
            this.$message({
              type: 'error',
              message: '请设置报警'
            });
            return false;
          }
          this.edit_form.edit_h_l = '';
          this.edit_form.edit_hh_l = '';
          this.edit_form.edit_l_l = '';
          this.edit_form.edit_ll_l = '';
        }

        this.$post('php', 'alConf/update', {
          id: this.edit_id,
          parent_cate_id: this.edit_cate_p_id,
          alerm_type_id: this.alerm_type_id,
          category_id: this.edit_cate_id,
          confLevel: this.edit_form.edit_level,
          confDesc: this.edit_form.edit_des,
          hLevel1: this.edit_form.edit_h_l,
          hLevel2: this.edit_form.edit_hh_l,
          lLevel1: this.edit_form.edit_l_l,
          lLevel2: this.edit_form.edit_ll_l,
          position_val: this.edit_form.edit_position_val,
          is_effect: this.edit_form.edit_effect_val
        })
          .then((response) => {
            this.showFlag = false;
            this.query(this.currentPage);
          }).catch((response) => {
          console.log(response);
        });
      },
      clear_form (formData) {
        this.showFlag = false;
        this.$refs['edit_form'].resetFields(); //表单重置
      },
      clear_add_form () {
        this.addFlag = false;
        this.$refs['add_form'].resetFields(); //表单重置
      },
      //删除
      del (index, row) {
        this.delFlag = true;
        this.del_id = row.id;
      },
      del_fun () {
        this.$post('php', 'alConf/delete', {
          id: this.del_id
        })
          .then((response) => {
            this.query(this.currentPage);
            this.delFlag = false;
          }).catch((response) => {
          console.log(response);
        });
      },
      //新增
      add () {
        this.addFlag = true;
        this.get_alerm_cate(this.add_form.add_type_id, 'add'); //默认电的报警类别
        //生成默认设备树（电）
        //this.getTree(this.add_form.add_type_id,this.add_form.add_area_id);
      },
      //根据大类、区域获取设备树
      getTree (type_id, area_id) {
        this.$post('php', 'alConf/getRoomDeviceTagTree', {
          alerm_type_id: type_id,
          factory_id: area_id
        })
          .then((response) => {
            var tree_data = response.data;
            //this.loop_data(tree_data);
            this.add_device_tree = tree_data;
          }).catch((response) => {
          console.log(response);
        });
      },
      //遍历设备树，格式化数据
      loop_data (data) {
        for (let i of data) {
          //没有子节点
          if (!i.nodes) {
            i.nodes = i.devices;
            return false;
          } else {
            this.loop_data(i.nodes);
          }

        }
      },
      //设备树点击，获取设备id
      getCheckedNodes () {
        let all_node_arr = this.$refs.tree.getCheckedNodes();
        let half_node_arr = this.$refs.tree.getHalfCheckedNodes();
        let node_arr = all_node_arr.concat(half_node_arr);
        let checked_ids = [];
        for (let i in node_arr) {
          if (node_arr.hasOwnProperty(i)) {
            checked_ids.push(node_arr[i].device_id);
          }
        }
        this.nodes_str = checked_ids.join(',');
      },
      //商户id
      getMerchantNodes () {
        var ridsa = this.$refs.merchant_tree.getCheckedNodes(false);
        var temp_arr = [];
        for (let item in ridsa) {
          temp_arr.push(ridsa[item]['device_id']);
        }
        this.nodes_str = temp_arr.join(',');
      },
      //根据设备id获取参数列表
      getTags () {
        if (!this.nodes_str || this.nodes_str.length == 0) {
          this.$message({
            type: 'info',
            message: '请先选择设备'
          });
          return false;
        }
        this.$post('php', 'alConf/getTagByDeviceId', {
          device_id: this.nodes_str,
          alerm_type_id: this.add_form.add_type_id
        })
          .then((response) => {
            this.add_form.add_tag_list = response.data;
          }).catch((response) => {
          console.log(response);
        });
      },
      getItem (e) {
        //获取分组的大类名称
        this.add_cate_p_name = e.currentTarget.parentElement.parentElement.previousElementSibling.innerText;
        this.add_cate_p_id = e.currentTarget.parentElement.parentElement.parentElement.getAttribute('value');
      },
      addSubmit () {
        if (!this.add_form.add_cate_id) {
          this.$message({
            type: 'error',
            message: '请选择选择报警类别'
          });
          return false;
        } else if (!this.add_form.add_tag_id) {
          this.$message({
            type: 'error',
            message: '请选择选择配置参数'
          });
          return false;
        } else {
          //判断越限四个值的设定
          if (this.add_cate_p_name == '越限告警') {
            this.add_form.add_position_val = '';
            if (!this.add_form.add_h_l && !this.add_form.add_hh_l && !this.add_form.add_l_l && !this.add_form.add_ll_l) {
              this.$message({
                type: 'error',
                message: '请至少设置高限或低限'
              });
              return false;
            } else if (this.add_form.add_hh_l && !this.add_form.add_h_l) {
              this.$message({
                type: 'error',
                message: '请先设置高限'
              });
              return false;
            } else if (this.add_form.add_ll_l && !this.add_form.add_l_l) {
              this.$message({
                type: 'error',
                message: '请先设置低限'
              });
              return false;
            }
          } else if (this.add_cate_p_name == '动作告警') {
            this.add_form.add_position_val = 2;
          } else {
            if (this.add_cate_p_name == '变位告警' && !this.add_form.add_position_val) {
              this.$message({
                type: 'error',
                message: '请设置报警'
              });
              return false;
            }
            this.add_form.add_h_l = '';
            this.add_form.add_hh_l = '';
            this.add_form.add_l_l = '';
            this.add_form.add_ll_l = '';
          }

        }
        this.$post('php', 'alConf/save', {
          parent_cate_id: this.add_cate_p_id,
          alerm_type_id: this.add_form.add_type_id,
          category_id: this.add_form.add_cate_id,
          confLevel: this.add_form.add_level_id,
          factory_id: this.add_form.add_area_id,
          device_id: this.nodes_str,
          tag: this.add_form.add_tag_id,
          confDesc: this.add_form.add_des,
          hLevel1: this.add_form.add_h_l,
          hLevel2: this.add_form.add_hh_l,
          lLevel1: this.add_form.add_l_l,
          lLevel2: this.add_form.add_ll_l,
          position_val: this.add_form.add_position_val,
          is_effect: this.add_form.add_effect_val
        })
          .then((response) => {
            console.log(response);
            if (response.status == 205) {
              let msg = response.msg;
              this.$message({
                type: 'error',
                message: msg
              });
            } else {
              this.addFlag = false;
              this.query(1);
            }
          }).catch((response) => {
          console.log(response);
        });
      },
      formatStr: function (row, column, cellValue, index) {
        if (!cellValue) {
          return cellValue = '——';
        } else {
          return cellValue = cellValue;
        }
      },
      orgCheckChange (data, checked) {
        let temp_get_data = this.$refs.tree.getCheckedNodes();
        for (let i = 0; i <= temp_get_data.length; i++) {
          if (i > 0) {
            this.$refs.tree.setChecked(temp_get_data[0], false);
          }
        }
        const indexs = this.selectOrg.orgsid.indexOf(data.category_meter_id);
        // 如果不存在数组中，并且数组中已经有一个id并且checked为true的时候，代表不能再次选择。
        if (indexs < 0 && this.selectOrg.orgsid.length === 1 && checked) {
          this.$refs.tree.setChecked(this.selectOrg.orgsid[0], false);
        }
        this.selectOrg.orgsid = [];
        this.selectOrg.orgsid.push(data);
        this.tree_id_arr = [];
        this.tree_id = data.category_meter_id;
        this.tree_id_arr.push(this.tree_id);
      },

    }
  };
</script>

<style scoped lang="scss">
  .con_wrap {
    position: relative;
    height: 820px;
    padding-right: $box-inner-gap;
    .select_wrap {
      padding: $box-inner-gap;
      background: $stable;
      .select_name {
        color: $light;
        font-size: 14px;
        width: 60px;
        text-align: right;
        margin-left: 5px;
        height: 32px;
        line-height: 32px;
      }
      .area-select-box {
        margin-left: 10px;
        background: none;
        max-width: 150px;
        margin-bottom: 10px;
      }
      /*按钮样式*/
      .btn {
        margin-left: 10px;
        font-size: $font-size-base;
      }
      .fun_btn {
        background: $btn_default_bg;
        color: $light;
        border: none;
      }
    }

    .table_wrap {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background: $stable;
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;
        line-height: 32px;

        .el-button {
          margin: 0 5px;
        }
      }

      .el-link.el-link--primary{
        margin: 0 10px;
      }
    }

    .el-form-item.is-required:not(.is-no-asterisk) > .el-form-item__label:before {
      margin-left: -10px;
      display: none;
    }

    .el-dialog {
      .el-form-item--small.el-form-item {
        margin-bottom: 0;
      }
      .box_body {
        margin-bottom: 5px;
        width: 100%;
        .half_box {
          width: 50%;
          margin-bottom: 15px;
          height: 32px;
        }
        .item_name {
          width: 75px;
          text-align: right;
        }
        span {
          height: 32px;
          line-height: 32px;
          margin-right: 5px;
          color: $textColor;
        }
        .des_wrap {
          width: 100%;
          textarea {
            width: 95%;
            background: none;
            resize: none;
            border: 1px solid $dialog-border-color;
            margin-bottom: 0;
            color: $textColor;
          }
        }
        .value_wrap {
          width: 100%;
          margin-bottom: 15px;
        }
        .val_box {
          border: 1px solid $dialog-border-color;
          box-shadow: inset 0 0 5px $dialog-border-color;

          background: none;
          outline: none;
          width: 62px;
          height: 25px;
          line-height: 25px;
          margin-right: 15px;
          color: $textColor;
          padding-left: 3px;
          margin-top: 5px;
        }
        .el-radio-group {
          margin-top: 10px;
        }
        .del_p {
          color: $textColor;
          width: 100%;
          letter-spacing: 1px;
        }
      }
      .box_footer {
        width: 100%;
        border-top: 1px solid $dialog-border-color;
        text-align: right;
        padding-top: $box-inner-gap;
        .el-button--text {
          color: #D5D6D8;
          font-size: 15px;
        }
      }
    }

    .add_box {
      .des_box {
        height: 110px;
        width: 100%;
      }
      .device_box {
        height: 35px;
        margin-bottom: 15px;
        width: 100%;
        .el-select {
          width: 83%;
        }
      }
    }

  }

  .el-form-item.is-success .el-input__inner, .el-form-item.is-success .el-input__inner:focus, .el-form-item.is-success .el-textarea__inner, .el-form-item.is-success .el-textarea__inner:focus {
    border-color: #3374F6;
  }

  .el-tree__empty-text {
    min-width: 100px;
  }

  .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
    background: none;
  }


</style>
