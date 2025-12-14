<template>
    <div class="login">
        <el-row justify="center">
            <el-col :span="6">
                <el-form label-width="auto" style="max-width: 600px"
                 ref="ruleFormRef" :model="ruleForm" :rules="rules"
                   @submit.prevent="submitForm(ruleFormRef)"
                   @keyup.enter="submitForm(ruleFormRef)">
                    <el-form-item prop="name">
                    <el-input v-model="ruleForm.name" placeholder="请输入用户名" style="margin-top: 60px;" :suffix-icon="User"/>
                    </el-form-item>
                    <el-form-item prop="password">
                    <el-input v-model="ruleForm.password" placeholder="请输入密码" type="password" show-password :suffix-icon="Lock"/>
                    </el-form-item>
                    <el-form-item id="check">
                        <el-checkbox value="remember" name="remember">
                            记住密码
                        </el-checkbox>
                         <el-link href="#" target="_blank" underline="never">忘记密码</el-link>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="submitForm(ruleFormRef)">
                            登录
                        </el-button>
                    </el-form-item>
                    <el-form-item label="没有账号?" id="reg">
                         <el-link href="#" target="_blank" underline="never">注册</el-link>
                    </el-form-item>
                </el-form>
            </el-col>
        </el-row>
    </div>
</template>

<script lang="ts" setup>
import { reactive, ref,watch } from 'vue'
import { User, Lock } from '@element-plus/icons-vue'
import {login} from '../api/manager'
import { ElMessage } from 'element-plus'
import { debounce } from 'lodash-es'
import type { FormInstance, FormRules } from 'element-plus'
import { useRouter } from 'vue-router'
import { useCookies } from '@vueuse/integrations/useCookies'


interface RuleForm {
    name: string
    password: string
    remember: boolean
}

const router = useRouter()
const loading = ref(false)
const ruleFormRef = ref<FormInstance>()
const cookies = useCookies(['locale', 'admin-token']); 

const ruleForm = reactive<RuleForm>({
  name: localStorage.getItem('rememberedName') || '',
  password: localStorage.getItem('rememberedPassword') || '',
  remember: !!localStorage.getItem('rememberedName')
})

const rules = reactive<FormRules<RuleForm>>({
  name: [
    { required: true, message: '用户名不能为空', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '密码不能为空', trigger: 'blur' },
  ],
})

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    // 验证表单
    await formEl.validate();
    // 发送登录请求
    const { data } = await login(ruleForm.name, ruleForm.password);
    
    if (data.code === 0) {
      cookies.set('admin-token', data.data, { // 存入Cookie
        path: '/', // 所有路径都能访问该Cookie（列表请求也能读到）
        secure: false, // 开发环境HTTP设为false（HTTPS设为true）
      });
      ElMessage.success('登录成功');
      router.push('/main/customer');
    } else {
      ElMessage.error(data.msg || '登录失败，请检查凭证');
    }
  } catch (error) {
    ElMessage.error('请求失败，请重试');
    console.error('登录异常:', error);
  }
};

// 记住密码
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
*{
    padding: 0;
    margin: 0;
    font-size: 0;
    font-size: 15px;
    font-family: Arial;
    box-sizing: border-box;
}

.login{
  height: 100vh;
  width: 100vw;
  background-image: linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%);
}

.el-row{
    height: 100vh;
    align-items: center;
}

.el-col{
    width:500px;
    height:430px;
    align-items: center;
    border:1px solid;
    border-radius:15px;
    box-shadow: -6px -1px 5px 3px rgb(115, 118, 122, 0.5);
    background-color:rgba(136, 171, 202, 0.1);
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(10px);    
}

.el-form {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.el-form-item {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;
    width: 300px;
}

.el-input,.el-button{
    width:100%;
    height:50px;
    border-radius:8px;
    background-color: yellow;
}

.el-input:focus{
    outline: none;
    box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
    border: 1px solid white;
}

.el-button{
    background-color:#8c82cf;
    border-radius:15px;
    border: 0;
}

.el-button:hover{
  background-color:#958ada;
}
.el-button:active{
  background-color:#6d63ad;
}
.el-link:hover{
  color: #958ada;
}
#check {
  position: relative;
}

#check .el-link {
  position: absolute;
  right: 0;
}

#reg {
  position: relative;
  left: 21%;
}
</style>

