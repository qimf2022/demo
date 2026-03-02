import request from '@/utils/request'

export function listPack(query) {
  return request({
    url: '/wms/pack/list',
    method: 'get',
    params: query
  })
}

export function getPack(packId) {
  return request({
    url: '/wms/pack/' + packId,
    method: 'get'
  })
}

export function startPack(packId) {
  return request({
    url: '/wms/pack/start/' + packId,
    method: 'put'
  })
}

export function submitPack(data) {
  return request({
    url: '/wms/pack/submit',
    method: 'post',
    data: data
  })
}

export function completePack(packId) {
  return request({
    url: '/wms/pack/complete/' + packId,
    method: 'put'
  })
}
