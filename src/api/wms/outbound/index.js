import request from '@/utils/request'

export function listOutbound(query) {
  return request({
    url: '/wms/outbound/list',
    method: 'get',
    params: query
  })
}

export function getOutbound(outboundId) {
  return request({
    url: '/wms/outbound/' + outboundId,
    method: 'get'
  })
}

export function addOutbound(data) {
  return request({
    url: '/wms/outbound',
    method: 'post',
    data: data
  })
}

export function updateOutbound(data) {
  return request({
    url: '/wms/outbound',
    method: 'put',
    data: data
  })
}

export function delOutbound(outboundId) {
  return request({
    url: '/wms/outbound/' + outboundId,
    method: 'delete'
  })
}

export function getOutboundDetails(outboundId) {
  return request({
    url: '/wms/outbound/details/' + outboundId,
    method: 'get'
  })
}

export function auditOutbound(outboundId) {
  return request({
    url: '/wms/outbound/audit/' + outboundId,
    method: 'put'
  })
}

export function generateWave(data) {
  return request({
    url: '/wms/outbound/generateWave',
    method: 'post',
    data: data
  })
}
