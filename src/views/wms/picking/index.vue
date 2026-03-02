<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="波次号" prop="waveNo">
        <el-input v-model="queryParams.waveNo" placeholder="请输入波次号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="波次状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待执行" value="0" />
          <el-option label="拣货中" value="1" />
          <el-option label="已完成" value="2" />
          <el-option label="已取消" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleGenerateWave">生成波次</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="VideoPlay" @click="handleStartPick">开始拣货</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Finished" @click="handleCompletePick">完成拣货</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="waveList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="波次号" align="center" key="waveNo" prop="waveNo" width="150" />
      <el-table-column label="波次策略" align="center" key="waveStrategy" prop="waveStrategy" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.waveStrategy === '1'" type="primary">按订单</el-tag>
          <el-tag v-else-if="scope.row.waveStrategy === '2'" type="success">按快递</el-tag>
          <el-tag v-else-if="scope.row.waveStrategy === '3'" type="warning">按区域</el-tag>
          <el-tag v-else type="info">按商品聚合</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="订单数" align="center" key="orderCount" prop="orderCount" width="90" />
      <el-table-column label="商品数" align="center" key="skuCount" prop="skuCount" width="90" />
      <el-table-column label="总数量" align="center" key="totalQty" prop="totalQty" width="90" />
      <el-table-column label="已拣货" align="center" key="pickedQty" prop="pickedQty" width="90">
        <template #default="scope">
          <span class="text-success">{{ scope.row.pickedQty }}</span>
        </template>
      </el-table-column>
      <el-table-column label="进度" align="center" width="120">
        <template #default="scope">
          <el-progress :percentage="scope.row.progress" :status="scope.row.progress === 100 ? 'success' : ''" />
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待执行</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">拣货中</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="拣货员" align="center" key="picker" prop="picker" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handlePicking(scope.row)" v-if="scope.row.status !== '2'">拣货</el-button>
          <el-button link type="primary" icon="List" @click="handleSorting(scope.row)">播种</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="波次详情" v-model="detailVisible" width="1000px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="波次号">{{ currentRow.waveNo }}</el-descriptions-item>
        <el-descriptions-item label="波次策略">
          <el-tag v-if="currentRow.waveStrategy === '1'" type="primary">按订单</el-tag>
          <el-tag v-else-if="currentRow.waveStrategy === '2'" type="success">按快递</el-tag>
          <el-tag v-else-if="currentRow.waveStrategy === '3'" type="warning">按区域</el-tag>
          <el-tag v-else type="info">按商品聚合</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="订单数">{{ currentRow.orderCount }}</el-descriptions-item>
        <el-descriptions-item label="商品数">{{ currentRow.skuCount }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ currentRow.totalQty }}</el-descriptions-item>
        <el-descriptions-item label="拣货员">{{ currentRow.picker }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentRow.createTime }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">订单列表</el-divider>

      <el-table :data="orderList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="出库单号" prop="outboundNo" width="160" />
        <el-table-column label="客户" prop="customerName" :show-overflow-tooltip="true" />
        <el-table-column label="快递" prop="express" width="100" />
        <el-table-column label="商品数" prop="skuCount" width="90" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === '2'" type="success">已完成</el-tag>
            <el-tag v-else-if="scope.row.status === '1'" type="warning">拣货中</el-tag>
            <el-tag v-else type="info">待拣货</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog title="拣货作业" v-model="pickingVisible" width="1000px" append-to-body>
      <div class="picking-header">
        <el-descriptions :column="4" border size="small">
          <el-descriptions-item label="波次号">{{ currentPick.waveNo }}</el-descriptions-item>
          <el-descriptions-item label="待拣订单">{{ currentPick.orderCount }}单</el-descriptions-item>
          <el-descriptions-item label="待拣商品">{{ currentPick.skuCount }}种</el-descriptions-item>
          <el-descriptions-item label="总数量">{{ currentPick.totalQty }}件</el-descriptions-item>
        </el-descriptions>
      </div>

      <el-tabs v-model="pickingTab">
        <el-tab-pane label="按商品拣货" name="bySku">
          <el-table :data="pickTasks" border stripe>
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="商品编码" prop="productCode" width="120" />
            <el-table-column label="SKU编码" prop="skuCode" width="150" />
            <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
            <el-table-column label="库区" prop="zoneName" width="100" />
            <el-table-column label="货位" prop="locationCode" width="100" />
            <el-table-column label="待拣数量" prop="pickQty" width="90" align="center">
              <template #default="scope">
                <el-tag type="primary">{{ scope.row.pickQty }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="已拣数量" prop="pickedQty" width="90" align="center">
              <template #default="scope">
                <span class="text-success">{{ scope.row.pickedQty }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handlePickItem(scope.row)">拣货</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="按订单拣货" name="byOrder">
          <el-table :data="orderPickList" border stripe>
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column label="出库单号" prop="outboundNo" width="160" />
            <el-table-column label="客户" prop="customerName" :show-overflow-tooltip="true" />
            <el-table-column label="商品数" prop="skuCount" width="90" align="center" />
            <el-table-column label="状态" width="100" align="center">
              <template #default="scope">
                <el-tag v-if="scope.row.status === '2'" type="success">已完成</el-tag>
                <el-tag v-else type="warning">进行中</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handlePickOrder(scope.row)">拣货</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <el-dialog title="播种作业" v-model="sortingVisible" width="900px" append-to-body>
      <div class="sorting-header">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="波次号">{{ currentSort.waveNo }}</el-descriptions-item>
          <el-descriptions-item label="订单数">{{ currentSort.orderCount }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag type="warning">播种中</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider content-position="left">播种墙</el-divider>

      <div class="sorting-wall">
        <el-row :gutter="15">
          <el-col :span="6" v-for="(item, index) in sortingOrders" :key="index">
            <div class="sorting-bin" :class="{ completed: item.status === '2', active: item.status === '1' }">
              <div class="bin-header">
                <span class="bin-no">{{ item.outboundNo }}</span>
                <el-tag size="small" v-if="item.status === '2'" type="success">完成</el-tag>
                <el-tag size="small" v-else type="warning">待播种</el-tag>
              </div>
              <div class="bin-customer">{{ item.customerName }}</div>
              <div class="bin-express">{{ item.express }}</div>
              <div class="bin-progress">
                <span>{{ item.current }}/{{ item.total }}</span>
              </div>
              <el-button type="primary" size="small" @click="handleSortItem(item)" :disabled="item.status === '2'">播种</el-button>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-dialog>

    <el-dialog title="商品拣货" v-model="pickItemVisible" width="500px" append-to-body>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="商品">{{ currentPickItem.productName }}</el-descriptions-item>
        <el-descriptions-item label="SKU">{{ currentPickItem.skuCode }}</el-descriptions-item>
        <el-descriptions-item label="库区">{{ currentPickItem.zoneName }}</el-descriptions-item>
        <el-descriptions-item label="货位">{{ currentPickItem.locationCode }}</el-descriptions-item>
        <el-descriptions-item label="待拣数量">{{ currentPickItem.pickQty }}</el-descriptions-item>
      </el-descriptions>
      <el-form label-width="100px" style="margin-top: 20px">
        <el-form-item label="拣货数量">
          <el-input-number v-model="pickQty" :min="1" :max="currentPickItem.pickQty" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="pickRemark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="confirmPick">确 定</el-button>
        <el-button @click="pickItemVisible = false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Picking">
import { listWave, getWave, createWave, releaseWave, completeWave, getWaveOrders, getWavePickTasks, submitPickResult, getSortingOrders, submitSortResult } from '@/api/wms/picking'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const waveList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const pickingVisible = ref(false)
const sortingVisible = ref(false)
const pickItemVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const orderList = ref([])
const currentPick = ref({})
const pickingTab = ref('bySku')
const pickTasks = ref([])
const orderPickList = ref([])
const currentSort = ref({})
const sortingOrders = ref([])
const currentPickItem = ref({})
const pickQty = ref(1)
const pickRemark = ref('')

const columns = ref([
  { key: 0, label: '波次号', visible: true },
  { key: 1, label: '波次策略', visible: true },
  { key: 2, label: '订单数', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  waveNo: undefined,
  status: undefined
})

function getList() {
  loading.value = true
  listWave(queryParams).then(response => {
    waveList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    waveList.value = [
      { waveId: 1, waveNo: 'WC2026022701', waveStrategy: '2', orderCount: 15, skuCount: 28, totalQty: 156, pickedQty: 156, progress: 100, status: '2', picker: '张三', createTime: '2026-02-27 08:00:00' },
      { waveId: 2, waveNo: 'WC2026022702', waveStrategy: '1', orderCount: 8, skuCount: 15, totalQty: 85, pickedQty: 42, progress: 49, status: '1', picker: '李四', createTime: '2026-02-27 10:30:00' },
      { waveId: 3, waveNo: 'WC2026022601', waveStrategy: '2', orderCount: 20, skuCount: 35, totalQty: 220, pickedQty: 220, progress: 100, status: '2', picker: '张三', createTime: '2026-02-26 14:00:00' }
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

function handleGenerateWave() {
  proxy.$modal.msgInfo('波次生成功能')
}

function handleDetail(row) {
  currentRow.value = row
  const waveId = row.waveId
  getWaveOrders(waveId).then(response => {
    orderList.value = response.data || []
  }).catch(() => {
    orderList.value = [
      { outboundNo: 'CK20260227001', customerName: '家纺专营店', express: '顺丰', skuCount: 8, status: '2' },
      { outboundNo: 'CK20260227002', customerName: '天猫旗舰店', express: '圆通', skuCount: 12, status: '2' },
      { outboundNo: 'CK20260227003', customerName: '京东旗舰店', express: '中通', skuCount: 8, status: '2' }
    ]
  })
  detailVisible.value = true
}

function handlePicking(row) {
  currentPick.value = {
    waveNo: row.waveNo,
    orderCount: row.orderCount,
    skuCount: row.skuCount,
    totalQty: row.totalQty
  }
  const waveId = row.waveId
  getWavePickTasks(waveId).then(response => {
    pickTasks.value = response.data || []
    orderPickList.value = response.orders || []
  }).catch(() => {
    pickTasks.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', zoneName: 'A区', locationCode: 'A01-01-01', pickQty: 10, pickedQty: 5 },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', zoneName: 'A区', locationCode: 'A01-01-02', pickQty: 8, pickedQty: 8 },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', zoneName: 'B区', locationCode: 'B02-03-01', pickQty: 5, pickedQty: 0 }
    ]
    orderPickList.value = [
      { outboundNo: 'CK20260227001', customerName: '家纺专营店', skuCount: 8, status: '1' },
      { outboundNo: 'CK20260227002', customerName: '天猫旗舰店', skuCount: 12, status: '0' }
    ]
  })
  pickingVisible.value = true
}

function handlePickItem(row) {
  currentPickItem.value = row
  pickQty.value = row.pickQty - row.pickedQty
  pickRemark.value = ''
  pickItemVisible.value = true
}

function handlePickOrder(row) {
  proxy.$modal.msgInfo('按订单拣货: ' + row.outboundNo)
}

function confirmPick() {
  submitPickResult({
    taskId: currentPickItem.value.taskId,
    pickQty: pickQty.value,
    remark: pickRemark.value
  }).then(() => {
    proxy.$modal.msgSuccess('拣货成功')
    pickItemVisible.value = false
  })
}

function handleStartPick(row) {
  const waveId = row.waveId
  proxy.$modal.confirm('确认开始拣货？').then(() => {
    releaseWave(waveId).then(() => {
      proxy.$modal.msgSuccess('开始拣货成功')
      getList()
    })
  }).catch(() => {})
}

function handleCompletePick(row) {
  const waveId = row.waveId
  proxy.$modal.confirm('确认完成拣货？').then(() => {
    completeWave(waveId).then(() => {
      proxy.$modal.msgSuccess('拣货已完成')
      getList()
    })
  }).catch(() => {})
}

function handleSorting(row) {
  currentSort.value = {
    waveNo: row.waveNo,
    orderCount: row.orderCount
  }
  const waveId = row.waveId
  getSortingOrders(waveId).then(response => {
    sortingOrders.value = response.data || []
  }).catch(() => {
    sortingOrders.value = [
      { outboundNo: 'CK20260227001', customerName: '家纺专营店', express: '顺丰', current: 5, total: 5, status: '1' },
      { outboundNo: 'CK20260227002', customerName: '天猫旗舰店', express: '圆通', current: 0, total: 8, status: '0' },
      { outboundNo: 'CK20260227003', customerName: '京东旗舰店', express: '中通', current: 0, total: 6, status: '0' },
      { outboundNo: 'CK20260227004', customerName: '拼多多店', express: '韵达', current: 0, total: 4, status: '0' }
    ]
  })
  sortingVisible.value = true
}

function handleSortItem(item) {
  submitSortResult({
    orderId: item.orderId,
    sorted: true
  }).then(() => {
    proxy.$modal.msgSuccess('播种成功: ' + item.outboundNo)
  })
}

const multiple = ref(true)

getList()
</script>

<style scoped>
.text-success {
  color: #67c23a;
  font-weight: 600;
}
.picking-header, .sorting-header {
  margin-bottom: 15px;
}
.sorting-wall {
  padding: 10px;
}
.sorting-bin {
  background: #f5f7fa;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 15px;
  text-align: center;
  transition: all 0.3s;
}
.sorting-bin.active {
  border-color: #409eff;
  background: #ecf5ff;
}
.sorting-bin.completed {
  border-color: #67c23a;
  background: #f0f9eb;
}
.bin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.bin-no {
  font-weight: 600;
  font-size: 14px;
}
.bin-customer {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}
.bin-express {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}
.bin-progress {
  font-size: 14px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 10px;
}
</style>
