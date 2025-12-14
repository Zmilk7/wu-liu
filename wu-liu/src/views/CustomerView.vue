<template>
    <div class="customer">
        <h1>顾客列表</h1>
        <!-- 新增按钮 -->
        <div class="list-menu">
            <el-button link plain @click="dialogVisible = true">新增</el-button>
            <el-button link plain @click="detailVisible = true">详情</el-button>
            <el-input 
                v-model="queryParams.customerName" 
                placeholder="请输入公司名称" 
                style="width: 150px;"
                @keyup.enter="getInfo()"
                :prefix-icon="Search" />
            <el-dialog
                v-model="dialogVisible"
                width="500"
                center
                title="新增客户"
            >
                <el-form label-width="auto" style="max-width: 600px"
                ref="ruleFormRef" :model="ruleForm" :rules="rules">
                        <el-form-item label="公司名称" prop="customerName">
                        <el-input v-model="ruleForm.customerName" placeholder="请输入公司名称" />
                        </el-form-item>
                        <el-form-item label="联系人" prop="contactPerson">
                        <el-input v-model="ruleForm.contactPerson" placeholder="请输入联系人名称" />
                        </el-form-item>
                        <el-form-item label="联系电话" prop="phone">
                        <el-input v-model="ruleForm.phone" placeholder="请输入联系电话" />
                        </el-form-item>
                        <el-form-item label="邮箱" prop="email">
                        <el-input v-model="ruleForm.email" placeholder="请输入邮箱" />
                        </el-form-item>
                        <el-form-item label="地址" prop="address">
                        <el-input v-model="ruleForm.address" placeholder="请输入地址" />
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" @click="submitForm(ruleFormRef)">新增</el-button>
                        </el-form-item>
                    </el-form>
                <template>
                </template>
            </el-dialog>
            <!--
            <el-dialog
                v-model="detailVisible"
                width="500"
                center
            >
                <h1>客户详情</h1>
                    <div class="customer-detail">
                        <el-descriptions :column="1" border>
                            <el-descriptions-item label="公司名称">{{ currentCustomer.customerName }}</el-descriptions-item>
                            <el-descriptions-item label="联系人">{{ currentCustomer.contactPerson }}</el-descriptions-item>
                            <el-descriptions-item label="联系电话">{{ currentCustomer.phone }}</el-descriptions-item>
                            <el-descriptions-item label="邮箱">{{ currentCustomer.email }}</el-descriptions-item>
                            <el-descriptions-item label="地址">{{ currentCustomer.address }}</el-descriptions-item>
                        </el-descriptions>
                        <div class="detail-actions">
                            <el-button type="primary" @click="handleEdit(currentCustomer)">编辑</el-button>
                    </div>
            </div>
                <template>
                </template>
            </el-dialog> -->
        </div>
        <!-- 客户列表 -->
        <div class="customer-list">
            <el-table :data="tableData" style="width: 100%">
                <el-table-column prop="customerName" label="公司名称" width="160" />
                <el-table-column prop="contactPerson" label="联系人" width="130" />
                <el-table-column prop="phone" label="联系电话" width="160" />
                <el-table-column prop="email" label="邮箱" width="160" />
                <el-table-column prop="address" label="地址" width="130" />
                <el-table-column fixed="right" label="操作" min-width="150">
                <template #default="scope">
                    <el-button link type="primary" @click="handleEdit(scope.row)">
                    编辑
                    </el-button>
                    <el-button link type="primary" @click="handleView(scope.row)">查看</el-button>
                    <el-button link type="primary" @click="open(scope.row)">删除</el-button>
                </template>
                </el-table-column>
            </el-table>
             <div class="demo-pagination-block">
                <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :size="size"
                layout="prev, pager, next, jumper"
                :total="total"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                />
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive,ref,watch } from 'vue';
import { getCustomers,delCustomer,customerDetail,addCustomer } from '../api/customer';
import type { Customer } from '../api/customer';
import type { ComponentSize,FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
const router = useRouter()

const dialogVisible = ref(false)
const detailVisible = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const queryParams = reactive({
    customerName: "", // 绑定搜索输入框
    pageNum: currentPage.value, // 关联当前页码
    pageSize: pageSize.value, // 关联每页条数 
});
const tableData = ref(
    [
        {
            id: 1,
            customerName: "customerName",
            contactPerson: "contactPerson",
            phone: "phone",
            email: "email",
            address: "address",
        },
    ] as Customer[]
)

const loading = ref(false); 
const size = ref<ComponentSize>('default');
const total = ref(100);

const buttons = [
  { type: '', text: '新增' },
]


const handleSizeChange = (val: number) => {
  queryParams.pageSize = val; // 更新每页条数
  queryParams.pageNum = 1; // 重置为第1页（避免最后一页数据不足）
  getInfo(); // 重新请求列表
};

const handleCurrentChange = (val: number) => {
  queryParams.pageNum = val; // 更新当前页码
  getInfo(); // 重新请求列表
};

// 编辑操作
const handleEdit = (row: Customer) => {
    console.log('编辑', row);
    // 这里可以跳转到编辑页面或打开编辑对话框
};


const open = (row: Customer) => {
  ElMessageBox.confirm(
    '确认删除此记录吗？',
    '删除确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => handleDelete(row.id))
    
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '删除取消',
      })
    })
}

// 封装删除方法
const delInfo = async (id: number | string): Promise<void> => {
    try {
        const response = await delCustomer(id);
        console.log('删除成功', response);
        ElMessage({
            type: 'success',
            message: '删除成功',
        });
    } catch (error) {
        console.error('删除失败', error);
        ElMessage({
            type: 'error',
            message: '删除失败，请重试',
        });
        throw error; 
    }
};

//删除的事件处理函数
const handleDelete = (row:any)=>{
    console.log(row.id)

}

// 封装一个方法，获取顾客列表的数据
const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getCustomers(
        queryParams.pageNum,
        queryParams.pageSize,
        queryParams.customerName
        ); 
    const { code, data, msg } = response.data;
    if (code === 0) { // 假设 code=0 表示成功
      tableData.value = data.records; // 列表数据在 data.records 中（参考接口文档）
      total.value = data.total; // 总条数在 data.total 中，用于分页组件
    } else {
      ElMessage({ type: "error", message: `获取列表失败：${msg}` });
      tableData.value = []; // 失败时清空列表
      total.value = 0;
    }}
//     catch (error) {
//     console.error("获取顾客数据失败:", error);
//     ElMessage({ type: "error", message: "数据加载失败，请重试" });
//     tableData.value = [];
//     total.value = 0;
//   } finally {
//     loading.value = false;
//   }
// }
    catch (error) {
    // 打印完整错误信息（关键！）
    console.error("获取顾客数据失败：", error); 
    // 如果是Axios错误，可进一步打印响应状态码、响应内容
    if (error instanceof Error) {
      console.error("错误详情：", error.message);
    }
    // Axios特有的错误信息（如响应状态码、请求地址）
    if ((error as any).response) {
      console.error("接口响应状态码：", (error as any).response.status);
      console.error("接口响应内容：", (error as any).response.data);
      console.error("请求的完整URL：", (error as any).config.url);
    }
    ElMessage({ type: "error", message: "数据加载失败，请重试" });
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

// 生命周期钩子onMounted()
onMounted(() => {
  // 初始化分页参数（与 currentPage/pageSize 同步）
  queryParams.pageNum = currentPage.value;
  queryParams.pageSize = pageSize.value;
  getInfo(); // 触发首次请求
});
// watch([currentPage, pageSize], getInfo);
watch(
  [() => queryParams.pageNum, () => queryParams.pageSize, () => queryParams.customerName],
  () => {
    getInfo(); // 参数变化时触发请求
  },
  { immediate: false } // 初始不触发（由 onMounted 触发）
);

// 新增按钮,弹出对话框
const form = reactive({
    name: '',
})

const onSubmit = () => {
    console.log('submit!')
}


// 新增表单规则校验
interface RuleForm {
    customerName: string,
    contactPerson: string,
    phone: string,
    email: string,
    address: string,
}

const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
    customerName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
})

const rules = reactive<FormRules<RuleForm>>({
    customerName: [
        { required: true, message: '公司名称不能为空', trigger: 'blur' },
    ],
    contactPerson: [
        { required: true, message: '联系人名称不能为空', trigger: 'blur' },
    ],
    phone: [
        { required: true, message: '联系电话不能为空', trigger: 'blur' },
    ],
    email: [
        { required: true, message: '邮箱不能为空', trigger: 'blur' },
    ],
    address: [
        { required: true, message: '地址不能为空', trigger: 'blur' },
    ],
})

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  try {
    // 验证表单
    await formEl.validate()
    // 提交表单
    const customerParams = {
      customerName: ruleForm.customerName,
      contactPerson: ruleForm.contactPerson,
      phone: ruleForm.phone,
      email: ruleForm.email,
      address: ruleForm.address,
      id: "" // 非必填字段，传空字符串
    };
    const { data } = await addCustomer(
      customerParams.customerName,
      customerParams.contactPerson,
      customerParams.phone,
      customerParams.email,
      customerParams.address
    );
    if (data.code === 0) {
      ElMessage.success('添加成功');
      router.push('/customer');
    } else {
      ElMessage.error(data.msg || '添加失败，请检查数据');
    }
  } catch (error) {
    // 区分「表单验证失败」和「接口请求失败」（优化用户提示）
    if (error instanceof Error && error.message.includes('Validation failed')) {
      ElMessage.error('表单验证失败，请检查必填项');
    } else {
      ElMessage.error('请求失败，请稍后重试');
    }
    console.error('添加异常:', error);
  }
};


// 当前查看的客户数据
const currentCustomer = ref<Customer>({
    id: '',
    customerName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: ''
});


// 查看操作 - 获取详情
const handleView = async (row: Customer) => {
    try {
        loading.value = true;
        const response = await customerDetail(row.id);
        currentCustomer.value = response.data;
        detailVisible.value = true;
    } catch (error) {
        console.error('获取客户详情失败:', error);
        ElMessage({
            type: 'error',
            message: '获取客户详情失败，请重试',
        });
    } finally {
        loading.value = false;
    }
};

</script>


<style scoped>
.customer {
    width: 80%;
}
.customer > h1{
    text-align: center;
    font-size: larger;
    margin: 10px;
}

.list-menu{
    text-align: center;
    margin: 20px;
}
.list-menu .el-input{
    margin-left: 15px;
}
.list-menu button{
    margin-right: 10px;
}
.customer-list{
    width: 80%;
    margin-left: 4%;
}

.demo-pagination-block{
    position: relative;
}

.el-form-item{
    padding-left: 20px;
}

.el-form-item .el-input{
    height: 40px;
    width: 300px;
} 

.el-form-item .el-button{
    width: 260px;
    height: 40px;
    margin-left: 77px;
}

.customer-detail {
    padding: 20px;
    width: 300px;
}

.detail-actions {
    margin-top: 20px;
    display: flex;
    justify-content: center;
    gap: 20px;
    width: 280px;
}

.el-descriptions {
    margin-top: 20px;
}

.el-descriptions-item__label {
    width: 60px;
    font-weight: bold;
}
</style>