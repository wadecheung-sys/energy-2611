<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '@/store/modules/app';
import { NAV_MODULES } from '@/router/nav.config';

const appStore = useAppStore();

const gap = computed(() => (appStore.isMobile ? 0 : 16));

const moduleCount = NAV_MODULES.length;
const pageCount = NAV_MODULES.reduce((sum, mod) => sum + mod.children.length, 0);
</script>

<template>
  <NSpace vertical :size="16">
    <NCard :bordered="false" class="card-wrapper">
      <div class="flex flex-col gap-8px">
        <h2 class="text-24px text-primary font-600">智慧能源综合管控平台</h2>
        <p class="text-14px opacity-70">唐山港能耗系统 · 导航结构确认版</p>
      </div>
    </NCard>

    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:12 m:8">
        <NCard :bordered="false" class="card-wrapper">
          <div class="flex-col-stretch gap-6px">
            <span class="text-13px opacity-60">一级导航模块</span>
            <span class="text-32px text-primary font-600">{{ moduleCount }}</span>
          </div>
        </NCard>
      </NGi>
      <NGi span="24 s:12 m:8">
        <NCard :bordered="false" class="card-wrapper">
          <div class="flex-col-stretch gap-6px">
            <span class="text-13px opacity-60">二级页面入口</span>
            <span class="text-32px text-primary font-600">{{ pageCount }}</span>
          </div>
        </NCard>
      </NGi>
      <NGi span="24 s:24 m:8">
        <NCard :bordered="false" class="card-wrapper">
          <div class="flex-col-stretch gap-6px">
            <span class="text-13px opacity-60">依据</span>
            <span class="text-15px">需求文档模块表 + v4 页面索引</span>
          </div>
        </NCard>
      </NGi>
    </NGrid>

    <NCard :bordered="false" class="card-wrapper" title="导航模块清单">
      <div class="flex flex-wrap gap-10px">
        <NTag v-for="mod in NAV_MODULES" :key="mod.key" :bordered="false" type="info" size="small">
          {{ mod.title }}（{{ mod.children.length }}）
        </NTag>
      </div>
      <p class="mt-14px text-13px leading-22px opacity-60">
        当前阶段仅还原导航结构，页面内容后续构建；文档之外的内容统一挂在「其他」模块作为还原索引。
      </p>
    </NCard>
  </NSpace>
</template>

<style scoped></style>
