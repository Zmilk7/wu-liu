<template>
  <div class="login-container">
    <div class="login-box">
      <h2 class="login-title">登录</h2>
      
      <el-form 
        ref="ruleFormRef" 
        :model="ruleForm" 
        :rules="rules"
        class="login-form"
        @submit.prevent="submitForm(ruleFormRef)"
        @keyup.enter="submitForm(ruleFormRef)"
      >
        <el-form-item prop="name">
          <el-input 
            v-model="ruleForm.name" 
            placeholder="用户名" 
            :prefix-icon="User"
            class="minimal-input"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input 
            v-model="ruleForm.password" 
            placeholder="密码" 
            type="password" 
            show-password 
            :prefix-icon="Lock"
            class="minimal-input"
          />
        </el-form-item>

        <div class="form-options">
          <el-checkbox v-model="ruleForm.remember" label="记住密码" size="large" />
          <el-link :underline="false" class="forgot-link">忘记密码?</el-link>
        </div>

        <el-form-item>
          <el-button type="primary" class="submit-btn" :loading="loading" @click="submitForm(ruleFormRef)">
            登 录
          </el-button>
        </el-form-item>

        <div class="form-footer">
          <span>没有账号?</span>
          <el-link type="primary" :underline="false" style="margin-left: 5px;">立即注册</el-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import { login } from '../api/manager'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useRouter } from 'vue-router'
import { useCookies } from '@vueuse/integrations/useCookies'

interface RuleForm {
  name: string
  password: string
  remember: boolean
}

const router = useRouter()
const loading = ref(false) // 绑定到了按钮上
const ruleFormRef = ref<FormInstance>()
const cookies = useCookies(['locale', 'admin-token']);

const ruleForm = reactive<RuleForm>({
  name: localStorage.getItem('rememberedName') || '',
  password: localStorage.getItem('rememberedPassword') || '',
  remember: !!localStorage.getItem('rememberedName')
})

const rules = reactive<FormRules<RuleForm>>({
  name: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
  ],
})

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    loading.value = true; // 开启加载状态
    const { data } = await login(ruleForm.name, ruleForm.password);

    if (data.code === 0) {
      cookies.set('admin-token', data.data, {
        path: '/',
        secure: false,
      });
      ElMessage.success('登录成功');
      router.push('/main/customer');
    } else {
      ElMessage.error(data.msg || '登录失败，请检查凭证');
    }
  } catch (error) {
    ElMessage.error('请求失败，请重试');
    console.error('登录异常:', error);
  } finally {
    loading.value = false; // 关闭加载状态
  }
};

watch(() => ruleForm.remember, (val) => {
  if (val) {
    localStorage.setItem('rememberedName', ruleForm.name)
    localStorage.setItem('rememberedPassword', ruleForm.password)
  } else {
    localStorage.removeItem('rememberedName')
    localStorage.removeItem('rememberedPassword')
  }
})
</script>

<style scoped>
/* 全局重置与字体 */
* {
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

/* 容器：纯净的背景 */
.login-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  /* 极简风格通常使用纯白或极淡的灰 */
  background-color: #f5f7fa; 
}

/* 登录卡片：极简核心 */
.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background-color: #ffffff;
  border-radius: 12px;
  /* 非常淡雅的阴影，营造悬浮感但不厚重 */
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
}

/* 标题 */
.login-title {
  margin-bottom: 30px;
  text-align: center;
  font-weight: 500;
  font-size: 24px;
  color: #333;
  letter-spacing: 1px;
}

/* 表单样式调整 */
.login-form .el-form-item {
  margin-bottom: 24px;
}

/* 输入框微调：更现代的高度 */
:deep(.el-input__wrapper) {
  padding: 8px 15px;
  box-shadow: 0 0 0 1px #dcdfe6 inset; /* 默认边框 */
  background-color: #fff;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #333 inset !important; /* 聚焦时变黑，极简风 */
}

/* 辅助选项行：记住密码与忘记密码 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 14px;
}

.forgot-link {
  font-size: 13px;
  color: #666;
}

.forgot-link:hover {
  color: #333;
}

/* 按钮：全宽、黑色或深灰，极简有力 */
.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  letter-spacing: 2px;
  border-radius: 6px;
  background-color: #2c3e50; /* 深色背景 */
  border: none;
  font-weight: 400;
}

.submit-btn:hover {
  background-color: #1a252f;
}

.submit-btn:active {
  background-color: #000;
}

/* 底部区域 */
.form-footer {
  text-align: center;
  margin-top: 10px;
  font-size: 14px;
  color: #909399;
}
</style>