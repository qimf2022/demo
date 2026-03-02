<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="出库单号" prop="outboundNo">
        <el-input v-model="queryParams.outboundNo" placeholder="请输入出库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="出库类型" prop="outboundType">
        <el-select v-model="queryParams.outboundType" placeholder="请选择类型" clearable style="width: 140px">
          <el-option label="销售出库" value="1" />
          <el-option label="退货出库" value="2" />
          <el-option label="调拨出库" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待审核" value="0" />
          <el-option label="待拣货" value="1" />
          <el-option label="拣货中" value="2" />
          <el-option label="待复核" value="3" />
          <el-option label="已完成" value="4" />
          <el-option label="已取消" value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="出库日期" style="width: 308px">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新增出库单</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Check" @click="handleAudit">审核</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Grid" @click="handleGenerateWave">生成波次</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="outboundList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="出库单号" align="center" key="outboundNo" prop="outboundNo" width="160" />
      <el-table-column label="出库类型" align="center" key="outboundType" prop="outboundType" width="110">
        <template #default="scope">
          <el-tag v-if="scope.row.outboundType === '1'" type="primary">销售出库</el-tag>
          <el-tag v-else-if="scope.row.outboundType === '2'" type="danger">退货出库</el-tag>
          <el-tag v-else type="warning">调拨出库</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="客户" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" />
      <el-table-column label="订单数" align="center" key="orderCount" prop="orderCount" width="80" />
      <el-table-column label="商品数" align="center" key="skuCount" prop="skuCount" width="80" />
      <el-table-column label="总数量" align="center" key="totalQty" prop="totalQty" width="80" />
      <el-table-column label="波次号" align="center" key="waveNo" prop="waveNo" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.waveNo" type="info">{{ scope.row.waveNo }}</el-tag>
          <span v-else class="text-gray">-</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待审核</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">待拣货</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="primary">拣货中</el-tag>
          <el-tag v-else-if="scope.row.status === '3'" type="success">待复核</el-tag>
          <el-tag v-else-if="scope.row.status === '4'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="快递" align="center" key="express" prop="express" width="80" />
      <el-table-column label="操作人" align="center" key="createBy" prop="createBy" width="90" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handlePick(scope.row)" v-if="scope.row.status === '1'">拣货</el-button>
          <el-button link type="primary" icon="Check" @click="handleReview(scope.row)" v-if="scope.row.status === '3'">复核</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="900px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="出库类型" prop="outboundType">
              <el-select v-model="form.outboundType" placeholder="请选择类型" style="width: 100%">
                <el-option label="销售出库" value="1" />
                <el-option label="退货出库" value="2" />
                <el-option label="调拨出库" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="客户" prop="customerId">
              <el-select v-model="form.customerId" placeholder="请选择客户" style="width: 100%">
                <el-option label="家纺专营店" value="1" />
                <el-option label="XXX批发商行" value="2" />
                <el-option label="天猫旗舰店" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出库仓库" prop="warehouseId">
              <el-select v-model="form.warehouseId" placeholder="请选择仓库" style="width: 100%">
                <el-option label="华东中心仓" value="1" />
                <el-option label="华南区域仓" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="快递公司">
              <el-select v-model="form.express" placeholder="请选择快递" style="width: 100%">
                <el-option label="顺丰" value="顺丰" />
                <el-option label="中通" value="中通" />
                <el-option label="圆通" value="圆通" />
                <el-option label="韵达" value="韵达" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="波次策略">
              <el-select v-model="form.waveStrategy" placeholder="请选择策略" style="width: 100%">
                <el-option label="按订单" value="1" />
                <el-option label="按快递" value="2" />
                <el-option label="按区域" value="3" />
                <el-option label="按商品聚合" value="4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">出库明细</el-divider>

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
            <el-table-column label="颜色" width="90">
              <template #default="scope">
                <el-select v-model="scope.row.color" placeholder="颜色">
                  <el-option label="蓝色" value="蓝色" />
                  <el-option label="白色" value="白色" />
                  <el-option label="粉色" value="粉色" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="尺码" width="90">
              <template #default="scope">
                <el-select v-model="scope.row.size" placeholder="尺码">
                  <el-option label="150x200" value="150x200" />
                  <el-option label="180x200" value="180x200" />
                  <el-option label="200x230" value="200x230" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="90">
              <template #default="scope">
                <el-input-number v-model="scope.row.qty" :min="1" :max="9999" controls-position="right" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="70">
              <template #default="scope">
                <el-input v-model="scope.row.unit" placeholder="套" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60" align="center">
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

    <el-dialog title="出库详情" v-model="detailVisible" width="1000px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="出库单号">{{ currentRow.outboundNo }}</el-descriptions-item>
        <el-descriptions-item label="出库类型">
          <el-tag v-if="currentRow.outboundType === '1'" type="primary">销售出库</el-tag>
          <el-tag v-else-if="currentRow.outboundType === '2'" type="danger">退货出库</el-tag>
          <el-tag v-else type="warning">调拨出库</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '4'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentRow.customerName }}</el-descriptions-item>
        <el-descriptions-item label="出库仓库">{{ currentRow.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="快递">{{ currentRow.express }}</el-descriptions-item>
        <el-descriptions-item label="波次号">{{ currentRow.waveNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="订单数">{{ currentRow.orderCount }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ currentRow.totalQty }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">出库明细</el-divider>

      <el-table :data="detailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="颜色" prop="color" width="80" />
        <el-table-column label="尺码" prop="size" width="100" />
        <el-table-column label="数量" prop="qty" width="80" align="right" />
        <el-table-column label="拣货状态" width="90">
          <template #default="scope">
            <el-tag v-if="scope.row.pickStatus === '1'" type="success">已拣货</el-tag>
            <el-tag v-else type="warning">待拣货</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="复核状态" width="90">
          <template #default="scope">
            <el-tag v-if="scope.row.reviewStatus === '1'" type="success">已复核</el-tag>
            <el-tag v-else type="warning">待复核</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup name="Outbound">
import { listOutbound, addOutbound, updateOutbound, delOutbound, getOutbound, getOutboundDetails, auditOutbound } from '@/api/wms/outbound'
import { listCustomer } from '@/api/wms/master/customer'
import { listWarehouse } from '@/api/wms/master/warehouse'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const outboundList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)
const detailVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const detailList = ref([])
const customerOptions = ref([])
const warehouseOptions = ref([])

const columns = ref([
  { key: 0, label: '出库单号', visible: true },
  { key: 1, label: '出库类型', visible: true },
  { key: 2, label: '客户', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  outboundNo: undefined,
  outboundType: undefined,
  status: undefined
})

const form = ref({ details: [{}] })
const formRef = ref()
const rules = {
  outboundType: [{ required: true, message: '请选择出库类型', trigger: 'change' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listOutbound(queryParams).then(response => {
    outboundList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    outboundList.value = [
      { outboundId: 1, outboundNo: 'CK20260227001', outboundType: '1', customerName: '家纺专营店', orderCount: 15, skuCount: 8, totalQty: 56, waveNo: 'WC2026022701', status: '2', express: '顺丰', createBy: 'admin', createTime: '2026-02-27 10:00:00' },
      { outboundId: 2, outboundNo: 'CK20260226002', outboundType: '1', customerName: 'XXX批发商行', orderCount: 3, skuCount: 5, totalQty: 120, waveNo: 'WC2026022601', status: '4', express: '中通', createBy: 'admin', createTime: '2026-02-26 14:30:00' },
      { outboundId: 3, outboundNo: 'CK20260225003', outboundType: '1', customerName: '天猫旗舰店', orderCount: 28, skuCount: 12, totalQty: 85, status: '1', express: '圆通', createBy: 'admin', createTime: '2026-02-25 09:20:00' }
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
  form.value = { outboundType: '1', waveStrategy: '1', details: [{}] }
  title.value = '新增出库单'
  open.value = true
}

function handleDetail(row) {
  currentRow.value = row
  const outboundId = row.outboundId
  getOutboundDetails(outboundId).then(response => {
    detailList.value = response.data || []
  }).catch(() => {
    detailList.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', color: '蓝色', size: '200x230', qty: 10, pickStatus: '1', reviewStatus: '1' },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', color: '白色', size: '200x230', qty: 8, pickStatus: '1', reviewStatus: '1' },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', color: '灰色', size: '180x200', qty: 5, pickStatus: '0', reviewStatus: '0' }
    ]
  })
  detailVisible.value = true
}

function handleDelete(row) {
  const outboundIds = row.outboundId
  proxy.$modal.confirm('是否确认删除出库单"' + row.outboundNo + '"？').then(() => {
    delOutbound(outboundIds).then(() => {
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
      if (form.value.outboundId) {
        updateOutbound(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addOutbound(form.value).then(() => {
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

function handleAudit() {
  proxy.$modal.msgInfo('审核功能跳转到审核页面')
}

function handleGenerateWave() {
  proxy.$modal.msgInfo('生成波次功能')
}

function handlePick(row) {
  proxy.$modal.msgInfo('拣货功能跳转到拣货页面')
}

function handleReview(row) {
  proxy.$modal.msgInfo('复核功能跳转到复核页面')
}

function loadOptions() {
  listCustomer({ pageNum: 1, pageSize: 999 }).then(response => {
    customerOptions.value = response.rows || []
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
.text-gray {
  color: #999;
}
</style>
