<script setup lang="ts">
import { computed, reactive } from 'vue';
import { $t } from '@/locales';
import { useAuthStore } from '@/store/modules/auth';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { useRouterPush } from '@/hooks/common/router';

defineOptions({
  name: 'PwdLogin'
});

const authStore = useAuthStore();
const { toggleLoginModule } = useRouterPush();
const { formRef, validate } = useNaiveForm();

interface FormModel {
  userName: string;
  password: string;
}

// 登录表单不预填任何账号密码
const model: FormModel = reactive({
  userName: '',
  password: ''
});

const rules = computed<Record<keyof FormModel, App.Global.FormRule[]>>(() => {
  // inside computed to make locale reactive
  const { formRules } = useFormRules();

  return {
    userName: formRules.userName,
    password: formRules.pwd
  };
});

async function handleSubmit() {
  await validate();
  await authStore.login(model.userName, model.password);
}

// 静态可扫描二维码，随 public 发布；BASE_URL 为 './' 时相对文档路径解析
const qrSrc = `${import.meta.env.BASE_URL}login-qrcode.svg`;
</script>

<template>
  <NForm ref="formRef" :model="model" :rules="rules" size="large" :show-label="false" @keyup.enter="handleSubmit">
    <NFormItem path="userName">
      <NInput v-model:value="model.userName" :placeholder="$t('page.login.common.userNamePlaceholder')" />
    </NFormItem>
    <NFormItem path="password">
      <NInput
        v-model:value="model.password"
        type="password"
        show-password-on="click"
        :placeholder="$t('page.login.common.passwordPlaceholder')"
      />
    </NFormItem>
    <NSpace vertical :size="24">
      <div class="flex-y-center justify-between">
        <NCheckbox>{{ $t('page.login.pwdLogin.rememberMe') }}</NCheckbox>
        <NButton quaternary @click="toggleLoginModule('reset-pwd')">
          {{ $t('page.login.pwdLogin.forgetPassword') }}
        </NButton>
      </div>
      <NButton type="primary" size="large" round block :loading="authStore.loginLoading" @click="handleSubmit">
        {{ $t('common.confirm') }}
      </NButton>

      <!-- 扫码验证：移动端扫码核验入口，二维码为真实可扫描的静态 SVG -->
      <div class="qr-verify">
        <div class="qr-verify-divider"><span>扫码验证</span></div>
        <div class="qr-verify-body">
          <div class="qr-verify-frame">
            <img :src="qrSrc" alt="扫码验证二维码" class="qr-verify-img" />
          </div>
          <div class="qr-verify-info">
            <div class="qr-verify-title">移动端安全核验</div>
            <div class="qr-verify-desc">请使用移动端扫描二维码，完成身份核验后进入系统</div>
            <div class="qr-verify-status"><span class="qr-verify-dot" />等待扫码</div>
          </div>
        </div>
      </div>
    </NSpace>
  </NForm>
</template>

<style scoped>
.qr-verify-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--n-text-color-3, rgba(255, 255, 255, 0.55));
}
.qr-verify-divider::before,
.qr-verify-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--n-border-color, rgba(255, 255, 255, 0.15));
}
.qr-verify-body {
  display: flex;
  align-items: center;
  gap: 16px;
}
.qr-verify-frame {
  flex: none;
  width: 112px;
  height: 112px;
  padding: 8px;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(59, 157, 255, 0.35), 0 6px 18px rgba(0, 0, 0, 0.25);
}
.qr-verify-img {
  display: block;
  width: 100%;
  height: 100%;
}
.qr-verify-info {
  min-width: 0;
}
.qr-verify-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--n-text-color, rgba(255, 255, 255, 0.9));
}
.qr-verify-desc {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--n-text-color-3, rgba(255, 255, 255, 0.55));
}
.qr-verify-status {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--n-primary-color, #3b9dff);
}
.qr-verify-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--n-primary-color, #3b9dff);
  box-shadow: 0 0 6px var(--n-primary-color, #3b9dff);
}
</style>
