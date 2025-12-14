<template>
    <div class="main">
        <el-container>
            <el-header>
                <el-row>
                    <el-col :span="4"><div class="grid-content ep-bg-purple" />
                    <el-link src="MainView.vue" underline="never"><img src="@/assets/logo.png" alt="main_logo"></el-link></el-col>
                    <el-col :span="2" :offset="18"><div class="grid-content ep-bg-purple" />
                    <el-dropdown @command="handleCommand">
                        <span>设置</span>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                                <el-dropdown-item command="change">修改密码</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                    </el-col>
                </el-row>
            </el-header>
            <el-container>
                <el-aside width="200px"><el-menu default-active="/main/customer" class="el-menu-vertical-demo" @select="handleselect"
                    background-color="#FFFFFF">  
                            <el-menu-item v-for="(item,index) in menus" :index="item.path" :key="index">
                                <el-icon>
                                    <component :is="item.icon"></component>
                                </el-icon>
                                <span>{{item.name}}</span>
                            </el-menu-item>
                        </el-menu>
                    </el-aside>
                <el-main>
                    <router-view>
                        
                    </router-view>
                </el-main>
            </el-container>
        </el-container> 
    </div>


</template>

<script lang="ts" setup>
import { reactive,ref } from 'vue';
import {
    User,Handbag,ShoppingBag,
    Postcard,Tickets
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const menus = reactive([
    {
        id:1,
        name:'客户管理',
        icon: User,
        path:'/main/customer',
    },
    {
        id:2,
        name:'商品类型',
        icon: ShoppingBag,
        path:'/main/goodstype',
    },
    {
        id:3,
        name:'商品列表',
        icon: Handbag,
        path:'/main/goods',
    },
    {
        id:4,
        name:'订单管理',
        icon: Tickets,
        path:'/main/orders',
    },
    {
        id:5,
        name:'车辆管理',
        icon: Postcard,
        path:'/main/vehicle',
    },
    
])
const handleselect = (path:string)=>{
    console.log(path);
    router.push(path);
}
const handleCommand = (command: string | number | object) => {
    switch(command){
        case "logout":
            console.log("退出系统");
            break;
        case "change":
            console.log("修改密码");
            break;
    }
}
</script>


<style scoped>
.main{
    height: 100vh;
    width: 100wh;
}

.el-header{
    border-bottom: #DCDFE6 1px solid;
}

.el-col{
    border: 1px solid;
    height: 60px;
    display: flex;
    align-items: center;
}

.el-col img{
    height: 40px;
    margin-left: 30px;
}

.el-dropdown > span{
    height: 60px;
    width: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.el-dropdown > span:hover{
    color: #409EFF;
}

.el-aside{
    /* border-right: #DCDFE6 1px solid; */
    height: calc(100vh - 60px);
}

.el-menu-item:hover{
    color: #409EFF;
    background-color: white;
}

.el-menu:first-child {
  margin-top: 28px;
}

.el-menu-item .el-icon{
    height: 100%;
    width: 50px;
    padding-left: 15px;
}
</style>