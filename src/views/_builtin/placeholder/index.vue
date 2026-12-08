<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { PAGE_CONTENT } from '@/data/page-content';
import { LEDGER_PAGES } from '@/data/ledger-pages';
import { isMonitorCardPage } from '@/data/monitor-card';
import AlarmConfigPage from './components/AlarmConfigPage.vue';
import AssessmentPage from './components/AssessmentPage.vue';
import BusinessPage from './components/BusinessPage.vue';
import CarbonFactorPage from './components/CarbonFactorPage.vue';
import CoefficientPage from './components/CoefficientPage.vue';
import CollectionLegacyPage from './components/CollectionLegacyPage.vue';
import DimensionReportPage from './components/DimensionReportPage.vue';
import EnergyAlarmPage from './components/EnergyAlarmPage.vue';
import EnergyControlPage from './components/EnergyControlPage.vue';
import EnergyFlowPage from './components/EnergyFlowPage.vue';
import FlowAnalysisPage from './components/FlowAnalysisPage.vue';
import LedgerPage from './components/LedgerPage.vue';
import LineLossPage from './components/LineLossPage.vue';
import MeterCardPage from './components/MeterCardPage.vue';
import OperationLogPage from './components/OperationLogPage.vue';
import OrgStructurePage from './components/OrgStructurePage.vue';
import ReportTemplatePage from './components/ReportTemplatePage.vue';
import SavingEffectPage from './components/SavingEffectPage.vue';
import SavingPotentialPage from './components/SavingPotentialPage.vue';
import ShiftSchedulePage from './components/ShiftSchedulePage.vue';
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

/** 数据监测：水 / 电 / 油 / 气 4 个二级页，卡片式表计监测 */
const isMonitor = computed(() => isMonitorCardPage(pageKey.value));

/** 能耗报表·常规报表：按原版「单位报表」还原，5 介质 Tab + 分摊/日月年/表底数据 + 分类能耗树 + 逐日大表 */
const isReportTemplate = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'report-template');

/** 能耗报表·常规报表（旧版）：左侧单位区域组织架构可展开 */
const isUnitReport = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'unit-report');

/** 能耗监测·能耗报警：报警值 / 阈值 / 报警类型（能源单耗、能耗总耗）与处理状态 */
const isEnergyAlarm = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-alarm');

/** 系统管理·考核配置：配置能源单耗 / 能耗总耗报警阈值 */
const isAlarmConfig = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'alarm-config');

/** 双碳管理·碳排放因子管理：国标 + 交通运输部港口行业碳因子库，用量 × 因子 = 碳排放 */
const isCarbonFactor = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'carbon-factor');

/** 能耗监测·能耗数据：集团-分公司-单位-班组四级组织能流图，红色路径表示超标 */
const isEnergyFlow = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-flow');

/** 能耗监测·能效考核：四级组织能耗目标完成值与超标统计 */
const isAssessment = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'assessment');

/** 节能分析·节能潜力诊断：量化可节约量、优先级排序与整改建议 */
const isSavingPotential = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'saving-potential');

/** 节能分析·节能成效评估：目标达成、措施台账与周期评估结论 */
const isSavingEffect = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'saving-effect');

/** 系统管理·组织架构：维护集团 / 分公司 / 单位 / 班组四级组织树 */
const isOrgStructure = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'org-structure');

/** 系统管理·用户管理：账号、角色、所属组织、状态与重置密码 */
const isUserManage = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'user-manage');

/** 系统管理·折算系数：统一以电能 kWh 为基准，X 能源用量 → Y 电量 */
const isCoefficient = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'coefficient');

/** 系统管理·操作日志：全模块操作留痕查询与详情 */
const isOperationLog = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'operation-log');

/** 系统管理·班组排班：四班两倒、四天一循环的排班管理与展示 */
const isShiftSchedule = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'shift-schedule');

/** 能耗分析·能源占比：水/电/油/气四类分析合并到同一页，页内按介质 Tab 切换 */
const isEnergyProportion = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-proportion');

/** 能耗分析·综合能耗分析：用电情况总体分析同比柱状图 + 装卸设备用电情况节超量分析表 */
const isEnergyControl = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'energy-control');

/** 能耗分析·能流分析：四级组织桑基图 + 能耗报警分支 + 悬停单耗指标 */
const isFlowAnalysis = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'flow-analysis');

/** 能耗报表·公司报表：组织架构维度（集团/分公司/单位/班组，末级班组） */
const isCompanyReport = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'company-report');

/** 能耗报表·重点能耗设备报表：设备维度（大类/类型/单台设备，末级设备） */
const isDeviceReport = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'device-report');

/** 能耗报表·线损率报表：进线 − 出线的逐级流转无效损耗与线损率 */
const isLineLoss = computed(() => PAGE_CONTENT[pageKey.value]?.component === 'line-loss');
</script>

<template>
  <FlowAnalysisPage
    v-if="isFlowAnalysis"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <EnergyControlPage
    v-else-if="isEnergyControl"
    :page-key="pageKey"
    :title="pageTitle"
  />
  <MeterCardPage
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
  <DimensionReportPage
    v-else-if="isCompanyReport"
    variant="company"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <DimensionReportPage
    v-else-if="isDeviceReport"
    variant="device"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <LineLossPage
    v-else-if="isLineLoss"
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
  <ShiftSchedulePage
    v-else-if="isShiftSchedule"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <EnergyAlarmPage
    v-else-if="isEnergyAlarm"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <AlarmConfigPage
    v-else-if="isAlarmConfig"
    :page-key="pageKey"
    :title="pageTitle"
    :module-title="moduleTitle"
  />
  <CarbonFactorPage
    v-else-if="isCarbonFactor"
    :page-key="pageKey"
    :title="pageTitle"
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
  <BusinessPage v-else-if="hasContent" :page-key="pageKey" :title="pageTitle" />
</template>
