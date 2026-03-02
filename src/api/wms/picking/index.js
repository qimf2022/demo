import request from '@/utils/request'

export function listWave(query) {
  return request({
    url: '/wms/picking/wave/list',
    method: 'get',
    params: query
  })
}

export function getWave(waveId) {
  return request({
    url: '/wms/picking/wave/' + waveId,
    method: 'get'
  })
}

export function generateWave(data) {
  return request({
    url: '/wms/picking/wave/generate',
    method: 'post',
    data: data
  })
}

export function startPicking(waveId) {
  return request({
    url: '/wms/picking/wave/start/' + waveId,
    method: 'put'
  })
}

export function completePicking(waveId) {
  return request({
    url: '/wms/picking/wave/complete/' + waveId,
    method: 'put'
  })
}

export function getPickTasks(waveId) {
  return request({
    url: '/wms/picking/tasks/' + waveId,
    method: 'get'
  })
}

export function submitPickResult(data) {
  return request({
    url: '/wms/picking/submit',
    method: 'post',
    data: data
  })
}

export function getSortingOrders(waveId) {
  return request({
    url: '/wms/picking/sorting/' + waveId,
    method: 'get'
  })
}

export function submitSorting(data) {
  return request({
    url: '/wms/picking/sorting/submit',
    method: 'post',
    data: data
  })
}
