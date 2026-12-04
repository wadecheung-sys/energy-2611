<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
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
  captcha: string;
}

// 登录表单不预填任何账号密码与验证码
const model: FormModel = reactive({
  userName: '',
  password: '',
  captcha: ''
});

// 四位随机验证码：去掉 0/O/1/I 等易混淆字符，点击可刷新
const CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const captchaCode = ref('');

function refreshCaptcha() {
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
  }
  captchaCode.value = code;
  model.captcha = '';
}

refreshCaptcha();

const rules = computed<Record<keyof FormModel, App.Global.FormRule[]>>(() => {
  // inside computed to make locale reactive
  const { formRules } = useFormRules();

  return {
    userName: formRules.userName,
    password: formRules.pwd,
    captcha: [
      { required: true, message: '请输入验证码', trigger: ['input', 'blur'] },
      {
        validator: (_rule: unknown, value: string) => {
          if (String(value || '').trim().toUpperCase() === captchaCode.value) return true;
          return new Error('验证码不正确');
        },
        trigger: ['input', 'blur']
      }
    ]
  };
});

async function handleSubmit() {
  await validate();
  await authStore.login(model.userName, model.password);
}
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
    <NFormItem path="captcha">
      <div class="captcha-row">
        <NInput v-model:value="model.captcha" placeholder="请输入验证码" maxlength="4" />
        <button
          type="button"
          class="captcha-code"
          :data-captcha-code="captchaCode"
          title="点击刷新验证码"
          @click="refreshCaptcha"
        >
          {{ captchaCode }}
        </button>
      </div>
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
    </NSpace>
  </NForm>
</template>

<style scoped>
.captcha-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.captcha-row > :first-child {
  flex: 1;
  min-width: 0;
}
.captcha-code {
  flex: none;
  width: 112px;
  height: 40px;
  border: 1px solid var(--n-primary-color, #3b9dff);
  border-radius: 6px;
  background: var(--n-card-color, rgba(59, 157, 255, 0.12));
  color: var(--n-primary-color, #3b9dff);
  font-family: var(--font-mono, monospace);
  font-size: 20px;
  font-weight: 500;
  letter-spacing: 6px;
  text-align: center;
  cursor: pointer;
  user-select: none;
}
.captcha-code:hover {
  background: rgba(59, 157, 255, 0.22);
}
</style>
