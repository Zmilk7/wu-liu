import instance from "@/axios";
// 获取车辆列表的数据
export function getVehicle(pageNum:number,pageSize:number,vehicleName="")
{
    return instance.get("/vehicle/list", {
        params: { pageNum, pageSize, vehicleName } // 参数通过params传递
    });
}