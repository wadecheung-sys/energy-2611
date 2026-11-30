<template>
	<div class="print_con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)" ref="print">
       <div id="print_con">
       	<h2 class="page_title">
			{{factory_name}} {{meter_name_str}} {{tag_name_str}} {{date_from}}至{{date_to}}每{{date_interval_text}}数据
		</h2>
		<p class="print_time">打印时间：{{print_time}}</p>
		<div class="table_wrap">
			<!-- <el-table :data="tableData" border>
				<template v-for="(col,index) in tag_cols" fit='false'>
					<el-table-column :prop="col.prop" :label="col.label"></el-table-column>
				</template>
			</el-table> -->
			<template fit="false">
              <el-table :data="tableData" border>
                <el-table-column
                  v-for="(item,index) in table_title"
                  :prop="item.props"
                  :label="item.title"
                  :key="index"
                  width="160px"
                ></el-table-column>
              </el-table>
            </template>
		</div>
       </div>


	</div>
</template>

<script>
import {getNowFormatDate} from '../../utils/tools'
export default {
  name: 'instrument_print',
  data () {
    return {
      loadLock: false,
      date_from: '',
      date_to: '',
      factory_name: '',
      factory_id: '',
      print_time: '',
      tableData: [],
      tag_name_str: '',
      tag_cols: '',
      now_tag_cols: '',
      meter_list: [],
      meter_name_str: '',
      now_meter: '',
      date_interval: '',
      date_interval_text: '',
    }
		},
	    created(){
	    	this.initTable();
	    },
	    methods: {
	     	initTable(){
	     		let html_dom = document.querySelector('html');
	     		let body_dom = document.querySelector('body');
	     		let app_dom = document.querySelector('#app');
	     		html_dom.style.cssText = "height:auto;overflow:auto;";
	     		body_dom.style.cssText = "height:auto;overflow:auto;zoom:0.55";
	     		app_dom.style.cssText = "height:auto;overflow:auto;";
	     		this.loadLock= true;
	     		this.factory_id = this.$route.query.factory_id;
	     		this.date_from = this.$route.query.date_from;
	     		this.date_to = this.$route.query.date_to;
	     		this.date_interval = this.$route.query.date_interval;
	     		let tag_ids = this.$route.query.tag_ids;
				 let category_id = this.$route.query.category_id;
	     		this.$get('php','elecmeter_monitor/get_list',{
					factory_id: this.factory_id,
					tag_ids: tag_ids,
					category_id: category_id,
					date_from: this.date_from,
					date_to: this.date_to,
					date_interval: this.date_interval,
					is_print: 1,
				})
		    	.then((response)=>{
					let tabletitle = Object.values(response.data.data_list.title);
					let table_props = Object.keys(response.data.data_list.title);
					this.table_title = tabletitle.map((title, i) => ({
					title,
					props: table_props[i]
					}));
					this.tableData = response.data.data_list.content;
					this.total_num = response.data.total_rows;
					this.date_from =
					response.data.date_from.split(" ")[0] +
					" " +
					response.data.date_from.split(" ")[1].split(":")[0];
					this.date_to =
					response.data.date_to.split(" ")[0] +
					" " +
					response.data.date_to.split(" ")[1].split(":")[0];
		    		this.loadLock= false;
		    		// let data = response.data;
		    		// this.tableData = response.data;
					// this.factory_id = data.factory_id;
					// this.factory_list = data.project_factorys;
					// this.getFactoryName();
					// this.buildTableData(data,data.tag_list);   //所有数据
					// this.now_tag_cols = data.tag_ids;      //选中的tag
					// this.formatTableTittle(data.tag_list);   //格式化表头
					// this.meter_list = data.transform_tree;
					// this.now_meter = data.category_meter_ids;
			     	// this.getMeterName()
			     	// this.getInterval();
				    //获取现在的时间
				    let hour = this.formatStr(new Date().getHours());
				    let min = this.formatStr(new Date().getMinutes());
				    let sec = this.formatStr(new Date().getSeconds());
				    this.print_time = getNowFormatDate()+' '+ hour +':'+min+':'+ sec;
				  	setTimeout(function(){
				  		window.print();
				  	},0);
			    }).catch((response)=>{
			        console.log(response);
			    });
	     	},
	     	//格式化表头、筛选列列表
			formatTableTittle(data){
				var temp_down_list = {};
				this.checkList = [];
				this.down_list = [];
				this.tag_cols = [{ label: "时间", prop: "data_time"}];
				let tag_name_arr = [];
				for(let i in data){
					let temp_tag_col = this.now_tag_cols.split(',');
					//表头
					for(let x in temp_tag_col){
						if(data[i].tag_id == temp_tag_col[x]){
							let temp_tag_name = data[i].tag_name? data[i].tag_name: ""
							var temp = {label:data[i].alias_name,prop:temp_tag_name};
							this.tag_cols.push(temp);
							tag_name_arr.push(temp_tag_name);
						}

					}
					this.tag_name_str = tag_name_arr.join(",");    //tag 名称
				}
			},
			//生成表格数据
			buildTableData(data,tag_list){
				this.tableData=[];
				for( let i in data.electag_data){
					var tag_val_data_list = data.electag_data[i];
					for(let j in tag_val_data_list){
						var tag_val_data = tag_val_data_list[j].tag_val;
						var temp_val ={}
						temp_val['data_time'] = tag_val_data_list[j].data_time
						for(let x in tag_val_data){
							if( tag_list[x].tag_name ){
								var temp_name= tag_list[x].tag_name;
								temp_val[temp_name] = tag_val_data[x];
							}
						}
						this.tableData.push(temp_val);
					}
				}

			},
			//生成仪表名称
			getMeterName(){
				let temp_meter_arr = [];
				for(let i in this.meter_list){
					let fst_meter = this.meter_list[i];
					if(fst_meter.category_meter_id = this.now_meter){
						this.meter_name_str = fst_meter.text
					}else{
						for(let j in fst_meter.nodes){
							let sec_meter = fst_meter.nodes[j];
							if(sec_meter.category_meter_id = this.now_meter){
								this.meter_name_str = sec_meter.text
							}
						}
					}

				}
			},
			//获取间隔名称
			getInterval(){
				if(this.date_interval == '60'){
					this.date_interval_text = '一小时'
				}else{
					this.date_interval_text = this.date_interval+'分钟'
				}
			},
     		formatStr(str){
				if(str<10){
					return str="0"+str
				}else{
					return str;
				}
			},
			//生成厂区名称
			getFactoryName(){
				for(let i in this.factory_list){
					if(this.factory_list[i].id == this.factory_id){
						this.factory_name = this.factory_list[i].factory_name;
					}
				}
			}
	    },
	    watch: {
	      '$route': 'initTable'
	    }
  	}
</script>
<style scoped lang="scss">
	.print_con_wrap{
		background: $stable;
	  	padding-bottom:50px;
	  	.page_title{
	  		color: $light;
	  		margin:0;
	  		height:60px;
	  		line-height: 60px;
	  		font-size: normal;
	  		letter-spacing: 2px;
	  	}
	  	.print_time{
	  		color: $light;
	  		text-align: left;
	  		padding-left: 30px;
	  	}
	  	.table_wrap{
	  		width: 97%;
	  		margin:20px auto 50px;
	  		border-right: 1px solid #376cf2;
	  		border-bottom: 1px solid #376cf2;
	  	}
	}
</style>
