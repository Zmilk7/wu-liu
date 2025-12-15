import instance from "@/axios";

export interface TransportOrder {
  id: string;
  transprotCode: string; // Note: typo in image "transprotCode", keeping it safe or using correct spelling? Image says "transprotCode" in request params.
  vehicleId: string;
  orderId: string;
  customerId: string;
  transportDate: string;
  destination: string;
}

// 获取运输单列表
export function getTransportList(pageNum: number, pageSize: number, transprotCode = "") {
  return instance.get("/transportOrder/list", {
    params: { pageNum, pageSize, transprotCode }
  });
}

// 获取详情
export function getTransportDetail(id: string) {
  return instance.get("/transportOrder/detail", {
    params: { id }
  });
}

// 新增运输单
export function addTransport(data: Omit<TransportOrder, 'id'>) {
  return instance.post("/transportOrder/add", data);
}

// 修改运输单
export function updateTransport(data: Partial<TransportOrder>) {
  return instance.post("/transportOrder/update", data);
}

// 删除运输单
export function delTransport(id: string) {
  return instance.post(`/transportOrder/delete?id=${id}`);
}
