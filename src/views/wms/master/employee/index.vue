<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="员工姓名" prop="employeeName">
        <el-input v-model="queryParams.employeeName" placeholder="请输入员工姓名" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="工号" prop="employeeNo">
        <el-input v-model="queryParams.employeeNo" placeholder="请输入工号" clearable style="width: 150px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="岗位" prop="post">
        <el-select v-model="queryParams.post" placeholder="请选择岗位" clearable style="width: 140px">
          <el-option label="拣货员" value="1" />
          <el-option label="打包员" value="2" />
          <el-option label="质检员" value="3" />
          <el-option label="库管员" value="4" />
          <el-option label="管理员" value="5" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="employeeList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="工号" align="center" key="employeeNo" prop="employeeNo" width="100" />
      <el-table-column label="姓名" align="center" key="employeeName" prop="employeeName" width="100" />
      <el-table-column label="岗位" align="center" key="postName" prop="postName" width="100" />
      <el-table-column label="所属仓库" align="center" key="warehouseName" prop="warehouseName" />
      <el-table-column label="联系电话" align="center" key="phone" prop="phone" width="130" />
      <el-table-column label="绩效模式" align="center" key="perfMode" prop="perfMode" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.perfMode === '1'" type="success">拣货行数</el-tag>
          <el-tag v-else-if="scope.row.perfMode === '2'" type="warning">打包件数</el-tag>
          <el-tag v-else-if="scope.row.perfMode === '3'" type="info">质检数量</el-tag>
          <el-tag v-else type="primary">混合模式</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="今日工作量" align="center" key="todayWork" prop="todayWork" width="100" />
      <el-table-column label="状态" align="center" key="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
          <el-button link type="primary" icon="Key" @click="handleResetPwd(scope.row)"></el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="700px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工号" prop="employeeNo">
              <el-input v-model="form.employeeNo" placeholder="请输入工号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="employeeName">
              <el-input v-model="form.employeeName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属仓库" prop="warehouseId">
              <el-select v-model="form.warehouseId" placeholder="请选择仓库" style="width: 100%">
                <el-option label="华东中心仓" value="1" />
                <el-option label="华南区域仓" value="2" />
                <el-option label="北京门店仓" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="post">
              <el-select v-model="form.post" placeholder="请选择岗位" style="width: 100%">
                <el-option label="拣货员" value="1" />
                <el-option label="打包员" value="2" />
                <el-option label="质检员" value="3" />
                <el-option label="库管员" value="4" />
                <el-option label="管理员" value="5" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="绩效模式">
              <el-select v-model="form.perfMode" placeholder="请选择绩效模式" style="width: 100%">
                <el-option label="拣货行数" value="1" />
                <el-option label="打包件数" value="2" />
                <el-option label="质检数量" value="3" />
                <el-option label="混合模式" value="4" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Employee">
import { listEmployee, addEmployee, updateEmployee, delEmployee, getEmployee, resetPassword } from '@/api/wms/master/employee'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const employeeList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)

const columns = ref([
  { key: 0, label: '工号', visible: true },
  { key: 1, label: '姓名', visible: true },
  { key: 2, label: '岗位', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  employeeName: undefined,
  employeeNo: undefined,
  post: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  employeeNo: [{ required: true, message: '工号不能为空', trigger: 'blur' }],
  employeeName: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择所属仓库', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listEmployee(queryParams).then(response => {
    employeeList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    employeeList.value = [
      { employeeId: 1, employeeNo: 'EMP001', employeeName: '张三', postName: '拣货员', warehouseName: '华东中心仓', phone: '13700137001', perfMode: '1', todayWork: '156行', status: '0' },
      { employeeId: 2, employeeNo: 'EMP002', employeeName: '李四', postName: '打包员', warehouseName: '华东中心仓', phone: '13700137002', perfMode: '2', todayWork: '280件', status: '0' },
      { employeeId: 3, employeeNo: 'EMP003', employeeName: '王五', postName: '质检员', warehouseName: '华东中心仓', phone: '13700137003', perfMode: '3', todayWork: '120件', status: '0' },
      { employeeId: 4, employeeNo: 'EMP004', employeeName: '赵六', postName: '库管员', warehouseName: '华南区域仓', phone: '13700137004', perfMode: '4', todayWork: '多模式', status: '0' }
    ]
    total.value = 4
  })
  loading.value = false
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  proxy.resetForm(queryRef)
  handleQuery()
}

function handleSelectionChange(selection) {
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  form.value = { status: '0', perfMode: '1' }
  title.value = '添加员工'
  open.value = true
}

function handleUpdate(row) {
  const employeeId = row.employeeId
  getEmployee(employeeId).then(response => {
    form.value = Object.assign({}, response.data)
  }).catch(() => {
    form.value = Object.assign({}, row)
  })
  title.value = '修改员工'
  open.value = true
}

function handleResetPwd(row) {
  const employeeId = row.employeeId
  proxy.$modal.confirm('确认要重置员工"' + row.employeeName + '"的密码吗？').then(() => {
    resetPassword(employeeId).then(() => {
      proxy.$modal.msgSuccess('密码已重置为: 123456')
    })
  }).catch(() => {})
}

function handleDelete(row) {
  const employeeIds = row.employeeId
  proxy.$modal.confirm('是否确认删除员工"' + row.employeeName + '"？').then(() => {
    delEmployee(employeeIds).then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
  }).catch(() => {})
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.employeeId) {
        updateEmployee(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addEmployee(form.value).then(() => {
          proxy.$modal.msgSuccess('新增成功')
          open.value = false
          getList()
        })
      }
    }
  })
}

function cancel() {
  open.value = false
  formRef.value.resetFields()
}

getList()
</script>
