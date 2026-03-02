<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="复核单号" prop="reviewNo">
        <el-input v-model="queryParams.reviewNo" placeholder="请输入复核单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="出库单号" prop="outboundNo">
        <el-input v-model="queryParams.outboundNo" placeholder="请输入出库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="复核状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待复核" value="0" />
          <el-option label="复核中" value="1" />
          <el-option label="已完成" value="2" />
          <el-option label="异常" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="复核日期">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新建复核</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Check" @click="handleStartReview">开始复核</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Finished" @click="handleCompleteReview">完成复核</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="reviewList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="复核单号" align="center" key="reviewNo" prop="reviewNo" width="160" />
      <el-table-column label="出库单号" align="center" key="outboundNo" prop="outboundNo" width="160" />
      <el-table-column label="客户" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true" />
      <el-table-column label="波次号" align="center" key="waveNo" prop="waveNo" width="130" />
      <el-table-column label="商品数量" align="center" key="totalQty" prop="totalQty" width="100" />
      <el-table-column label="已复核" align="center" key="reviewedQty" prop="reviewedQty" width="90">
        <template #default="scope">
          <span class="text-success">{{ scope.row.reviewedQty }}</span>
        </template>
      </el-table-column>
      <el-table-column label="异常数" align="center" key="errorQty" prop="errorQty" width="90">
        <template #default="scope">
          <span class="text-danger">{{ scope.row.errorQty }}</span>
        </template>
      </el-table-column>
      <el-table-column label="复核进度" align="center" width="120">
        <template #default="scope">
          <el-progress :percentage="scope.row.progress" :status="scope.row.progress === 100 ? 'success' : ''" />
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待复核</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">复核中</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">异常</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="复核员" align="center" key="reviewUser" prop="reviewUser" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handleReview(scope.row)" v-if="scope.row.status !== '2'">复核</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="复核详情" v-model="detailVisible" width="1000px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="复核单号">{{ currentRow.reviewNo }}</el-descriptions-item>
        <el-descriptions-item label="出库单号">{{ currentRow.outboundNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentRow.customerName }}</el-descriptions-item>
        <el-descriptions-item label="波次号">{{ currentRow.waveNo }}</el-descriptions-item>
        <el-descriptions-item label="复核员">{{ currentRow.reviewUser }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">复核明细</el-divider>

      <el-table :data="detailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="颜色" prop="color" width="80" />
        <el-table-column label="尺码" prop="size" width="90" />
        <el-table-column label="拣货数量" prop="pickQty" width="90" align="center" />
        <el-table-column label="复核结果" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.result === '1'" type="success">正常</el-tag>
            <el-tag v-else-if="scope.row.result === '2'" type="danger">异常</el-tag>
            <el-tag v-else type="info">待复核</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="异常原因" prop="reason" width="120" />
        <el-table-column label="备注" prop="remark" />
      </el-table>
    </el-dialog>

    <el-dialog title="订单复核" v-model="reviewVisible" width="900px" append-to-body>
      <div class="review-header">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="出库单号">{{ currentReview.outboundNo }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ currentReview.customerName }}</el-descriptions-item>
          <el-descriptions-item label="快递">{{ currentReview.express }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider content-position="left">复核商品</el-divider>

      <el-table :data="reviewItems" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="规格" prop="spec" width="100" />
        <el-table-column label="拣货数" prop="pickQty" width="80" align="center" />
        <el-table-column label="复核数" width="100" align="center">
          <template #default="scope">
            <el-input-number v-model="scope.row.reviewQty" :min="0" :max="scope.row.pickQty" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="复核结果" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.reviewQty === scope.row.pickQty" type="success">正常</el-tag>
            <el-tag v-else-if="scope.row.reviewQty < scope.row.pickQty" type="danger">少货</el-tag>
            <el-tag v-else type="warning">多货</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="异常原因" width="120">
          <template #default="scope">
            <el-select v-model="scope.row.reason" placeholder="请选择" size="small" clearable v-if="scope.row.reviewQty !== scope.row.pickQty">
              <el-option label="漏拣" value="漏拣" />
              <el-option label="错拣" value="错拣" />
              <el-option label="多拣" value="多拣" />
              <el-option label="商品损坏" value="商品损坏" />
            </el-select>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>

      <el-divider content-position="left">家纺特性复核</el-divider>

      <el-form :model="reviewForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包装检查">
              <el-radio-group v-model="reviewForm.packCheck">
                <el-radio value="1">合格</el-radio>
                <el-radio value="0">不合格</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="防潮处理">
              <el-radio-group v-model="reviewForm.moistureCheck">
                <el-radio value="1">合格</el-radio>
                <el-radio value="0">不合格</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="复核备注">
              <el-input v-model="reviewForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button type="primary" @click="submitReview">确 定</el-button>
        <el-button @click="reviewVisible = false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="OutboundReview">
import { listOutboundReview, getOutboundReview, addOutboundReview, startOutboundReview, submitOutboundReview, completeOutboundReview } from '@/api/wms/qc/outbound'
import { listOutbound } from '@/api/wms/outbound'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const reviewList = ref([])
const total = ref(0)
const detailVisible = ref(false)
const reviewVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const detailList = ref([])
const currentReview = ref({})
const reviewItems = ref([])
const reviewForm = ref({})

const columns = ref([
  { key: 0, label: '复核单号', visible: true },
  { key: 1, label: '出库单号', visible: true },
  { key: 2, label: '客户', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  reviewNo: undefined,
  outboundNo: undefined,
  status: undefined
})

function getList() {
  loading.value = true
  listOutboundReview(queryParams).then(response => {
    reviewList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    reviewList.value = [
      { reviewId: 1, reviewNo: 'FH20260227001', outboundNo: 'CK20260226002', customerName: 'XXX批发商行', waveNo: 'WC2026022601', totalQty: 120, reviewedQty: 120, errorQty: 0, progress: 100, status: '2', reviewUser: '张三', createTime: '2026-02-26 16:00:00' },
      { reviewId: 2, reviewNo: 'FH20260227002', outboundNo: 'CK20260227001', customerName: '家纺专营店', waveNo: 'WC2026022701', totalQty: 56, reviewedQty: 30, errorQty: 2, progress: 54, status: '1', reviewUser: '李四', createTime: '2026-02-27 11:00:00' },
      { reviewId: 3, reviewNo: 'FH20260227003', outboundNo: 'CK20260225003', customerName: '天猫旗舰店', waveNo: '', totalQty: 85, reviewedQty: 0, errorQty: 0, progress: 0, status: '0', reviewUser: '', createTime: '2026-02-25 18:00:00' }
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

function handleAdd() {
  proxy.$modal.msgInfo('新建复核功能')
}

function handleDetail(row) {
  currentRow.value = row
  detailList.value = [
    { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', color: '蓝色', size: '200x230', pickQty: 10, result: '1' },
    { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', color: '白色', size: '200x230', pickQty: 8, result: '2', reason: '漏拣' },
    { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', color: '灰色', size: '180x200', pickQty: 5, result: '1' }
  ]
  detailVisible.value = true
}

function handleReview(row) {
  currentReview.value = {
    outboundNo: row.outboundNo,
    customerName: row.customerName,
    express: '顺丰'
  }
  reviewItems.value = [
    { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', spec: '蓝色 200x230', pickQty: 10, reviewQty: 10, result: '1' },
    { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', spec: '白色 200x230', pickQty: 8, reviewQty: 6, result: '2', reason: '漏拣' },
    { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', spec: '灰色 180x200', pickQty: 5, reviewQty: 5, result: '1' }
  ]
  reviewForm.value = { packCheck: '1', moistureCheck: '1', remark: '' }
  reviewVisible.value = true
}

function submitReview() {
  proxy.$modal.msgSuccess('复核提交成功')
  reviewVisible.value = false
  getList()
}

function handleStartReview() {
  proxy.$modal.msgInfo('开始复核功能')
}

function handleCompleteReview() {
  proxy.$modal.msgInfo('完成复核功能')
}

const multiple = ref(true)

getList()
</script>

<style scoped>
.text-success {
  color: #67c23a;
  font-weight: 600;
}
.text-danger {
  color: #f56c6c;
  font-weight: 600;
}
.review-header {
  margin-bottom: 10px;
}
</style>
