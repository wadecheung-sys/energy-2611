<template>
  <div class="tags-warp">
    <div class="tag-scroll">
      <ul class="tag-list" v-if="tagsList.length>0">
        <li class="tags-li" v-for="(item,index) in tagsList" :class="{'active': isActive(item.path)}" :key="index">
          <router-link :to="item.path" class="tags-li-title">
            {{item.meta && item.meta.title ? item.meta.title : item.name}}
          </router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
  import bus from '../components/bus';
  import { getSession } from '@/utils/tools';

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
      // 读取当前模块的子页面列表；未进入过模块（如直接访问页面地址）或缓存损坏时返回空数组
      readChildren () {
        try {
          const r = JSON.parse(getSession('curModelChildren'));
          return Array.isArray(r) ? r : [];
        } catch (e) {
          return [];
        }
      },
      // 设置标签
      setTags (route) {

        this.tagsList = route;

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
        this.setTags(this.readChildren());
      }
    },
    created () {
      this.setTags(this.readChildren());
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
    overflow: hidden;

    .tab-prev {
      display: block;
      position: absolute;
      color: $light;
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
      //margin-right: 14px;
      /*overflow: hidden;*/
    }

    & ul {
      box-sizing: border-box;
      height: 50px;
      line-height: 50px;
      margin: 0;
      white-space: nowrap;
      transition: transform .3s;
      text-align: left;

      .tags-li {
        padding: 0 20px;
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
          color: $positive;
        }
        &.active {
          background-color: $positive;
          border-bottom-color: transparent;
          border-radius: 18px;
          height: 30px;
          line-height: 30px;

          .tags-li-title {
            color: $light;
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
