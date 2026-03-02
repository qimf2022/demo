<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="queryParams.customerName" placeholder="请输入客户名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="客户类型" prop="customerType">
        <el-select v-model="queryParams.customerType" placeholder="请选择类型" clearable style="width: 140px">
          <el-option label="批发商" value="1" />
          <el-option label="零售商" value="2" />
          <el-option label="电商店铺" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="正常" value="0" />
          <el-option label="停用" value="1" />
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

    <el-table v-loading="loading" :data="customerList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="客户编码" align="center" key="customerCode" prop="customerCode" width="130" />
      <el-table-column label="客户名称" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" />
      <el-table-column label="客户类型" align="center" key="customerType" prop="customerType" width="110">
        <template #default="scope">
          <el-tag v-if="scope.row.customerType === '1'" type="warning">批发商</el-tag>
          <el-tag v-else-if="scope.row.customerType === '2'" type="success">零售商</el-tag>
          <el-tag v-else type="primary">电商店铺</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="联系人" align="center" key="contact" prop="contact" width="100" />
      <el-table-column label="联系电话" align="center" key="phone" prop="phone" width="130" />
      <el-table-column label="默认快递" align="center" key="express" prop="express" width="100" />
      <el-table-column label="发货策略" align="center" key="shipStrategy" prop="shipStrategy" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.shipStrategy === '1'" type="success">一件代发</el-tag>
          <el-tag v-else type="info">大宗发货</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="120" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"></el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"></el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="700px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户编码" prop="customerCode">
              <el-input v-model="form.customerCode" placeholder="请输入客户编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户名称" prop="customerName">
              <el-input v-model="form.customerName" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户类型" prop="customerType">
              <el-select v-model="form.customerType" placeholder="请选择类型" style="width: 100%">
                <el-option label="批发商" value="1" />
                <el-option label="零售商" value="2" />
                <el-option label="电商店铺" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="form.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="联系地址" prop="address">
              <el-input v-model="form.address" placeholder="请输入联系地址" />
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
            <el-form-item label="默认快递">
              <el-select v-model="form.express" placeholder="请选择快递" style="width: 100%">
                <el-option label="顺丰" value="顺丰" />
                <el-option label="中通" value="中通" />
                <el-option label="圆通" value="圆通" />
                <el-option label="韵达" value="韵达" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发货策略">
              <el-radio-group v-model="form.shipStrategy">
                <el-radio value="1">一件代发</el-radio>
                <el-radio value="0">大宗发货</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="请输入备注" />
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

<script setup name="Customer">
import { listCustomer, addCustomer, updateCustomer, delCustomer, getCustomer } from '@/api/wms/master/customer'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const customerList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)

const columns = ref([
  { key: 0, label: '客户编码', visible: true },
  { key: 1, label: '客户名称', visible: true },
  { key: 2, label: '客户类型', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  customerName: undefined,
  customerType: undefined,
  status: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  customerCode: [{ required: true, message: '客户编码不能为空', trigger: 'blur' }],
  customerName: [{ required: true, message: '客户名称不能为空', trigger: 'blur' }],
  customerType: [{ required: true, message: '请选择客户类型', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listCustomer(queryParams).then(response => {
    customerList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    customerList.value = [
      { customerId: 1, customerCode: 'CUS-001', customerName: '家纺专营店', customerType: '2', contact: '陈老板', phone: '13900139001', express: '顺丰', shipStrategy: '1', status: '0', createTime: '2026-01-10 10:00:00' },
      { customerId: 2, customerCode: 'CUS-002', customerName: 'XXX批发商行', customerType: '1', contact: '刘总', phone: '13900139002', express: '中通', shipStrategy: '0', status: '0', createTime: '2026-01-18 14:30:00' },
      { customerId: 3, customerCode: 'CUS-003', customerName: '天猫旗舰店', customerType: '3', contact: '张运营', phone: '13900139003', express: '圆通', shipStrategy: '1', status: '0', createTime: '2026-02-05 09:20:00' }
    ]
    total.value = 3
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
  form.value = { status: '0', shipStrategy: '1' }
  title.value = '添加客户'
  open.value = true
}

function handleUpdate(row) {
  const customerId = row.customerId
  getCustomer(customerId).then(response => {
    form.value = Object.assign({}, response.data)
  }).catch(() => {
    form.value = Object.assign({}, row)
  })
  title.value = '修改客户'
  open.value = true
}

function handleDelete(row) {
  const customerIds = row.customerId
  proxy.$modal.confirm('是否确认删除客户"' + row.customerName + '"？').then(() => {
    delCustomer(customerIds).then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
  }).catch(() => {})
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.customerId) {
        updateCustomer(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addCustomer(form.value).then(() => {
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
