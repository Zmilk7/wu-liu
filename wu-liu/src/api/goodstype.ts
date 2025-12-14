import instance from "@/axios";
// 获取商品类型列表的数据
export function getGoodstype(pageNum:number,pageSize:number,goodstypeName="")
{
    return instance.get("/goodstype/list", {
        params: { pageNum, pageSize, goodstypeName } // 参数通过params传递
    });
}