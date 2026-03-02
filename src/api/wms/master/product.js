import request from '@/utils/request'

export function listProduct(query) {
  return request({
    url: '/wms/product/list',
    method: 'get',
    params: query
  })
}

export function getProduct(productId) {
  return request({
    url: '/wms/product/' + productId,
    method: 'get'
  })
}

export function addProduct(data) {
  return request({
    url: '/wms/product',
    method: 'post',
    data: data
  })
}

export function updateProduct(data) {
  return request({
    url: '/wms/product',
    method: 'put',
    data: data
  })
}

export function delProduct(productId) {
  return request({
    url: '/wms/product/' + productId,
    method: 'delete'
  })
}

export function generateSkuMatrix(data) {
  return request({
    url: '/wms/product/generateSku',
    method: 'post',
    data: data
  })
}

export function getSkuList(productId) {
  return request({
    url: '/wms/product/skuList/' + productId,
    method: 'get'
  })
}
