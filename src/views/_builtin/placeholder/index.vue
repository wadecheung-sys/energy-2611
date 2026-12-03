<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { PAGE_CONTENT } from '@/data/page-content';
import { LEGACY_PAGES, MODULE_LEGACY_MAP } from '@/data/legacy-pages';
import BusinessPage from './components/BusinessPage.vue';
import CollectionLegacyPage from './components/CollectionLegacyPage.vue';
import LegacyPage from './components/LegacyPage.vue';

defineOptions({ name: 'PlaceholderView' });

const route = useRoute();
const router = useRouter();

const meta = computed(() => (route.meta || {}) as Record<string, any>);
const moduleTitle = computed(() => meta.value.moduleTitle || '业务模块');
const pageTitle = computed(() => meta.value.title || '页面');
const desc = computed(() => meta.value.desc || '');
const index = computed<string[]>(() => meta.value.index || []);
const pageKey = computed(() => String(meta.value.pageKey || route.name || ''));
const hasContent = computed(() => Boolean(PAGE_CONTENT[pageKey.value]));

/** 能源采集 4 介质：上一轮已按原系统「用电分析」页 1:1 还原 */
const isLegacyCollection = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'legacy-collection');

/** 「其他」一级导航下的真实子路由：按截图标记文档 + 原始路由还原原版版式 */
const isLegacyPage = computed(() => Boolean(LEGACY_PAGES[pageKey.value]));

/** 需求模块页面 ↔ 截图原版页面（名称可不一致），提供直达入口 */
const linkedLegacyKey = computed(() => MODULE_LEGACY_MAP[pageKey.value] || '');
const linkedLegacy = computed(() => (linkedLegacyKey.value ? LEGACY_PAGES[linkedLegacyKey.value] : undefined));

function openLegacy() {
  if (linkedLegacyKey.value) router.push({ name: linkedLegacyKey.value }).catch(() => {});
}
</script>

<template>
  <CollectionLegacyPage
    v-if="isLegacyCollection"
    :page-key="pageKey"
    :title="pageTitle"
    :desc="desc"
    :module-title="moduleTitle"
  />
  <LegacyPage
    v-else-if="isLegacyPage"
    :page-key="pageKey"
    :title="pageTitle"
    :desc="desc"
    :module-title="moduleTitle"
  />
  <div v-else-if="hasContent" class="flex flex-col gap-16px">
    <BusinessPage
      :page-key="pageKey"
      :title="pageTitle"
      :desc="desc"
      :module-title="moduleTitle"
    />
    <NCard v-if="linkedLegacy" :bordered="false" class="card-wrapper lp-linked">
      <div class="lp-linked-inner">
        <div class="lp-linked-text">
          <div class="lp-linked-title">原系统版式还原页</div>
          <div class="lp-linked-desc">
            {{ linkedLegacy.group }} / {{ linkedLegacy.title }} · 原始路由 {{ linkedLegacy.legacyRoute }} · 截图 {{ linkedLegacy.screenshot }}
          </div>
        </div>
        <button type="button" class="lp-linked-btn" @click="openLegacy">打开还原页</button>
      </div>
    </NCard>
  </div>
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

<style scoped>
.lp-linked-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.lp-linked-title {
  font-size: 14px;
  font-weight: 600;
}
.lp-linked-desc {
  margin-top: 6px;
  font-size: 12px;
  line-height: 20px;
  opacity: 0.72;
}
.lp-linked-btn {
  padding: 7px 18px;
  border: 0;
  border-radius: 4px;
  background: #2f6bff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.lp-linked-btn:hover { background: #3b9dff; }
</style>
