<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { PAGE_CONTENT } from '@/data/page-content';
import BusinessPage from './components/BusinessPage.vue';
import CollectionLegacyPage from './components/CollectionLegacyPage.vue';

defineOptions({ name: 'PlaceholderView' });

const route = useRoute();

const meta = computed(() => (route.meta || {}) as Record<string, any>);
const moduleTitle = computed(() => meta.value.moduleTitle || '业务模块');
const pageTitle = computed(() => meta.value.title || '页面');
const desc = computed(() => meta.value.desc || '');
const index = computed<string[]>(() => meta.value.index || []);
const pageKey = computed(() => String(meta.value.pageKey || route.name || ''));
const hasContent = computed(() => Boolean(PAGE_CONTENT[pageKey.value]));
const isLegacyCollection = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'legacy-collection');
</script>

<template>
  <CollectionLegacyPage
    v-if="isLegacyCollection"
    :page-key="pageKey"
    :title="pageTitle"
    :desc="desc"
    :module-title="moduleTitle"
  />
  <BusinessPage
    v-else-if="hasContent"
    :page-key="pageKey"
    :title="pageTitle"
    :desc="desc"
    :module-title="moduleTitle"
  />
  <div v-else class="flex flex-col gap-16px">
    <NCard :bordered="false" class="card-wrapper">
      <div class="flex-y-center gap-12px">
        <span class="text-14px opacity-70">{{ moduleTitle }}</span>
        <span class="opacity-40">/</span>
        <span class="text-20px text-primary font-600">{{ pageTitle }}</span>
      </div>
      <div class="mt-16px h-1px w-full bg-[var(--soy-border-color,#3a4a63)] opacity-40"></div>
      <p class="mt-16px text-14px leading-24px opacity-80">{{ desc }}</p>
    </NCard>

    <NCard v-if="index.length" :bordered="false" class="card-wrapper" title="后续还原索引">
      <div class="flex flex-wrap gap-10px">
        <NTag v-for="(item, i) in index" :key="i" :bordered="false" type="info" size="small">
          {{ item }}
        </NTag>
      </div>
      <p class="mt-14px text-13px leading-22px opacity-60">
        以上条目来自 v4 已实现页面清单，文档未单列，暂挂「其他」导航作为索引；决定还原时据此推进。
      </p>
    </NCard>

    <NCard :bordered="false" class="card-wrapper">
      <div class="flex-y-center gap-10px text-13px opacity-60">
        <span class="inline-block size-8px rounded-full bg-primary"></span>
        <span>当前阶段仅还原导航结构，页面内容后续构建。</span>
      </div>
    </NCard>
  </div>
</template>

<style scoped></style>
