<!--渐变色边框-->
<template>
	<div class="line_wrap">
		<div class="dot l_t_dot"></div>
		<div class="dot r_t_dot"></div>
		<div class="dot l_b_dot"></div>
		<div class="dot r_b_dot"></div>
		<slot></slot>
	</div>
</template>

<script>
export default{
	name:'gradientBox',
	data(){
		return{

		}
	}
}
</script>

<style scoped lang="scss">
	.line_wrap{
		border: 1px solid;
		@include gradual-blue-to-bottom($boder-gradual-blue);
		position: relative;
		margin:3px 3px 0px;
		.dot{
			width: 6px;
			height: 6px;
			background: linear-gradient(180deg,$positive-fa, $positive);
			position: absolute;
			border-radius: 50%;
		}
		.l_t_dot{
			left: -3px;
			top:-3px;
		}
		.r_t_dot{
			right: -3px;
			top:-3px;
		}
		.l_b_dot{
			left: -3px;
			bottom:-3px;
		}
		.r_b_dot{
			right: -3px;
			bottom:-3px;
		}
	}

</style>
