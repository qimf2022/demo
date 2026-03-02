import request from '@/utils/request'

export function listInbound(query) {
  return request({
    url: '/wms/inbound/list',
    method: 'get',
    params: query
  })
}

export function getInbound(inboundId) {
  return request({
    url: '/wms/inbound/' + inboundId,
    method: 'get'
  })
}

export function addInbound(data) {
  return request({
    url: '/wms/inbound',
    method: 'post',
    data: data
  })
}

export function updateInbound(data) {
  return request({
    url: '/wms/inbound',
    method: 'put',
    data: data
  })
}

export function delInbound(inboundId) {
  return request({
    url: '/wms/inbound/' + inboundId,
    method: 'delete'
  })
}

export function getInboundDetails(inboundId) {
  return request({
    url: '/wms/inbound/details/' + inboundId,
    method: 'get'
  })
}

export function submitInbound(inboundId) {
  return request({
    url: '/wms/inbound/submit/' + inboundId,
    method: 'put'
  })
}
