<template>
    <div class="orders-container">
        <div class="header-section">
            <h1 class="page-title">运输订单管理</h1>
            <div class="action-bar">
                <el-button type="primary" :icon="Plus" @click="openAddDialog">新增运单</el-button>
                <div class="search-box">
                    <el-input 
                        v-model="searchName" 
                        placeholder="搜索运单编号..." 
                        @keyup.enter="handleSearch"
                        :prefix-icon="Search" 
                        clearable
                        @clear="handleSearch"
                    >
                        <template #append>
                            <el-button :icon="Search" @click="handleSearch" />
                        </template>
                    </el-input>
                </div>
            </div>
        </div>

        <el-table 
            :data="tableData" 
            style="width: 100%" 
            v-loading="loading" 
            border
        >
            <el-table-column prop="transprotCode" label="运单编号" width="150" />
            <el-table-column prop="vehicleId" label="车辆ID" width="150" />
            <el-table-column prop="orderId" label="销售订单ID" width="150" />
            <el-table-column prop="customerId" label="客户ID" width="150" />
            <el-table-column prop="transportDate" label="运输日期" width="180" />
            <el-table-column prop="destination" label="目的地" min-width="200" show-overflow-tooltip />
            <el-table-column fixed="right" label="操作" width="180" align="center">
                <template #default="scope">
                    <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

         <div class="pagination-container">
            <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
            />
        </div>

        <!-- Add/Edit Dialog -->
        <el-dialog
            v-model="dialogVisible"
            :title="isEdit ? '修改运单' : '新增运单'"
            width="500px"
            center
            destroy-on-close
            class="custom-dialog"
        >
            <el-form 
                ref="ruleFormRef" 
                :model="ruleForm" 
                :rules="rules"
                label-width="100px"
                class="dialog-form"
            >
                <el-form-item label="运单编号" prop="transprotCode">
                    <el-input v-model="ruleForm.transprotCode" placeholder="请输入运单编号" />
                </el-form-item>
                <el-form-item label="车辆ID" prop="vehicleId">
                    <el-input v-model="ruleForm.vehicleId" placeholder="请输入车辆ID" />
                </el-form-item>
                <el-form-item label="销售订单ID" prop="orderId">
                    <el-input v-model="ruleForm.orderId" placeholder="请输入销售订单ID" />
                </el-form-item>
                <el-form-item label="客户ID" prop="customerId">
                    <el-input v-model="ruleForm.customerId" placeholder="请输入客户ID" />
                </el-form-item>
                <el-form-item label="运输日期" prop="transportDate">
                     <el-date-picker
                        v-model="ruleForm.transportDate"
                        type="datetime"
                        placeholder="选择日期时间"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        style="width: 100%"
                    />
                </el-form-item>
                <el-form-item label="目的地" prop="destination">
                    <el-input v-model="ruleForm.destination" placeholder="请输入目的地" />
                </el-form-item>
            </el-form>
             <template #footer>
                <div class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="submitForm(ruleFormRef)" :loading="submitting">
                        {{ isEdit ? '确定修改' : '确定新增' }}
                    </el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';
import { getTransportList, addTransport, updateTransport, delTransport } from '@/api/transport';
import type { TransportOrder } from '@/api/transport';
import { Search, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

const tableData = ref<TransportOrder[]>([]);
const loading = ref(false); 
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const searchName = ref("");

const dialogVisible = ref(false);
const submitting = ref(false);
const isEdit = ref(false);
const editId = ref("");

interface RuleForm {
    transprotCode: string; // Follow the API typo/field name
    vehicleId: string;
    orderId: string;
    customerId: string;
    transportDate: string;
    destination: string;
}

const ruleFormRef = ref<FormInstance>();
const ruleForm = reactive<RuleForm>({
    transprotCode: '',
    vehicleId: '',
    orderId: '',
    customerId: '',
    transportDate: '',
    destination: ''
});

const rules = reactive<FormRules<RuleForm>>({
    transprotCode: [{ required: true, message: '请输入运单编号', trigger: 'blur' }],
    vehicleId: [{ required: true, message: '请输入车辆ID', trigger: 'blur' }],
    transportDate: [{ required: true, message: '请选择运输日期', trigger: 'change' }],
    destination: [{ required: true, message: '请输入目的地', trigger: 'blur' }],
});

const getInfo = async () => {
    loading.value = true;
    try {
        const response = await getTransportList(currentPage.value, pageSize.value, searchName.value);
        const res = response.data;
        if (res.code === 0 || res.code === 200) { 
             const pageData = res.data; 
             tableData.value = pageData.records || [];
             total.value = pageData.total || 0;
        } else {
             ElMessage.error(res.msg || "获取列表失败");
        }
    } catch (error) {
        console.error("获取运单数据失败:", error);
        ElMessage.error("获取数据失败");
    } finally {
        loading.value = false;
    }
};

const handleSearch = () => {
    currentPage.value = 1;
    getInfo();
};

const handleSizeChange = (val: number) => {
    pageSize.value = val;
    getInfo();
}
const handleCurrentChange = (val: number) => {
    currentPage.value = val;
    getInfo();
}

const openAddDialog = () => {
    isEdit.value = false;
    editId.value = "";
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    // Default values
}

const handleEdit = (row: TransportOrder) => {
    isEdit.value = true;
    editId.value = row.id;
    dialogVisible.value = true;
    if (ruleFormRef.value) ruleFormRef.value.resetFields();
    
    // Assign values
    ruleForm.transprotCode = row.transprotCode;
    ruleForm.vehicleId = row.vehicleId;
    ruleForm.orderId = row.orderId;
    ruleForm.customerId = row.customerId;
    ruleForm.transportDate = row.transportDate;
    ruleForm.destination = row.destination;
}

const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl) return;
    try {
        await formEl.validate();
        submitting.value = true;

        const params = { ...ruleForm };
        
        let response;
        if (isEdit.value) {
            response = await updateTransport({ ...params, id: editId.value });
        } else {
            response = await addTransport(params);
        }

        const { data } = response;
        if (data.code === 0 || data.code === 200) {
            ElMessage.success(isEdit.value ? '修改成功' : '添加成功');
            dialogVisible.value = false;
            getInfo();
        } else {
            ElMessage.error(data.msg || '操作失败');
        }
    } catch (error) {
         console.error(error);
         if (!(error instanceof Error) || !error.message.includes('Validation')) {
             ElMessage.error('请求失败');
         }
    } finally {
        submitting.value = false;
    }
}

const handleDelete = (row: TransportOrder) => {
    ElMessageBox.confirm(
        `确认删除运单 "${row.transprotCode}" 吗？`,
        '删除确认',
        { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
        try {
            const { data } = await delTransport(row.id);
            if (data.code === 0 || data.code === 200) {
                ElMessage.success('删除成功');
                getInfo();
            } else {
                ElMessage.error(data.msg || '删除失败');
            }
        } catch (e) {
            ElMessage.error('删除请求失败');
        }
    }).catch(() => {});
}

onMounted(() => {
    getInfo();
});
</script>

<style scoped>
.orders-container {
    padding: 20px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0,0,0,0.05);
    height: calc(100vh - 100px);
    display: flex;
    flex-direction: column;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid #EBEEF5;
}

.page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
}

.action-bar {
    display: flex;
    gap: 16px;
    align-items: center;
}

.search-box {
    width: 280px;
}

.pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
}

.custom-dialog {
    border-radius: 8px;
}

.dialog-form {
    padding: 10px 20px;
}
</style>