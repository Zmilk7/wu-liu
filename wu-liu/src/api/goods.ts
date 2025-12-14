import instance from "@/axios";
// 获取商品列表的数据
export function getGoods(pageNum:number,pageSize:number,goodsName="")
{
    return instance.get("/goods/list", {
        params: { pageNum, pageSize, goodsName } // 参数通过params传递
    });
}