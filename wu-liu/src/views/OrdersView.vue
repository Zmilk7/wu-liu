<template>
    <div>
        <h1>订单列表</h1>
        <div>
            <el-table :data="tableData" style="width: 100%">
                <el-table-column prop="goods_name" label="商品名称" width="150" />
                <el-table-column prop="customer_name" label="顾客名称" width="150" />
                <el-table-column prop="num" label="数量" width="150" />
                <el-table-column prop="total" label="总金额" width="150" />
                <el-table-column fixed="right" label="操作" min-width="120">
                <template #default>
                    <el-button link type="primary" @click="handleClick">
                    编辑
                    </el-button>
                    <el-button link type="primary">查看</el-button>
                    <el-button link type="primary">删除</el-button>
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
import { onMounted, reactive,ref } from 'vue';
import { getGoods } from '@/api/goods';
import type { ComponentSize } from 'element-plus'

const handleClick = () => {
  console.log('click')
}

const tableData = ref([]);
const loading = ref(false); 
const currentPage = ref(1);
const pageSize = ref(10);
const size = ref<ComponentSize>('default');
const total = ref(100);

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
}
const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
}

// 生命周期钩子onMounted()
onMounted(()=>{
    getInfo(1,10);
})

// 封装一个方法，获取商品类型列表的数据
const getInfo = async (pageNum: number, pageSize: number) => {
    loading.value = true;
    try {
        const response = await getGoods(pageNum, pageSize);
        tableData.value = response.data.data;
    } catch (error) {
        console.error("获取商品类型数据失败:", error);
        console.error("数据加载失败，请重试");
    } finally {
        loading.value = false;
    }
};

</script>

<style>
.demo-pagination-block{
    position: relative;
}

.el-pagination{
    position: absolute;
    right: 50px;
    margin-top: 20px;
}
</style>