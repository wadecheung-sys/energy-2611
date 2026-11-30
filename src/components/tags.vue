<template>
  <div class="tags-warp">
    <span class="tab-prev" v-if="tagNavFlag" @click="onNavClick('prev')"><i class="el-icon-arrow-left"></i></span>
    <span class="tab-next" v-if="tagNavFlag" @click="onNavClick('next')"><i class="el-icon-arrow-right"></i></span>
    <div class="tag-scroll">
      <ul class="tag-list">
        <li class="tags-li" v-for="(item,index) in tagsList" :class="{'active': isActive(item.path)}" :key="index">
          <router-link :to="item.path" class="tags-li-title">
            {{item.title}}
          </router-link>
          <span class="close-current-tag" @click="closeTags(index,$event)"><i class="ggiconfont">&#xe608;</i></span>
        </li>
      </ul>
    </div>
    <!--<div class="three-btn">
      <el-button class="three_entrance" type="primary">
        <router-link to="/threeOperator">
          3D功能
        </router-link>
      </el-button>
    </div>-->

  </div>
</template>

<script>
  import bus from '../components/bus';

  export default {
    name: 'tags',
    components: {
      bus
    },
    data () {
      return {
        tagNavFlag: false,//是否显示左右滑动按钮
        tagsList: [],
        curOffset: 0,//tag滚动条的偏移量
        among: 0//tagList超出scroll的值
      };
    },
    methods: {
      isActive (path) {
        return path === this.$route.fullPath;
      },
      // 关闭单个标签
      closeTags (index,dom) {
        const delItem = this.tagsList.splice(index, 1)[0];

        const item = this.tagsList[index] ? this.tagsList[index] : this.tagsList[index - 1];
        if (item) {
          delItem.path === this.$route.fullPath && this.$router.push(item.path);
        } else {
          this.$router.push('/');
        }


        this.$nextTick(() => {
          //判断tag长度超出宽度 显示左右按钮
          let tagList = document.getElementsByClassName('tag-list');
          let tagLen = tagList.length ? tagList[0].offsetWidth : 0;

          let div = document.getElementsByClassName('tag-scroll');
          let divWidth = div.length ? div[0].offsetWidth : 0;

          if (divWidth < tagLen) {
            //this.among = (tagLen - divWidth) + 40;
            this.tagNavFlag = true;
            this.curOffset = this.curOffset +dom.currentTarget.parentNode.clientWidth;
          } else {
            this.tagNavFlag = false;
            if (tagList[0]) {
              this.css(tagList[0], 'transform', 'translateX(0px)');
            }
          }
        })




      },
      onNavClick: function (type) {
        let tagList = document.getElementsByClassName('tag-list');
        if (type === 'prev') {
          if (this.curOffset === 0) {
            return false;
          }
          this.curOffset = this.curOffset + 40;
        } else {
          if (Math.abs(this.among) < Math.abs(this.curOffset) - 60) {
            return false;
          }
          this.curOffset = this.curOffset - 40;
        }
        this.css(tagList[0], 'transform', 'translateX(' + this.curOffset + 'px)');
      },
      // 设置标签
      setTags (route) {
        const isExist = this.tagsList.some(item => {
          return item.path === route.fullPath;
        });
        if (!isExist) {

          this.tagsList.push({
            title: route.meta.title,
            path: route.fullPath,
            name: route.matched[1].components.default.name
          });


          //判断tag长度超出宽度 显示左右按钮
          this.$nextTick(() => {

            //新打开tab总长
            let tagList = document.getElementsByClassName('tag-list');
            let tagLen = tagList.length ? tagList[0].offsetWidth : 0;
            //tagLen = tagLen+20;//offsetWidth不计算外边距

            //tab容器宽度
            let div = document.getElementsByClassName('tag-scroll');
            let divWidth = div.length ? div[0].offsetWidth : 0;

            //当实际长度超出容器时
            if (divWidth > 0 && divWidth < tagLen) {
              this.tagNavFlag = true;
              //默认有40的padding
              //this.curOffset=this.curOffset === 0?this.curOffset-40:this.curOffset;
              //计算偏移量
              this.curOffset = -(tagList[0].childNodes[tagList[0].childElementCount -1].offsetWidth)+this.curOffset;
              this.css(tagList[0], 'transform', 'translateX(' + this.curOffset + 'px)');
            } else {
              this.tagNavFlag = false;
              if (tagList[0]) {
                this.css(tagList[0], 'transform', 'translateX(0px)');
              }
            }
          });

        }

      },
      css: function (dom, attr, val) {
        return dom.style[attr] = val;
      },
      handleTags (command) {
        command === 'other' ? this.closeOther() : this.closeAll();
      }
    },
    computed: {
      showTags () {
        return this.tagsList.length > 0;
      }
    },
    watch: {
      $route (newValue, oldValue) {
        this.setTags(newValue);
      }
    },
    created () {
      this.setTags(this.$route);
      // 监听关闭当前页面的标签页
      bus.$on('close_current_tags', () => {
        for (let i = 0, len = this.tagsList.length; i < len; i++) {
          const item = this.tagsList[i];
          if (item.path === this.$route.fullPath) {
            if (i < len - 1) {
              this.$router.push(this.tagsList[i + 1].path);
            } else if (i > 0) {
              this.$router.push(this.tagsList[i - 1].path);
            } else {
              this.$router.push('/');
            }
            this.tagsList.splice(i, 1);
          }
        }
      });
    }
  };
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped lang="scss">
  h1, h2 {
    font-weight: normal;
  }

  ul {
    list-style-type: none;
    padding: 0;
  }

  li {
    display: inline-block;
    margin: 0 10px;
  }

  .tags-warp {
    position: relative;
    height: 40px;
    overflow: hidden;
    background: $bg;

    .tab-prev {
      display: block;
      position: absolute;
      color: $light;
      line-height: 40px;
      background-color: $stable;
      z-index: 999;
      cursor: pointer;

      left: 0;
      padding-right: 8px;
    }

    .tab-next {
      display: block;
      position: absolute;
      color: $light;
      line-height: 40px;
      background-color: $stable;
      z-index: 999;
      cursor: pointer;

      right: 0;
      padding-left: 8px;
    }

    .tag-scroll {
      height: 40px;
      //margin-right: 14px;
      /*overflow: hidden;*/
      border-bottom: 1px solid $positive-fa;
    }

    & ul {
      box-sizing: border-box;
      height: 100%;
      margin: 0;
      //padding: 0 20px;
      white-space: nowrap;
      transition: transform .3s;
      text-align: left;
      //float: left;

      .tags-li {
        padding: 0 20px;
        height: 40px;
        line-height: 40px;
        border-radius: 3px;
        font-size: 12px;
        overflow: hidden;
        cursor: pointer;
        vertical-align: middle;
        color: #fff;
        margin: 0;

        .close-current-tag {
          border-radius: 50%;
          width: 15px;
          height: 15px;
        }

        &:hover {
          color: $positive-fa;
        }
        &.active {
          color: $positive-fa;
          background-color: $bg;
          border: 1px solid $positive-fa;
          border-bottom-color: transparent;
          border-radius: 8px 8px 0 0;

          .tags-li-title {
            color: $positive-fa;
          }
        }
      }

      .tags-li-title {
        float: left;
        max-width: 80px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        margin-right: 5px;
        color: #fff;
        text-decoration: none;

        &:hover {
          color: $positive-fa;
        }
      }

      .tags-close-box {
        position: absolute;
        right: 0;
        top: 0;
        box-sizing: border-box;
        padding-top: 1px;
        text-align: center;
        width: 110px;
        height: 30px;
        background: #fff;
        box-shadow: -3px 0 15px 3px rgba(0, 0, 0, .1);
        z-index: 10;
      }
    }

  }

  .three-btn {
    position: absolute;
    right: 0px;
    top: 0px;
    width: 145px;
    height: 100%;
    background-color: $bg;
    float: right;
    overflow: hidden;
    margin: 0 auto;
    text-align: center;

    .three_entrance {
      padding: 9px 30px;

      a {
        color: $light;
      }
    }
  }

  a {
    text-decoration: none;
  }
</style>
