<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { PAGE_CONTENT } from '@/data/page-content';
import { LEDGER_PAGES } from '@/data/ledger-pages';
import { isMonitorPage } from '@/data/monitor-pages';
import AssessmentPage from './components/AssessmentPage.vue';
import BusinessPage from './components/BusinessPage.vue';
import CoefficientPage from './components/CoefficientPage.vue';
import CollectionLegacyPage from './components/CollectionLegacyPage.vue';
import EnergyControlPage from './components/EnergyControlPage.vue';
import EnergyFlowPage from './components/EnergyFlowPage.vue';
import LegacyPage from './components/LegacyPage.vue';
import LedgerPage from './components/LedgerPage.vue';
import MonitorPage from './components/MonitorPage.vue';
import OperationLogPage from './components/OperationLogPage.vue';
import OrgStructurePage from './components/OrgStructurePage.vue';
import ReportTemplatePage from './components/ReportTemplatePage.vue';
import SavingEffectPage from './components/SavingEffectPage.vue';
import SavingPotentialPage from './components/SavingPotentialPage.vue';
import UnitReportPage from './components/UnitReportPage.vue';
import UserManagePage from './components/UserManagePage.vue';
import './components/system-pages.css';

defineOptions({ name: 'PlaceholderView' });

const route = useRoute();

const meta = computed(() => (route.meta || {}) as Record<string, any>);
const moduleTitle = computed(() => meta.value.moduleTitle || '业务模块');
const pageTitle = computed(() => meta.value.title || '页面');
const desc = computed(() => meta.value.desc || '');
const pageKey = computed(() => String(meta.value.pageKey || route.name || ''));
const hasContent = computed(() => Boolean(PAGE_CONTENT[pageKey.value]));

/** 数据台账 6 个二级数据域：共用逐日录入 + 常驻统计栏版式 */
const isLedgerPage = computed(() => Boolean(LEDGER_PAGES[pageKey.value]));

/** 数据监测 / 水电油气能源采集：设备表计读数，页内按介质 Tab 切换 */
const isMonitor = computed(() => isMonitorPage(pageKey.value));

/** 能耗报表·常规报表：按原版「单位报表」还原，5 介质 Tab + 分摊/日月年/表底数据 + 分类能耗树 + 逐日大表 */
const isReportTemplate = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'report-template');

/** 能耗报表·常规报表（旧版）：左侧单位区域组织架构可展开 */
const isUnitReport = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'unit-report');

/** 能耗监测·报警管理：直接呈现原版「系统管理·报警管理」页 */
const isAlarmManage = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'alarm-manage');

/** 能耗监测·能耗数据：集团-分公司-单位-班组四级组织能流图，红色路径表示超标 */
const isEnergyFlow = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-flow');

/** 能耗监测·能效考核：四级组织能耗目标完成值与超标统计 */
const isAssessment = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'assessment');

/** 节能分析·节能潜力诊断：量化可节约量、优先级排序与整改建议 */
const isSavingPotential = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'saving-potential');

/** 节能分析·节能成效评估：目标达成、措施台账与周期评估结论 */
const isSavingEffect = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'saving-effect');

/** 系统管理·组织架构：集团 / 分公司 / 单位 / 班组（A/B/C/D 四班倒）四级组织树 */
const isOrgStructure = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'org-structure');

/** 系统管理·用户管理：账号、角色与四级组织数据权限 */
const isUserManage = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'user-manage');

/** 系统管理·折算系数：电/水/油/气等能源品种折 tce 系数 */
const isCoefficient = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'coefficient');

/** 系统管理·操作日志：全模块操作留痕 */
const isOperationLog = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'operation-log');

/** 能耗分析·能源占比：水/电/油/气四类分析合并到同一页，页内按介质 Tab 切换 */
const isEnergyProportion = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-proportion');

/** 能耗分析·综合能耗分析：用电情况总体分析同比柱状图 + 装卸设备用电情况节超量分析表 */
const isEnergyControl = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-control');
</script>

<template>
  <EnergyControlPage
    v-if="isEnergyControl"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <MonitorPage
    v-else-if="isMonitor"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <LedgerPage
    v-else-if="isLedgerPage"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <ReportTemplatePage
    v-else-if="isReportTemplate"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <UnitReportPage
    v-else-if="isUnitReport"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <EnergyFlowPage
    v-else-if="isEnergyFlow"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <AssessmentPage
    v-else-if="isAssessment"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <SavingPotentialPage
    v-else-if="isSavingPotential"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <SavingEffectPage
    v-else-if="isSavingEffect"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <OrgStructurePage
    v-else-if="isOrgStructure"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <UserManagePage
    v-else-if="isUserManage"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <CoefficientPage
    v-else-if="isCoefficient"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <OperationLogPage
    v-else-if="isOperationLog"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <LegacyPage
    v-else-if="isAlarmManage"
    :page-key="pageKey"
    :title="pageTitle"
    :desc="desc"
    :module-title="moduleTitle"
  />
  <CollectionLegacyPage
    v-else-if="isEnergyProportion"
    standalone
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
  </div>
</template>
