import request from '@/utils/request'

export function listWaybill(query) {
  return request({
    url: '/wms/express/waybill/list',
    method: 'get',
    params: query
  })
}

export function getWaybill(waybillId) {
  return request({
    url: '/wms/express/waybill/' + waybillId,
    method: 'get'
  })
}

export function generateWaybill(data) {
  return request({
    url: '/wms/express/waybill/generate',
    method: 'post',
    data: data
  })
}

export function printWaybill(waybillIds) {
  return request({
    url: '/wms/express/waybill/print',
    method: 'post',
    data: waybillIds,
    responseType: 'blob'
  })
}

export function shipWaybill(waybillIds) {
  return request({
    url: '/wms/express/waybill/ship',
    method: 'post',
    data: waybillIds
  })
}

export function getPendingOrders() {
  return request({
    url: '/wms/express/pendingOrders',
    method: 'get'
  })
}
