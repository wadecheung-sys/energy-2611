<template>
	<div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
		<h2 class="page_title">
			{{date_from}} 至 {{date_to}}能耗数据
		</h2>
		<p class="print_time">打印时间：{{print_time}}</p>
    <div class="table_wrap">
      <table id="table_con"></table>
    </div>

	</div>
</template>

<script>
	import {getNowFormatDate} from '../../utils/tools'
  export default {
    name: 'print',
    data () {
      return {
      	loadLock: false,
        date_from: '',
        date_to: '',
        print_time: ''
      }
    },
    mounted(){
      this.date_from = this.$route.query.date_from;
      this.date_to = this.$route.query.date_to;
    	this.init()
    },
    methods: {
      init(){
        let html_dom = document.querySelector('html');
        let body_dom = document.querySelector('body');
        let app_dom = document.querySelector('#app');
        html_dom.style.cssText = "height:auto;overflow:auto;";
        body_dom.style.cssText = "height:auto;overflow:auto;zoom:0.55";
        app_dom.style.cssText = "height:auto;overflow:auto;";
        this.loadLock= true;
        this.$get('php','efficiency_data/index',{
          data_type: this.$route.query.data_type,
          date_from: this.$route.query.date_from,
          date_to: this.$route.query.date_to,
          date_type: this.$route.query.date_type,
          usage: this.$route.query.usage,
          select_category_ids: this.$route.query.select_category_ids,
          factory_category_id: this.$route.query.factory_category_id,
        })
        .then((response) => {
          let data = response.data;
          let con = data.table_content;
          document.getElementById('table_con').innerHTML = con;
          //获取现在的时间
          let hour = this.formatStr(new Date().getHours());
          let min = this.formatStr(new Date().getMinutes());
          let sec = this.formatStr(new Date().getSeconds());
          this.print_time = getNowFormatDate()+' '+ hour +':'+min+':'+ sec;
          setTimeout(function(){
            window.print();
            //body_dom.style.cssText = "zoom:1;";
          },0);
          this.loadLock = false;
        })
      },
     	formatStr(str){
				if(str<10){
					return str="0"+str
				}else{
					return str;
				}
			}
    },
  }
</script>
<style scoped lang="scss">
	.con_wrap{
	  	height: 100vh;
	  	width: 100%;
	  	background: $stable;
	  	.page_title{
	  		color: $light;
	  		margin:0;
	  		height:60px;
	  		line-height: 60px;
	  		font-size: 18px;
	  		letter-spacing: 2px;
	  	}
	  	.print_time{
	  		color: $light;
	  		text-align: left;
	  		padding-left: 30px;
	  	}
	  	.table_wrap{
	  		width: 95%;
	  		margin:20px auto 50px;

	  	}
	}
</style>
