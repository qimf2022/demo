import request from '@/utils/request'

export function listInboundQc(query) {
  return request({
    url: '/wms/qc/inbound/list',
    method: 'get',
    params: query
  })
}

export function getInboundQc(qcId) {
  return request({
    url: '/wms/qc/inbound/' + qcId,
    method: 'get'
  })
}

export function addInboundQc(data) {
  return request({
    url: '/wms/qc/inbound',
    method: 'post',
    data: data
  })
}

export function startInboundQc(qcId) {
  return request({
    url: '/wms/qc/inbound/start/' + qcId,
    method: 'put'
  })
}

export function submitInboundQcResult(data) {
  return request({
    url: '/wms/qc/inbound/submit',
    method: 'post',
    data: data
  })
}

export function completeInboundQc(qcId) {
  return request({
    url: '/wms/qc/inbound/complete/' + qcId,
    method: 'put'
  })
}

export function getInboundQcDetails(qcId) {
  return request({
    url: '/wms/qc/inbound/details/' + qcId,
    method: 'get'
  })
}
