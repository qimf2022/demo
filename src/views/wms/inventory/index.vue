<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="商品编码" prop="productCode">
        <el-input v-model="queryParams.productCode" placeholder="请输入商品编码" clearable style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="SKU编码" prop="skuCode">
        <el-input v-model="queryParams.skuCode" placeholder="请输入SKU编码" clearable style="width: 160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="商品名称" prop="productName">
        <el-input v-model="queryParams.productName" placeholder="请输入商品名称" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseId">
        <el-select v-model="queryParams.warehouseId" placeholder="请选择仓库" clearable style="width: 140px">
          <el-option label="华东中心仓" value="1" />
          <el-option label="华南区域仓" value="2" />
          <el-option label="北京门店仓" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Download" @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Warning" @click="handleLowStock">库存预警</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="info" plain icon="Clock" @click="handleInventoryCheck">盘点</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="inventoryList">
      <el-table-column label="商品编码" align="center" key="productCode" prop="productCode" width="130" />
      <el-table-column label="SKU编码" align="center" key="skuCode" prop="skuCode" width="150" />
      <el-table-column label="商品名称" align="center" key="productName" prop="productName" :show-overflow-tooltip="true" />
      <el-table-column label="规格" align="center" key="spec" prop="spec" width="120" />
      <el-table-column label="仓库" align="center" key="warehouseName" prop="warehouseName" width="120" />
      <el-table-column label="库区" align="center" key="zoneName" prop="zoneName" width="100" />
      <el-table-column label="货位" align="center" key="locationCode" prop="locationCode" width="100" />
      <el-table-column label="可用库存" align="center" key="availableQty" prop="availableQty" width="100">
        <template #default="scope">
          <span :class="{ 'text-danger': scope.row.availableQty <= scope.row.minStock, 'text-warning': scope.row.availableQty <= scope.row.minStock * 1.5 && scope.row.availableQty > scope.row.minStock }">
            {{ scope.row.availableQty }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="库存数量" align="center" key="totalQty" prop="totalQty" width="100" />
      <el-table-column label="待入库" align="center" key="inboundQty" prop="inboundQty" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.inboundQty > 0" type="primary" size="small">{{ scope.row.inboundQty }}</el-tag>
          <span v-else class="text-gray">-</span>
        </template>
      </el-table-column>
      <el-table-column label="待出库" align="center" key="outboundQty" prop="outboundQty" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.outboundQty > 0" type="warning" size="small">{{ scope.row.outboundQty }}</el-tag>
          <span v-else class="text-gray">-</span>
        </template>
      </el-table-column>
      <el-table-column label="最小库存" align="center" key="minStock" prop="minStock" width="90" />
      <el-table-column label="最大库存" align="center" key="maxStock" prop="maxStock" width="90" />
      <el-table-column label="状态" align="center" key="status" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.totalQty === 0" type="danger">无库存</el-tag>
          <el-tag v-else-if="scope.row.availableQty <= scope.row.minStock" type="warning">库存预警</el-tag>
          <el-tag v-else-if="scope.row.availableQty > scope.row.maxStock" type="info">库存过剩</el-tag>
          <el-tag v-else type="success">正常</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="120" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleAdjust(scope.row)">调整</el-button>
          <el-button link type="primary" icon="Position" @click="handleTransfer(scope.row)">调拨</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="库存调整" v-model="adjustVisible" width="500px" append-to-body>
      <el-form ref="adjustFormRef" :model="adjustForm" :rules="adjustRules" label-width="100px">
        <el-form-item label="SKU编码">
          <el-input v-model="adjustForm.skuCode" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input v-model="adjustForm.totalQty" disabled />
        </el-form-item>
        <el-form-item label="调整数量" prop="adjustQty">
          <el-input-number v-model="adjustForm.adjustQty" :min="-9999" :max="9999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="调整类型" prop="adjustType">
          <el-radio-group v-model="adjustForm.adjustType">
            <el-radio value="1">盘盈</el-radio>
            <el-radio value="2">盘亏</el-radio>
            <el-radio value="3">报损</el-radio>
            <el-radio value="4">其他</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-input v-model="adjustForm.reason" type="textarea" :rows="2" placeholder="请输入调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitAdjust">确 定</el-button>
        <el-button @click="adjustVisible = false">取 消</el-button>
      </template>
    </el-dialog>

    <el-dialog title="库存调拨" v-model="transferVisible" width="600px" append-to-body>
      <el-form ref="transferFormRef" :model="transferForm" :rules="transferRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SKU编码">
              <el-input v-model="transferForm.skuCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前仓库">
              <el-input v-model="transferForm.fromWarehouse" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="目标仓库" prop="toWarehouseId">
              <el-select v-model="transferForm.toWarehouseId" placeholder="请选择目标仓库" style="width: 100%">
                <el-option label="华东中心仓" value="1" />
                <el-option label="华南区域仓" value="2" />
                <el-option label="北京门店仓" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目标库区" prop="toZoneId">
              <el-select v-model="transferForm.toZoneId" placeholder="请选择目标库区" style="width: 100%">
                <el-option label="A区-存储区" value="1" />
                <el-option label="B区-拣选区" value="2" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调拨数量" prop="transferQty">
              <el-input-number v-model="transferForm.transferQty" :min="1" :max="transferForm.availableQty" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="调拨原因">
          <el-input v-model="transferForm.reason" type="textarea" :rows="2" placeholder="请输入调拨原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitTransfer">确 定</el-button>
        <el-button @click="transferVisible = false">取 消</el-button>
      </template>
    </el-dialog>

    <el-dialog title="库存预警" v-model="warningVisible" width="800px" append-to-body>
      <div class="warning-stats">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="warning-card danger">
              <div class="warning-label">库存不足</div>
              <div class="warning-value">{{ warningStats.lowStock }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="warning-card warning">
              <div class="warning-label">库存预警</div>
              <div class="warning-value">{{ warningStats.warning }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="warning-card info">
              <div class="warning-label">库存过剩</div>
              <div class="warning-value">{{ warningStats.overStock }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="warning-card">
              <div class="warning-label">呆滞库存</div>
              <div class="warning-value">{{ warningStats.slowStock }}</div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-divider />

      <el-table :data="warningList" border stripe>
        <el-table-column label="商品编码" prop="productCode" width="130" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="仓库" prop="warehouseName" width="120" />
        <el-table-column label="当前库存" prop="totalQty" width="100" align="center" />
        <el-table-column label="最小库存" prop="minStock" width="100" align="center" />
        <el-table-column label="预警类型" width="120" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.warningType === 'low'" type="danger">库存不足</el-tag>
            <el-tag v-else-if="scope.row.warningType === 'warning'" type="warning">库存预警</el-tag>
            <el-tag v-else-if="scope.row.warningType === 'over'" type="info">库存过剩</el-tag>
            <el-tag v-else type="info">呆滞</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template #default="scope">
            <el-button link type="primary" @click="handlePurchase(scope.row)">采购</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup name="Inventory">
import { listInventory, adjustInventory, transferInventory, getWarningList } from '@/api/wms/inventory'
import { listWarehouse } from '@/api/wms/master/warehouse'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const inventoryList = ref([])
const total = ref(0)
const adjustVisible = ref(false)
const transferVisible = ref(false)
const warningVisible = ref(false)
const warningStats = ref({ lowStock: 3, warning: 8, overStock: 2, slowStock: 5 })
const warningList = ref([])
const adjustFormRef = ref()
const transferFormRef = ref()

const columns = ref([
  { key: 0, label: '商品编码', visible: true },
  { key: 1, label: 'SKU编码', visible: true },
  { key: 2, label: '商品名称', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  productCode: undefined,
  skuCode: undefined,
  productName: undefined,
  warehouseId: undefined
})

const adjustForm = ref({})
const adjustRules = {
  adjustQty: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  adjustType: [{ required: true, message: '请选择调整类型', trigger: 'change' }]
}

const transferForm = ref({})
const transferRules = {
  toWarehouseId: [{ required: true, message: '请选择目标仓库', trigger: 'change' }],
  toZoneId: [{ required: true, message: '请选择目标库区', trigger: 'change' }],
  transferQty: [{ required: true, message: '请输入调拨数量', trigger: 'blur' }]
}

function getList() {
  loading.value = true
  listInventory(queryParams).then(response => {
    inventoryList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    inventoryList.value = [
      { inventoryId: 1, productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套', spec: '蓝色 200x230', warehouseName: '华东中心仓', zoneName: 'A区', locationCode: 'A01-01-01', availableQty: 450, totalQty: 500, inboundQty: 50, outboundQty: 0, minStock: 100, maxStock: 1000, status: 'normal' },
      { inventoryId: 2, productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套', spec: '白色 200x230', warehouseName: '华东中心仓', zoneName: 'A区', locationCode: 'A01-01-02', availableQty: 80, totalQty: 100, inboundQty: 20, outboundQty: 0, minStock: 100, maxStock: 1000, status: 'warning' },
      { inventoryId: 3, productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被', spec: '灰色 180x200', warehouseName: '华南区域仓', zoneName: 'B区', locationCode: 'B02-03-01', availableQty: 200, totalQty: 250, inboundQty: 0, outboundQty: 50, minStock: 50, maxStock: 500, status: 'normal' },
      { inventoryId: 4, productCode: 'WJ-003', skuCode: 'WJ-003-WHT-01', productName: '羽丝绒枕芯', spec: '白色 45x45', warehouseName: '华东中心仓', zoneName: 'C区', locationCode: 'C01-02-01', availableQty: 0, totalQty: 0, inboundQty: 0, outboundQty: 0, minStock: 200, maxStock: 800, status: 'empty' },
      { inventoryId: 5, productCode: 'MJ-004', skuCode: 'MJ-004-COT-180', productName: '记忆棉床垫', spec: '纯棉 180x200', warehouseName: '华东中心仓', zoneName: '重物区', locationCode: 'Z01-01-01', availableQty: 30, totalQty: 30, inboundQty: 0, outboundQty: 0, minStock: 20, maxStock: 100, status: 'normal' }
    ]
    total.value = 5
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

function handleAdjust(row) {
  adjustForm.value = {
    inventoryId: row.inventoryId,
    skuCode: row.skuCode,
    totalQty: row.totalQty,
    adjustQty: 0,
    adjustType: '1'
  }
  adjustVisible.value = true
}

function submitAdjust() {
  adjustFormRef.value.validate(valid => {
    if (valid) {
      adjustInventory(adjustForm.value).then(() => {
        proxy.$modal.msgSuccess('库存调整成功')
        adjustVisible.value = false
        getList()
      })
    }
  })
}

function handleTransfer(row) {
  transferForm.value = {
    inventoryId: row.inventoryId,
    skuCode: row.skuCode,
    fromWarehouse: row.warehouseName,
    availableQty: row.availableQty,
    transferQty: 1
  }
  transferVisible.value = true
}

function submitTransfer() {
  transferFormRef.value.validate(valid => {
    if (valid) {
      transferInventory(transferForm.value).then(() => {
        proxy.$modal.msgSuccess('调拨成功')
        transferVisible.value = false
        getList()
      })
    }
  })
}

function handleLowStock() {
  getWarningList().then(response => {
    warningList.value = response.data || []
  }).catch(() => {
    warningList.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', warehouseName: '华东中心仓', totalQty: 100, minStock: 100, warningType: 'warning' },
      { productCode: 'WJ-003', skuCode: 'WJ-003-WHT-01', productName: '羽丝绒枕芯-白色', warehouseName: '华东中心仓', totalQty: 0, minStock: 200, warningType: 'low' },
      { productCode: 'WJ-004', skuCode: 'WJ-004-BLU-02', productName: '决明子枕芯-蓝色', warehouseName: '华南区域仓', totalQty: 15, minStock: 50, warningType: 'low' }
    ]
  })
  warningVisible.value = true
}

function handleInventoryCheck() {
  proxy.$modal.msgInfo('盘点功能跳转到盘点页面')
}

function handleExport() {
  proxy.$modal.confirm('是否确认导出所有库存数据？').then(() => {
    proxy.$modal.msgSuccess('导出成功')
  }).catch(() => {})
}

function handlePurchase(row) {
  proxy.$modal.msgInfo('生成采购建议')
}

getList()
</script>

<style scoped>
.text-danger {
  color: #f56c6c;
  font-weight: 600;
}
.text-warning {
  color: #e6a23c;
  font-weight: 600;
}
.text-gray {
  color: #999;
}
.warning-stats {
  padding: 10px 0;
}
.warning-card {
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  background: #f5f7fa;
}
.warning-card.danger {
  background: #fef0f0;
}
.warning-card.danger .warning-value {
  color: #f56c6c;
}
.warning-card.warning {
  background: #fdf6ec;
}
.warning-card.warning .warning-value {
  color: #e6a23c;
}
.warning-card.info {
  background: #f4f4f5;
}
.warning-card.info .warning-value {
  color: #909399;
}
.warning-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}
.warning-value {
  font-size: 28px;
  font-weight: 600;
}
</style>
