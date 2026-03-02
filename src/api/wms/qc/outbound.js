import request from '@/utils/request'

export function listOutboundReview(query) {
  return request({
    url: '/wms/qc/outbound/list',
    method: 'get',
    params: query
  })
}

export function getOutboundReview(reviewId) {
  return request({
    url: '/wms/qc/outbound/' + reviewId,
    method: 'get'
  })
}

export function addOutboundReview(data) {
  return request({
    url: '/wms/qc/outbound',
    method: 'post',
    data: data
  })
}

export function startOutboundReview(reviewId) {
  return request({
    url: '/wms/qc/outbound/start/' + reviewId,
    method: 'put'
  })
}

export function submitOutboundReview(data) {
  return request({
    url: '/wms/qc/outbound/submit',
    method: 'post',
    data: data
  })
}

export function completeOutboundReview(reviewId) {
  return request({
    url: '/wms/qc/outbound/complete/' + reviewId,
    method: 'put'
  })
}
