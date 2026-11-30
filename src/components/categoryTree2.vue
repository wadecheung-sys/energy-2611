<template>
    <div class="category-tree">
      <el-tree
        ref="tree"
        :data="treeData.data_list"
        empty-text="无数据"
        show-checkbox
        node-key="id"
        :default-expand-all='false'
        :props="defaultProps"
      
        @check="treeChange"
        class="tree_con">
        <span class="span-ellipsis" slot-scope="{ node, data }">
                  <span :title="node.label">{{ node.label }}</span>
                </span>
      </el-tree>
    </div>
  </template>
  <script>
  
    export default {
      name: 'categoryTree',
      components: {},
      props: ['treeData'],
      data () {
        return {
          //默认选中子节点
          defaultChecked: [],
          //数据配置格式规定
          defaultProps: {
            children: 'nodes',
            label: 'text',
            value: 'id'
          },
        };
      },
      created () {
        this.defaultChecked = this.treeData.check_list || [];
      },
      watch: {
        'treeData.check_list': function (newVal, oldVal) {
          this.defaultChecked = newVal;
        }
      },
  
      mounted () {
      },
      methods: {
        getTreeIdStr () {
          let all_node_arr = this.$refs.tree.getCheckedNodes();
          let half_node_arr = this.$refs.tree.getHalfCheckedNodes();
          let node_arr = all_node_arr.concat(half_node_arr);
          let checked_ids = [];
          for (let i in node_arr) {
            if (node_arr.hasOwnProperty(i)) {
              checked_ids.push(node_arr[i].id);
            }
          }
          let id_str = checked_ids.join(',');
          return id_str;
        },
        getTreeChildId: function (data) {
          let result = [];
          let rr = function (arr) {
            arr.forEach(function (item, i) {
              result.push(item.id);
              if (item.nodes && item.nodes.length > 0) {
                rr(item.nodes);
              }
            });
          };
          rr(data);
  
          return result;
        },
        //供父组件调用的change方法
        treeChange () {
          this.$emit('treeChange');
        }
      }
    };
  </script>
  <style scoped lang="scss">
    .category-tree {
      width: 100%;
      padding: 20px;
      min-height: 400px;
      .span-ellipsis {
        width: 100%;
        font-size: $font-size-small;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        display: block;
      }
      .condition-warp {
        width: 100%;
      }
    }
  </style>
  