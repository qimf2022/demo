<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="90px">
      <el-form-item label="质检单号" prop="qcNo">
        <el-input v-model="queryParams.qcNo" placeholder="请输入质检单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="入库单号" prop="inboundNo">
        <el-input v-model="queryParams.inboundNo" placeholder="请输入入库单号" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="质检状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 130px">
          <el-option label="待质检" value="0" />
          <el-option label="质检中" value="1" />
          <el-option label="已完成" value="2" />
          <el-option label="已取消" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="质检日期">
        <el-date-picker v-model="dateRange" value-format="YYYY-MM-DD" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd">新建质检</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Check" @click="handleStartQc">开始质检</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Finished" @click="handleCompleteQc">完成质检</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="qcList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="质检单号" align="center" key="qcNo" prop="qcNo" width="160" />
      <el-table-column label="入库单号" align="center" key="inboundNo" prop="inboundNo" width="160" />
      <el-table-column label="供应商" align="center" key="supplierName" prop="supplierName" :show-overflow-tooltip="true" />
      <el-table-column label="质检类型" align="center" key="qcType" prop="qcType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.qcType === '1'" type="primary">全检</el-tag>
          <el-tag v-else type="warning">抽检</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="商品数量" align="center" key="totalQty" prop="totalQty" width="100" />
      <el-table-column label="合格数" align="center" key="qualifiedQty" prop="qualifiedQty" width="90">
        <template #default="scope">
          <span class="text-success">{{ scope.row.qualifiedQty }}</span>
        </template>
      </el-table-column>
      <el-table-column label="不合格数" align="center" key="unqualifiedQty" prop="unqualifiedQty" width="90">
        <template #default="scope">
          <span class="text-danger">{{ scope.row.unqualifiedQty }}</span>
        </template>
      </el-table-column>
      <el-table-column label="质检进度" align="center" width="120">
        <template #default="scope">
          <el-progress :percentage="scope.row.progress" :status="scope.row.progress === 100 ? 'success' : ''" />
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === '0'" type="info">待质检</el-tag>
          <el-tag v-else-if="scope.row.status === '1'" type="warning">质检中</el-tag>
          <el-tag v-else-if="scope.row.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="质检员" align="center" key="qcUser" prop="qcUser" width="100" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleDetail(scope.row)">详情</el-button>
          <el-button link type="primary" icon="Edit" @click="handleQc(scope.row)" v-if="scope.row.status !== '2'">质检</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="700px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="入库单号" prop="inboundNo">
              <el-select v-model="form.inboundNo" placeholder="请选择入库单" style="width: 100%" filterable>
                <el-option label="RK20260227001" value="RK20260227001" />
                <el-option label="RK20260226002" value="RK20260226002" />
                <el-option label="TH20260225001" value="TH20260225001" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质检类型" prop="qcType">
              <el-radio-group v-model="form.qcType">
                <el-radio value="1">全检</el-radio>
                <el-radio value="0">抽检</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="质检员" prop="qcUser">
              <el-select v-model="form.qcUser" placeholder="请选择质检员" style="width: 100%">
                <el-option label="王五" value="王五" />
                <el-option label="赵六" value="赵六" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="家纺特性">
              <el-checkbox-group v-model="form.features">
                <el-checkbox label="1">检查面料手感</el-checkbox>
                <el-checkbox label="2">检查缝制工艺</el-checkbox>
                <el-checkbox label="3">检查缩水率</el-checkbox>
              </el-checkbox-group>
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

    <el-dialog title="质检详情" v-model="detailVisible" width="1000px" append-to-body>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="质检单号">{{ currentRow.qcNo }}</el-descriptions-item>
        <el-descriptions-item label="入库单号">{{ currentRow.inboundNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentRow.status === '2'" type="success">已完成</el-tag>
          <el-tag v-else type="warning">进行中</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="质检类型">
          <el-tag v-if="currentRow.qcType === '1'" type="primary">全检</el-tag>
          <el-tag v-else type="warning">抽检</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="质检员">{{ currentRow.qcUser }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ currentRow.completeTime }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">质检明细</el-divider>

      <el-table :data="detailList" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="商品编码" prop="productCode" width="120" />
        <el-table-column label="SKU编码" prop="skuCode" width="150" />
        <el-table-column label="商品名称" prop="productName" :show-overflow-tooltip="true" />
        <el-table-column label="颜色" prop="color" width="80" />
        <el-table-column label="尺码" prop="size" width="90" />
        <el-table-column label="送货数量" prop="deliveryQty" width="90" align="center" />
        <el-table-column label="质检结果" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.result === '1'" type="success">合格</el-tag>
            <el-tag v-else-if="scope.row.result === '2'" type="danger">不合格</el-tag>
            <el-tag v-else type="info">待检</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="不合格原因" prop="reason" width="120" />
        <el-table-column label="备注" prop="remark" />
      </el-table>
    </el-dialog>

    <el-dialog title="商品质检" v-model="qcVisible" width="800px" append-to-body>
      <div class="qc-current-item">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品编码">{{ currentQcItem.productCode }}</el-descriptions-item>
          <el-descriptions-item label="SKU编码">{{ currentQcItem.skuCode }}</el-descriptions-item>
          <el-descriptions-item label="商品名称" :span="2">{{ currentQcItem.productName }}</el-descriptions-item>
          <el-descriptions-item label="颜色">{{ currentQcItem.color }}</el-descriptions-item>
          <el-descriptions-item label="尺码">{{ currentQcItem.size }}</el-descriptions-item>
          <el-descriptions-item label="送货数量">{{ currentQcItem.deliveryQty }}</el-descriptions-item>
          <el-descriptions-item label="已检数量">{{ currentQcItem.checkedQty }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider content-position="left">质检操作</el-divider>

      <el-form :model="qcForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="质检结果">
              <el-radio-group v-model="qcForm.result">
                <el-radio value="1">
                  <span class="text-success">合格</span>
                </el-radio>
                <el-radio value="2">
                  <span class="text-danger">不合格</span>
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质检数量">
              <el-input-number v-model="qcForm.qty" :min="1" :max="currentQcItem.deliveryQty - currentQcItem.checkedQty" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="家纺质检项">
              <el-checkbox-group v-model="qcForm.checkItems">
                <el-checkbox label="面料手感">面料手感</el-checkbox>
                <el-checkbox label="颜色一致性">颜色一致性</el-checkbox>
                <el-checkbox label="缝制工艺">缝制工艺</el-checkbox>
                <el-checkbox label="尺寸偏差">尺寸偏差</el-checkbox>
                <el-checkbox label="瑕疵检查">瑕疵检查</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="不合格原因" v-if="qcForm.result === '2'">
              <el-select v-model="qcForm.reason" placeholder="请选择不合格原因" style="width: 100%">
                <el-option label="面料有瑕疵" value="面料有瑕疵" />
                <el-option label="颜色与订单不符" value="颜色与订单不符" />
                <el-option label="尺寸偏差过大" value="尺寸偏差过大" />
                <el-option label="缝制线头过多" value="缝制线头过多" />
                <el-option label="包装损坏" value="包装损坏" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="qcForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button type="primary" @click="submitQcResult">确 定</el-button>
        <el-button @click="qcVisible = false">取 消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="InboundQc">
import { listInboundQc, getInboundQc, addInboundQc, startInboundQc, submitInboundQcResult, completeInboundQc, getInboundQcDetails } from '@/api/wms/qc/inbound'
import { listInbound } from '@/api/wms/inbound'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const qcList = ref([])
const total = ref(0)
const title = ref('')
const open = ref(false)
const detailVisible = ref(false)
const qcVisible = ref(false)
const dateRange = ref([])
const currentRow = ref({})
const detailList = ref([])
const currentQcItem = ref({})
const qcForm = ref({})

const columns = ref([
  { key: 0, label: '质检单号', visible: true },
  { key: 1, label: '入库单号', visible: true },
  { key: 2, label: '供应商', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  qcNo: undefined,
  inboundNo: undefined,
  status: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  inboundNo: [{ required: true, message: '请选择入库单', trigger: 'change' }],
  qcType: [{ required: true, message: '请选择质检类型', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listInboundQc(queryParams).then(response => {
    qcList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    qcList.value = [
      { qcId: 1, qcNo: 'ZJ20260227001', inboundNo: 'RK20260227001', supplierName: '华纺纺织有限公司', qcType: '1', totalQty: 500, qualifiedQty: 485, unqualifiedQty: 15, progress: 100, status: '2', qcUser: '王五', createTime: '2026-02-27 10:00:00', completeTime: '2026-02-27 14:30:00' },
      { qcId: 2, qcNo: 'ZJ20260227002', inboundNo: 'RK20260227001', supplierName: '华纺纺织有限公司', qcType: '1', totalQty: 500, qualifiedQty: 320, unqualifiedQty: 5, progress: 65, status: '1', qcUser: '王五', createTime: '2026-02-27 15:00:00' },
      { qcId: 3, qcNo: 'ZJ20260226001', inboundNo: 'RK20260226002', supplierName: '家纺源头工厂', qcType: '0', totalQty: 300, qualifiedQty: 0, unqualifiedQty: 0, progress: 0, status: '0', qcUser: '', createTime: '2026-02-26 09:00:00' }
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
  form.value = { qcType: '1', features: [] }
  title.value = '新建质检'
  open.value = true
}

function handleDetail(row) {
  currentRow.value = row
  const qcId = row.qcId
  getInboundQcDetails(qcId).then(response => {
    detailList.value = response.data || []
  }).catch(() => {
    detailList.value = [
      { productCode: 'BQ-001', skuCode: 'BQ-001-BLU-200', productName: '全棉四件套-蓝色-200x230', color: '蓝色', size: '200x230', deliveryQty: 100, checkedQty: 100, result: '1' },
      { productCode: 'BQ-001', skuCode: 'BQ-001-WHT-200', productName: '全棉四件套-白色-200x230', color: '白色', size: '200x230', deliveryQty: 80, checkedQty: 80, result: '1' },
      { productCode: 'BJ-002', skuCode: 'BJ-002-GRY-180', productName: '大豆纤维被-灰色-180x200', color: '灰色', size: '180x200', deliveryQty: 50, checkedQty: 50, result: '2', reason: '面料有瑕疵' }
    ]
  })
  detailVisible.value = true
}

function handleQc(row) {
  currentQcItem.value = {
    productCode: 'BJ-002',
    skuCode: 'BJ-002-GRY-180',
    productName: '大豆纤维被-灰色-180x200',
    color: '灰色',
    size: '180x200',
    deliveryQty: 50,
    checkedQty: 0
  }
  qcForm.value = { result: '1', qty: 1, checkItems: [], reason: '', remark: '' }
  qcVisible.value = true
}

function submitQcResult() {
  submitInboundQcResult(qcForm.value).then(() => {
    proxy.$modal.msgSuccess('质检提交成功')
    qcVisible.value = false
    getList()
  })
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      addInboundQc(form.value).then(() => {
        proxy.$modal.msgSuccess('新增成功')
        open.value = false
        getList()
      })
    }
  })
}

function cancel() {
  open.value = false
}

function handleStartQc(row) {
  const qcId = row.qcId
  proxy.$modal.confirm('确认开始质检？').then(() => {
    startInboundQc(qcId).then(() => {
      proxy.$modal.msgSuccess('开始质检成功')
      getList()
    })
  }).catch(() => {})
}

function handleCompleteQc(row) {
  const qcId = row.qcId
  proxy.$modal.confirm('确认完成质检？').then(() => {
    completeInboundQc(qcId).then(() => {
      proxy.$modal.msgSuccess('质检已完成')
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
.text-danger {
  color: #f56c6c;
  font-weight: 600;
}
.qc-current-item {
  margin-bottom: 20px;
}
</style>
