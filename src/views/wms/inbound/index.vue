<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="入库单号" prop="inboundNo">
        <el-input v-model="queryParams.inboundNo" placeholder="请输入入库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="入库类型" prop="inboundType">
        <el-select v-model="queryParams.inboundType" placeholder="请选择类型" clearable style="width: 140px">
          <el-option label="采购入库" value="1" />
          <el-option label="退货入库" value="2" />
          <el-option label="调拨入库" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待提交" value="0" />
          <el-option label="待质检" value="1" />
          <el-option label="待上架" value="2" />
          <el-option label="已完成" value="3" />
          <el-option label="已取消" value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="入库日期" style="width: 308px">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增入库单</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Check" @click="handleQualityCheck">质检</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Position" @click="handleShelf">上架</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="inboundList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="入库单号" align="center" key="inboundNo" prop="inboundNo" width="160" />
      <el-table-column label="入库类型" align="center" key="inboundType" prop="inboundType" width="110">
        <template #default="scope">
          <el-tag v-if="scope.row.inboundType === '1'" type="primary">采购入库</el-tag>
          <el-tag v-else-if="scope.row.inboundType === '2'" type="danger">退货入库</el-tag>
          <el-tag v-else type="warning">调拨入库</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="供应商" align="center" key="supplierName" prop="supplierName" :show-overflow-tooltip="true" />
      <el-table-column label="入库数量" align="center" key="totalQty" prop="totalQty" width="90" />
      <el-table-column label="已质检" align="center" key="qcQty" prop="qcQty" width="80" />
      <el-table-column label="已上架" align="center" key="shelvedQty" prop="shelvedQty" width="80" />
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待提交</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">待质检</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="primary">待上架</el-tag>
          <el-tag v-else-if="scope.row.status === '3'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="入库日期" align="center" prop="inboundDate" width="120" />
      <el-table-column label="操作人" align="center" key="createBy" prop="createBy" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-if="scope.row.status === '0'">编辑</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="900px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="入库类型" prop="inboundType">
              <el-select v-model="form.inboundType" placeholder="请选择类型" style="width: 100%">
                <el-option label="采购入库" value="1" />
                <el-option label="退货入库" value="2" />
                <el-option label="调拨入库" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="form.supplierId" placeholder="请选择供应商" style="width: 100%">
                <el-option label="华纺纺织有限公司" value="1" />
                <el-option label="家纺源头工厂" value="2" />
                <el-option label="羽绒制品加工厂" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入库仓库" prop="warehouseId">
              <el-select v-model="form.warehouseId" placeholder="请选择仓库" style="width: 100%">
                <el-option label="华东中心仓" value="1" />
                <el-option label="华南区域仓" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="入库日期" prop="inboundDate">
              <el-date-picker v-model="form.inboundDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货方式">
              <el-radio-group v-model="form.receiveMode">
                <el-radio value="1">盲收</el-radio>
                <el-radio value="0">明收</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="质检方式">
              <el-radio-group v-model="form.qcMode">
                <el-radio value="1">全检</el-radio>
                <el-radio value="0">抽检</el-radio>
              </el-radio-group>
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

        <el-divider content-position="left">入库明细</el-divider>

        <div class="detail-table">
          <el-button type="primary" plain icon="Plus" @click="addDetailRow" style="margin-bottom: 10px">添加商品</el-button>
          <el-table :data="form.details" border stripe>
            <el-table-column label="商品编码" min-width="140">
              <template #default="scope">
                <el-select v-model="scope.row.productCode" placeholder="请选择" filterable style="width: 100%">
                  <el-option label="BQ-001-全棉四件套" value="BQ-001" />
                  <el-option label="BJ-002-大豆纤维被" value="BJ-002" />
                  <el-option label="WJ-003-羽丝绒枕芯" value="WJ-003" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="SKU" prop="skuCode" width="140">
              <template #default="scope">
                <el-input v-model="scope.row.skuCode" placeholder="SKU编码" />
              </template>
            </el-table-column>
            <el-table-column label="颜色" width="100">
              <template #default="scope">
                <el-select v-model="scope.row.color" placeholder="颜色">
                  <el-option label="蓝色" value="蓝色" />
                  <el-option label="白色" value="白色" />
                  <el-option label="粉色" value="粉色" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="尺码" width="100">
              <template #default="scope">
                <el-select v-model="scope.row.size" placeholder="尺码">
                  <el-option label="150x200" value="150x200" />
                  <el-option label="180x200" value="180x200" />
                  <el-option label="200x230" value="200x230" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="100">
              <template #default="scope">
                <el-input-number v-model="scope.row.qty" :min="1" :max="9999" controls-position="right" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="套" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="70" align="center">
              <template #default="scope">
                <el-button link type="danger" icon="Delete" @click="removeDetailRow(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">保 存</el-button>
        <el-button @click="cancel">取 消</el-button>
      </template>
    </el-dialog>

    <el-dialog title="入库详情" v-model="detailVisible" width="1000px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="入库单号">{{ currentRow.inboundNo }}</el-descriptions-item>
        <el-descriptions-item label="入库类型">
          <el-tag v-if="currentRow.inboundType === '1'" type="primary">采购入库</el-tag>
          <el-tag v-else-if="currentRow.inboundType === '2'" type="danger">退货入库</el-tag>
          <el-tag v-else type="warning">调拨入库</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '3'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentRow.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="入库仓库">{{ currentRow.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="入库日期">{{ currentRow.inboundDate }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">入库明细</el-divider>

      <el-table :data="detailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="颜色" prop="color" width="80" />
        <el-table-column label="尺码" prop="size" width="100" />
        <el-table-column label="数量" prop="qty" width="80" align="right" />
        <el-table-column label="单位" prop="unit" width="60" />
        <el-table-column label="质检状态" width="90">
          <template #default="scope">
            <el-tag v-if="scope.row.qcStatus === '1'" type="success">已质检</el-tag>
            <el-tag v-else type="warning">待质检</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="上架状态" width="90">
          <template #default="scope">
            <el-tag v-if="scope.row.shelfStatus === '1'" type="success">已上架</el-tag>
            <el-tag v-else type="warning">待上架</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup name="Inbound">
import { listInbound, addInbound, updateInbound, delInbound, getInbound, getInboundDetails, submitInbound } from '@/api/wms/inbound'
import { listSupplier } from '@/api/wms/master/supplier'
import { listWarehouse } from '@/api/wms/master/warehouse'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const inboundList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)
const detailVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const detailList = ref([])
const supplierOptions = ref([])
const warehouseOptions = ref([])

const columns = ref([
  { key: 0, label: '入库单号', visible: true },
  { key: 1, label: '入库类型', visible: true },
  { key: 2, label: '供应商', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  inboundNo: undefined,
  inboundType: undefined,
  status: undefined
})

const form = ref({
  details: [{}]
})
const formRef = ref()
const rules = {
  inboundType: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listInbound(queryParams).then(response => {
    inboundList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    inboundList.value = [
      { inboundId: 1, inboundNo: 'RK20260227001', inboundType: '1', supplierName: '华纺纺织有限公司', totalQty: 500, qcQty: 500, shelvedQty: 480, status: '2', inboundDate: '2026-02-27', createBy: 'admin', createTime: '2026-02-27 10:00:00' },
      { inboundId: 2, inboundNo: 'RK20260226002', inboundType: '1', supplierName: '家纺源头工厂', totalQty: 300, qcQty: 300, shelvedQty: 300, status: '3', inboundDate: '2026-02-26', createBy: 'admin', createTime: '2026-02-26 14:30:00' },
      { inboundId: 3, inboundNo: 'TH20260225001', inboundType: '2', supplierName: '客户退货', totalQty: 50, qcQty: 30, shelvedQty: 25, status: '2', inboundDate: '2026-02-25', createBy: 'admin', createTime: '2026-02-25 09:20:00' }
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
  dateRange.value = []
  handleQuery()
}

function handleSelectionChange(selection) {
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  form.value = {
    inboundType: '1',
    receiveMode: '0',
    qcMode: '1',
    inboundDate: new Date().toISOString().slice(0, 10),
    details: [{}]
  }
  title.value = '新增入库单'
  open.value = true
}

function handleUpdate(row) {
  const inboundId = row.inboundId
  getInbound(inboundId).then(response => {
    form.value = Object.assign({}, response.data)
  }).catch(() => {
    form.value = Object.assign({}, row)
  })
  title.value = '编辑入库单'
  open.value = true
}

function handleDetail(row) {
  currentRow.value = row
  const inboundId = row.inboundId
  getInboundDetails(inboundId).then(response => {
    detailList.value = response.data || []
  }).catch(() => {
    detailList.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', color: '蓝色', size: '200x230', qty: 100, unit: '套', qcStatus: '1', shelfStatus: '1' },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', color: '白色', size: '200x230', qty: 80, unit: '套', qcStatus: '1', shelfStatus: '1' },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', color: '灰色', size: '180x200', qty: 50, unit: '条', qcStatus: '1', shelfStatus: '0' }
    ]
  })
  detailVisible.value = true
}

function handleDelete(row) {
  const inboundIds = row.inboundId
  proxy.$modal.confirm('是否确认删除入库单"' + row.inboundNo + '"？').then(() => {
    delInbound(inboundIds).then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
  }).catch(() => {})
}

function addDetailRow() {
  form.value.details.push({})
}

function removeDetailRow(index) {
  if (form.value.details.length > 1) {
    form.value.details.splice(index, 1)
  }
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.inboundId) {
        updateInbound(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addInbound(form.value).then(() => {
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
}

function handleQualityCheck() {
  proxy.$modal.msgInfo('质检功能跳转到质检页面')
}

function handleShelf() {
  proxy.$modal.msgInfo('上架功能跳转到上架页面')
}

function loadOptions() {
  listSupplier({ pageNum: 1, pageSize: 999 }).then(response => {
    supplierOptions.value = response.rows || []
  })
  listWarehouse({ pageNum: 1, pageSize: 999 }).then(response => {
    warehouseOptions.value = response.rows || []
  })
}

loadOptions()
getList()
</script>

<style scoped>
.detail-table {
  margin-top: 10px;
}
</style>
