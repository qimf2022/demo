import request from '@/utils/request'

export function listInventory(query) {
  return request({
    url: '/wms/inventory/list',
    method: 'get',
    params: query
  })
}

export function getInventory(inventoryId) {
  return request({
    url: '/wms/inventory/' + inventoryId,
    method: 'get'
  })
}

export function adjustInventory(data) {
  return request({
    url: '/wms/inventory/adjust',
    method: 'post',
    data: data
  })
}

export function transferInventory(data) {
  return request({
    url: '/wms/inventory/transfer',
    method: 'post',
    data: data
  })
}

export function exportInventory(query) {
  return request({
    url: '/wms/inventory/export',
    method: 'get',
    params: query,
    responseType: 'blob'
  })
}

export function getWarningList() {
  return request({
    url: '/wms/inventory/warning',
    method: 'get'
  })
}

export function getDashboardStats() {
  return request({
    url: '/wms/inventory/dashboard/stats',
    method: 'get'
  })
}
