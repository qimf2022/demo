<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="打包单号" prop="packNo">
        <el-input v-model="queryParams.packNo" placeholder="请输入打包单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="出库单号" prop="outboundNo">
        <el-input v-model="queryParams.outboundNo" placeholder="请输入出库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="打包状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待打包" value="0" />
          <el-option label="打包中" value="1" />
          <el-option label="已完成" value="2" />
          <el-option label="异常" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="打包日期">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="success" plain icon="VideoPlay" @click="handleStartPack">开始打包</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Finished" @click="handleCompletePack">完成打包</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="packList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="打包单号" align="center" key="packNo" prop="packNo" width="160" />
      <el-table-column label="出库单号" align="center" key="outboundNo" prop="outboundNo" width="160" />
      <el-table-column label="客户" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" />
      <el-table-column label="快递" align="center" key="express" prop="express" width="100" />
      <el-table-column label="商品数量" align="center" key="totalQty" prop="totalQty" width="100" />
      <el-table-column label="包裹重量" align="center" key="weight" prop="weight" width="100">
        <template #default="scope">
          <span>{{ scope.row.weight }}kg</span>
        </template>
      </el-table-column>
      <el-table-column label="包装类型" align="center" key="packType" prop="packType" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.packType === '1'" type="primary">纸箱</el-tag>
          <el-tag v-else-if="scope.row.packType === '2'" type="warning">塑料袋</el-tag>
          <el-tag v-else type="info">真空包</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待打包</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">打包中</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">异常</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="打包员" align="center" key="packer" prop="packer" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handlePack(scope.row)" v-if="scope.row.status !== '2'">打包</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="打包详情" v-model="detailVisible" width="900px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="打包单号">{{ currentRow.packNo }}</el-descriptions-item>
        <el-descriptions-item label="出库单号">{{ currentRow.outboundNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentRow.customerName }}</el-descriptions-item>
        <el-descriptions-item label="快递">{{ currentRow.express }}</el-descriptions-item>
        <el-descriptions-item label="打包员">{{ currentRow.packer }}</el-descriptions-item>
        <el-descriptions-item label="包裹重量">{{ currentRow.weight }}kg</el-descriptions-item>
        <el-descriptions-item label="包装类型">
          <el-tag v-if="currentRow.packType === '1'" type="primary">纸箱</el-tag>
          <el-tag v-else-if="currentRow.packType === '2'" type="warning">塑料袋</el-tag>
          <el-tag v-else type="info">真空包</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ currentRow.completeTime }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">打包明细</el-divider>

      <el-table :data="detailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="规格" prop="spec" width="120" />
        <el-table-column label="数量" prop="qty" width="80" align="center" />
        <el-table-column label="包装要求" prop="packRequire" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.packRequire === '1'" size="small">防潮</el-tag>
            <el-tag v-else-if="scope.row.packRequire === '2'" size="small">防压</el-tag>
            <el-tag v-else-if="scope.row.packRequire === '3'" size="small">真空</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog title="打包作业" v-model="packVisible" width="800px" append-to-body>
      <div class="pack-header">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="出库单号">{{ currentPack.outboundNo }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ currentPack.customerName }}</el-descriptions-item>
          <el-descriptions-item label="快递">{{ currentPack.express }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider content-position="left">待打包商品</el-divider>

      <el-table :data="packItems" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="规格" prop="spec" width="120" />
        <el-table-column label="数量" prop="qty" width="80" align="center" />
        <el-table-column label="已打包" prop="packedQty" width="80" align="center">
          <template #default="scope">
            <span class="text-success">{{ scope.row.packedQty }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.qty === scope.row.packedQty" type="success">完成</el-tag>
            <el-tag v-else type="warning">待打包</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-divider content-position="left">打包信息</el-divider>

      <el-form :model="packForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包装类型">
              <el-radio-group v-model="packForm.packType">
                <el-radio value="1">纸箱</el-radio>
                <el-radio value="2">塑料袋</el-radio>
                <el-radio value="3">真空包</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包裹重量">
              <el-input-number v-model="packForm.weight" :min="0.1" :max="50" :precision="2" :step="0.1" />
              <span style="margin-left: 10px">kg</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="纸箱规格">
              <el-select v-model="packForm.boxSize" placeholder="请选择" style="width: 100%">
                <el-option label="小箱 (20x15x10)" value="S" />
                <el-option label="中箱 (30x20x15)" value="M" />
                <el-option label="大箱 (40x30x20)" value="L" />
                <el-option label="特大箱 (50x40x30)" value="XL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="填充物">
              <el-checkbox-group v-model="packForm.fillings">
                <el-checkbox label="气泡膜">气泡膜</el-checkbox>
                <el-checkbox label="泡沫">泡沫</el-checkbox>
                <el-checkbox label="纸垫">纸垫</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="家纺特殊处理">
              <el-checkbox-group v-model="packForm.specialHandle">
                <el-checkbox label="1">真空压缩 (被芯/枕芯)</el-checkbox>
                <el-checkbox label="2">防潮处理 (真丝类)</el-checkbox>
                <el-checkbox label="3">防压标识 (床垫类)</el-checkbox>
                <el-checkbox label="4">独立包装 (四件套)</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="packForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button type="primary" @click="submitPack">确 定</el-button>
        <el-button @click="packVisible = false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Pack">
import { listPack, getPack, addPack, updatePack, completePack, getPackDetails, submitPackResult } from '@/api/wms/pack'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const packList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const packVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const detailList = ref([])
const currentPack = ref({})
const packItems = ref([])
const packForm = ref({})

const columns = ref([
  { key: 0, label: '打包单号', visible: true },
  { key: 1, label: '出库单号', visible: true },
  { key: 2, label: '客户', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  packNo: undefined,
  outboundNo: undefined,
  status: undefined
})

function getList() {
  loading.value = true
  listPack(queryParams).then(response => {
    packList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    packList.value = [
      { packId: 1, packNo: 'DB20260227001', outboundNo: 'CK20260226002', customerName: 'XXX批发商行', express: '中通', totalQty: 120, weight: 25.5, packType: '1', status: '2', packer: '李四', createTime: '2026-02-26 17:00:00', completeTime: '2026-02-26 18:30:00' },
      { packId: 2, packNo: 'DB20260227002', outboundNo: 'CK20260227001', customerName: '家纺专营店', express: '顺丰', totalQty: 56, weight: 8.2, packType: '2', status: '1', packer: '王五', createTime: '2026-02-27 11:00:00' },
      { packId: 3, packNo: 'DB20260227003', outboundNo: 'CK20260227002', customerName: '天猫旗舰店', express: '圆通', totalQty: 85, weight: 15.8, packType: '3', status: '0', packer: '', createTime: '2026-02-27 14:00:00' }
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
  multiple.value = !selection.length
}

function handleDetail(row) {
  currentRow.value = row
  const packId = row.packId
  getPackDetails(packId).then(response => {
    detailList.value = response.data || []
  }).catch(() => {
    detailList.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', spec: '蓝色 200x230', qty: 10, packRequire: '4' },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', spec: '白色 200x230', qty: 8, packRequire: '4' },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', spec: '灰色 180x200', qty: 5, packRequire: '1' }
    ]
  })
  detailVisible.value = true
}

function handlePack(row) {
  currentPack.value = {
    outboundNo: row.outboundNo,
    customerName: row.customerName,
    express: row.express
  }
  const packId = row.packId
  getPackDetails(packId).then(response => {
    packItems.value = response.data || []
  }).catch(() => {
    packItems.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', spec: '蓝色 200x230', qty: 10, packedQty: 10 },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', spec: '白色 200x230', qty: 8, packedQty: 8 },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', spec: '灰色 180x200', qty: 5, packedQty: 0 }
    ]
  })
  packForm.value = { packType: '1', weight: 0, boxSize: 'M', fillings: [], specialHandle: [], remark: '' }
  packVisible.value = true
}

function submitPack() {
  submitPackResult({
    packId: currentPack.value.packId,
    ...packForm.value
  }).then(() => {
    proxy.$modal.msgSuccess('打包成功')
    packVisible.value = false
    getList()
  })
}

function handleStartPack(row) {
  const packId = row.packId
  proxy.$modal.confirm('确认开始打包？').then(() => {
    updatePack({ packId, status: '1' }).then(() => {
      proxy.$modal.msgSuccess('开始打包成功')
      getList()
    })
  }).catch(() => {})
}

function handleCompletePack(row) {
  const packId = row.packId
  proxy.$modal.confirm('确认完成打包？').then(() => {
    completePack(packId).then(() => {
      proxy.$modal.msgSuccess('打包已完成')
      getList()
    })
  }).catch(() => {})
}

const multiple = ref(true)

getList()
</script>

<style scoped>
.text-success {
  color: #67c23a;
  font-weight: 600;
}
.pack-header {
  margin-bottom: 15px;
}
</style>
