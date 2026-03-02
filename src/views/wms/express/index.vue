<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="运单号" prop="waybillNo">
        <el-input v-model="queryParams.waybillNo" placeholder="请输入运单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="出库单号" prop="outboundNo">
        <el-input v-model="queryParams.outboundNo" placeholder="请输入出库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="快递公司" prop="express">
        <el-select v-model="queryParams.express" placeholder="请选择" clearable style="width: 130px">
          <el-option label="顺丰" value="顺丰" />
          <el-option label="中通" value="中通" />
          <el-option label="圆通" value="圆通" />
          <el-option label="韵达" value="韵达" />
          <el-option label="申通" value="申通" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待打印" value="0" />
          <el-option label="已打印" value="1" />
          <el-option label="已发货" value="2" />
          <el-option label="已签收" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleGenerate">生成运单</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Printer" @click="handlePrint">批量打印</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Van" @click="handleShip">发货</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="waybillList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="运单号" align="center" key="waybillNo" prop="waybillNo" width="160" />
      <el-table-column label="出库单号" align="center" key="outboundNo" prop="outboundNo" width="160" />
      <el-table-column label="客户" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" />
      <el-table-column label="收件人" align="center" key="receiver" prop="receiver" width="100" />
      <el-table-column label="联系电话" align="center" key="phone" prop="phone" width="130" />
      <el-table-column label="收货地址" align="center" key="address" prop="address" :show-overflow-tooltip="true" />
      <el-table-column label="快递" align="center" key="express" prop="express" width="100">
        <template #default="scope">
          <el-tag>{{ scope.row.express }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="包裹重量" align="center" key="weight" prop="weight" width="100">
        <template #default="scope">
          <span>{{ scope.row.weight }}kg</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待打印</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">已打印</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="primary">已发货</el-tag>
          <el-tag v-else type="success">已签收</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="打印时间" align="center" prop="printTime" width="170" />
      <el-table-column label="操作" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Printer" @click="handlePrintOne(scope.row)" v-if="scope.row.status !== '3'">打印</el-button>
          <el-button link type="primary" icon="Van" @click="handleShipOne(scope.row)" v-if="scope.row.status === '1'">发货</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="运单详情" v-model="detailVisible" width="800px" append-to-body>
      <div class="waybill-preview">
        <div class="waybill-header">
          <div class="express-logo">{{ currentRow.express }}</div>
          <div class="waybill-no">{{ currentRow.waybillNo }}</div>
        </div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="发件人">
            <div>仓擎WMS仓库</div>
            <div>上海市嘉定区物流园</div>
            <div>电话: 021-12345678</div>
          </el-descriptions-item>
          <el-descriptions-item label="收件人">
            <div>{{ currentRow.receiver }}</div>
            <div>{{ currentRow.phone }}</div>
            <div>{{ currentRow.address }}</div>
          </el-descriptions-item>
        </el-descriptions>
        <el-divider />
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="出库单号">{{ currentRow.outboundNo }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ currentRow.customerName }}</el-descriptions-item>
          <el-descriptions-item label="包裹重量">{{ currentRow.weight }}kg</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="currentRow.status === '0'" type="info">待打印</el-tag>
            <el-tag v-else-if="currentRow.status === '1'" type="warning">已打印</el-tag>
            <el-tag v-else-if="currentRow.status === '2'" type="primary">已发货</el-tag>
            <el-tag v-else type="success">已签收</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="打印时间">{{ currentRow.printTime }}</el-descriptions-item>
          <el-descriptions-item label="发货时间">{{ currentRow.shipTime }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">包裹明细</el-divider>

        <el-table :data="detailList" border stripe size="small">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
          <el-table-column label="规格" prop="spec" width="120" />
          <el-table-column label="数量" prop="qty" width="80" align="center" />
        </el-table>
      </div>
    </el-dialog>

    <el-dialog title="生成运单" v-model="generateVisible" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="选择订单" prop="outboundNos">
          <el-table :data="orderOptions" @selection-change="handleOrderSelect" border stripe>
            <el-table-column type="selection" width="40" />
            <el-table-column label="出库单号" prop="outboundNo" width="140" />
            <el-table-column label="客户" prop="customerName" />
            <el-table-column label="快递" prop="express" width="80" />
          </el-table>
        </el-form-item>
        <el-form-item label="快递公司">
          <el-select v-model="form.express" placeholder="请选择" style="width: 100%">
            <el-option label="顺丰" value="顺丰" />
            <el-option label="中通" value="中通" />
            <el-option label="圆通" value="圆通" />
            <el-option label="韵达" value="韵达" />
            <el-option label="申通" value="申通" />
          </el-select>
        </el-form-item>
        <el-form-item label="发货策略">
          <el-radio-group v-model="form.strategy">
            <el-radio value="1">按客户默认</el-radio>
            <el-radio value="2">按地区匹配</el-radio>
            <el-radio value="3">指定快递</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitGenerate">生成运单</el-button>
        <el-button @click="generateVisible = false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Express">
import { listWaybill, getWaybill, addWaybill, updateWaybill, delWaybill, printWaybill, batchPrintWaybill, getWaybillDetails, syncExpressStatus } from '@/api/wms/express'
import { listOutbound } from '@/api/wms/outbound'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const waybillList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const generateVisible = ref(false)
const currentRow = ref({})
const detailList = ref([])
const formRef = ref()
const form = ref({})
const orderOptions = ref([])
const selectedOrders = ref([])

const columns = ref([
  { key: 0, label: '运单号', visible: true },
  { key: 1, label: '出库单号', visible: true },
  { key: 2, label: '客户', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  waybillNo: undefined,
  outboundNo: undefined,
  express: undefined,
  status: undefined
})

const rules = {
  express: [{ required: true, message: '请选择快递公司', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listWaybill(queryParams).then(response => {
    waybillList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    waybillList.value = [
      { waybillId: 1, waybillNo: 'SF1234567890', outboundNo: 'CK20260226002', customerName: 'XXX批发商行', receiver: '刘老板', phone: '13900139002', address: '浙江省杭州市西湖区文一路88号', express: '顺丰', weight: 25.5, status: '2', printTime: '2026-02-26 18:00:00', shipTime: '2026-02-26 20:30:00' },
      { waybillId: 2, waybillNo: 'ZT9876543210', outboundNo: 'CK20260227001', customerName: '家纺专营店', receiver: '陈老板', phone: '13900139001', address: '江苏省南京市鼓楼区中山路55号', express: '中通', weight: 8.2, status: '1', printTime: '2026-02-27 11:30:00', shipTime: '' },
      { waybillId: 3, waybillNo: 'YT5678901234', outboundNo: 'CK20260227002', customerName: '天猫旗舰店', receiver: '张运营', phone: '13900139003', address: '广东省广州市白云区机场路168号', express: '圆通', weight: 15.8, status: '0', printTime: '', shipTime: '' }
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
  multiple.value = !selection.length
}

function handleDetail(row) {
  currentRow.value = row
  const waybillId = row.waybillId
  getWaybillDetails(waybillId).then(response => {
    detailList.value = response.data || []
  }).catch(() => {
    detailList.value = [
      { productName: '全棉四件套-蓝色-200x230', spec: '蓝色 200x230', qty: 10 },
      { productName: '全棉四件套-白色-200x230', spec: '白色 200x230', qty: 8 },
      { productName: '大豆纤维被-灰色-180x200', spec: '灰色 180x200', qty: 5 }
    ]
  })
  detailVisible.value = true
}

function handlePrintOne(row) {
  printWaybill(row.waybillId).then(() => {
    proxy.$modal.msgSuccess('打印运单: ' + row.waybillNo)
  })
}

function handleShipOne(row) {
  proxy.$modal.confirm('确认发货运单"' + row.waybillNo + '"？').then(() => {
    updateWaybill({ waybillId: row.waybillId, status: '2' }).then(() => {
      proxy.$modal.msgSuccess('发货成功')
      getList()
    })
  }).catch(() => {})
}

function handleGenerate() {
  listOutbound({ pageNum: 1, pageSize: 999, status: '2' }).then(response => {
    orderOptions.value = response.rows || []
  }).catch(() => {
    orderOptions.value = [
      { outboundNo: 'CK20260227001', customerName: '家纺专营店', express: '顺丰' },
      { outboundNo: 'CK20260227002', customerName: '天猫旗舰店', express: '圆通' },
      { outboundNo: 'CK20260227003', customerName: '京东旗舰店', express: '中通' }
    ]
  })
  form.value = { strategy: '1' }
  generateVisible.value = true
}

function handleOrderSelect(selection) {
  selectedOrders.value = selection
}

function submitGenerate() {
  if (selectedOrders.value.length === 0) {
    proxy.$modal.msgWarning('请选择订单')
    return
  }
  addWaybill({ orders: selectedOrders.value, strategy: form.value.strategy }).then(() => {
    proxy.$modal.msgSuccess('成功生成' + selectedOrders.value.length + '张运单')
    generateVisible.value = false
    getList()
  })
}

function handlePrint() {
  const ids = selectedOrders.value.map(item => item.waybillId)
  batchPrintWaybill(ids).then(() => {
    proxy.$modal.msgSuccess('批量打印成功')
  })
}

function handleShip() {
  const ids = selectedOrders.value.map(item => item.waybillId)
  proxy.$modal.confirm('确认批量发货？').then(() => {
    updateWaybill({ waybillIds: ids, status: '2' }).then(() => {
      proxy.$modal.msgSuccess('批量发货成功')
      getList()
    })
  }).catch(() => {})
}

const multiple = ref(true)

getList()
</script>

<style scoped>
.waybill-preview {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 20px;
}
.waybill-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #409eff;
}
.express-logo {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}
.waybill-no {
  font-size: 18px;
  font-weight: 600;
  font-family: monospace;
}
</style>
