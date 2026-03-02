<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="供应商名称" prop="supplierName">
        <el-input v-model="queryParams.supplierName" placeholder="请输入供应商名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="联系人" prop="contact">
        <el-input v-model="queryParams.contact" placeholder="请输入联系人" clearable style="width: 150px" @keyup.enter="handleQuery" />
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

    <el-table v-loading="loading" :data="supplierList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="供应商编码" align="center" key="supplierCode" prop="supplierCode" width="130" />
      <el-table-column label="供应商名称" align="center" key="supplierName" prop="supplierName" :show-overflow-tooltip="true" />
      <el-table-column label="联系人" align="center" key="contact" prop="contact" width="100" />
      <el-table-column label="联系电话" align="center" key="phone" prop="phone" width="130" />
      <el-table-column label="供货周期(天)" align="center" key="supplyDays" prop="supplyDays" width="100" />
      <el-table-column label="包装规范" align="center" key="packSpec" prop="packSpec" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.packSpec === '1'" type="success">真空压缩</el-tag>
          <el-tag v-else type="info">普通包装</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="评级" align="center" key="rating" prop="rating" width="100">
        <template #default="scope">
          <el-rate v-model="scope.row.rating" disabled :max="5" />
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
            <el-form-item label="供应商编码" prop="supplierCode">
              <el-input v-model="form.supplierCode" placeholder="请输入供应商编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="supplierName">
              <el-input v-model="form.supplierName" placeholder="请输入供应商名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="form.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" />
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
            <el-form-item label="供货周期" prop="supplyDays">
              <el-input-number v-model="form.supplyDays" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装规范" prop="packSpec">
              <el-radio-group v-model="form.packSpec">
                <el-radio value="1">真空压缩</el-radio>
                <el-radio value="0">普通包装</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="结算方式" prop="settleType">
              <el-select v-model="form.settleType" placeholder="请选择结算方式" style="width: 100%">
                <el-option label="月结" value="1" />
                <el-option label="现结" value="2" />
                <el-option label="季结" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评级">
              <el-rate v-model="form.rating" :max="5" />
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

<script setup name="Supplier">
import { listSupplier, addSupplier, updateSupplier, delSupplier, getSupplier } from '@/api/wms/master/supplier'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const supplierList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)

const columns = ref([
  { key: 0, label: '供应商编码', visible: true },
  { key: 1, label: '供应商名称', visible: true },
  { key: 2, label: '联系人', visible: true },
  { key: 3, label: '联系电话', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  supplierName: undefined,
  contact: undefined,
  status: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  supplierCode: [{ required: true, message: '供应商编码不能为空', trigger: 'blur' }],
  supplierName: [{ required: true, message: '供应商名称不能为空', trigger: 'blur' }]
}

function getList() {
  loading.value = true
  supplierList.value = [
    { supplierId: 1, supplierCode: 'SUP-001', supplierName: '华纺纺织有限公司', contact: '张经理', phone: '13800138001', supplyDays: 7, packSpec: '1', rating: 5, status: '0', createTime: '2026-01-15 10:00:00' },
    { supplierId: 2, supplierCode: 'SUP-002', supplierName: '家纺源头工厂', contact: '李总', phone: '13800138002', supplyDays: 5, packSpec: '1', rating: 4, status: '0', createTime: '2026-01-20 14:30:00' },
    { supplierId: 3, supplierCode: 'SUP-003', supplierName: '羽绒制品加工厂', contact: '王老板', phone: '13800138003', supplyDays: 10, packSpec: '0', rating: 4, status: '0', createTime: '2026-02-01 09:20:00' }
  ]
  total.value = 3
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
  form.value = { status: '0', packSpec: '1', rating: 4, supplyDays: 7, settleType: '1' }
  title.value = '添加供应商'
  open.value = true
}

function handleUpdate(row) {
  const supplierId = row.supplierId
  getSupplier(supplierId).then(response => {
    form.value = Object.assign({}, response.data)
  }).catch(() => {
    form.value = Object.assign({}, row)
  })
  title.value = '修改供应商'
  open.value = true
}

function handleDelete(row) {
  const supplierIds = row.supplierId
  proxy.$modal.confirm('是否确认删除供应商"' + row.supplierName + '"？').then(() => {
    delSupplier(supplierIds).then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
  }).catch(() => {})
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.supplierId) {
        updateSupplier(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addSupplier(form.value).then(() => {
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
