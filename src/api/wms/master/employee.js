import request from '@/utils/request'

export function listEmployee(query) {
  return request({
    url: '/wms/employee/list',
    method: 'get',
    params: query
  })
}

export function getEmployee(employeeId) {
  return request({
    url: '/wms/employee/' + employeeId,
    method: 'get'
  })
}

export function addEmployee(data) {
  return request({
    url: '/wms/employee',
    method: 'post',
    data: data
  })
}

export function updateEmployee(data) {
  return request({
    url: '/wms/employee',
    method: 'put',
    data: data
  })
}

export function delEmployee(employeeId) {
  return request({
    url: '/wms/employee/' + employeeId,
    method: 'delete'
  })
}

export function resetPassword(employeeId) {
  return request({
    url: '/wms/employee/resetPwd/' + employeeId,
    method: 'put'
  })
}
