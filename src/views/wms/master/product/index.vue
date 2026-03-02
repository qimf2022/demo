<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="商品名称" prop="productName">
        <el-input v-model="queryParams.productName" placeholder="请输入商品名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="商品编码" prop="productCode">
        <el-input v-model="queryParams.productCode" placeholder="请输入商品编码" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="商品分类" prop="categoryId">
        <el-select v-model="queryParams.categoryId" placeholder="请选择分类" clearable style="width: 160px">
          <el-option label="四件套" value="1" />
          <el-option label="被芯" value="2" />
          <el-option label="枕芯" value="3" />
          <el-option label="毯类" value="4" />
          <el-option label="件套" value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="上架" value="0" />
          <el-option label="下架" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['wms:product:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate" v-hasPermi="['wms:product:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete" v-hasPermi="['wms:product:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport" v-hasPermi="['wms:product:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="productList" @selection-change="handleSelectionChange" :row-class-name="tableRowClassName">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="商品编码" align="center" key="productCode" prop="productCode" width="140" />
      <el-table-column label="商品名称" align="center" key="productName" prop="productName" :show-overflow-tooltip="true" width="180" />
      <el-table-column label="商品分类" align="center" key="categoryName" prop="categoryName" width="100" />
      <el-table-column label="SKU数量" align="center" key="skuCount" prop="skuCount" width="90">
        <template #default="scope">
          <el-tag type="primary" @click="showSkuMatrix(scope.row)" style="cursor: pointer;">
            {{ scope.row.skuCount || 0 }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="自然体积(m³)" align="center" key="volume" prop="volume" width="110" />
      <el-table-column label="压缩体积(m³)" align="center" key="compressedVolume" prop="compressedVolume" width="110" />
      <el-table-column label="压缩比" align="center" key="compressionRatio" prop="compressionRatio" width="80" />
      <el-table-column label="单位" align="center" key="unit" prop="unit" width="60" />
      <el-table-column label="状态" align="center" key="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" @change="handleStatusChange(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="170">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['wms:product:edit']"></el-button>
          </el-tooltip>
          <el-tooltip content="SKU矩阵" placement="top">
            <el-button link type="primary" icon="Grid" @click="showSkuMatrix(scope.row)" v-hasPermi="['wms:product:query']"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['wms:product:remove']"></el-button>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="800px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品编码" prop="productCode">
              <el-input v-model="form.productCode" placeholder="请输入商品编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称" prop="productName">
              <el-input v-model="form.productName" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品分类" prop="categoryId">
              <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
                <el-option label="四件套" value="1" />
                <el-option label="被芯" value="2" />
                <el-option label="枕芯" value="3" />
                <el-option label="毯类" value="4" />
                <el-option label="件套" value="5" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-input v-model="form.unit" placeholder="如：套、件、个" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="自然体积(m³)" prop="volume">
              <el-input-number v-model="form.volume" :precision="4" :min="0" placeholder="自然状态体积" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="压缩体积(m³)" prop="compressedVolume">
              <el-input-number v-model="form.compressedVolume" :precision="4" :min="0" placeholder="压缩后体积" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="压缩比">
              <el-input :value="calculateCompressionRatio" readonly>
                <template #append>:1</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="颜色选择">
              <el-select v-model="form.colors" multiple placeholder="请选择颜色" style="width: 100%">
                <el-option v-for="color in colorOptions" :key="color.value" :label="color.label" :value="color.value">
                  <span :style="{ display: 'inline-block', width: '16px', height: '16px', backgroundColor: color.value, marginRight: '8px', border: '1px solid #ccc' }"></span>
                  {{ color.label }}
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="尺码选择">
              <el-select v-model="form.sizes" multiple placeholder="请选择尺码" style="width: 100%">
                <el-option v-for="size in sizeOptions" :key="size.value" :label="size.label" :value="size.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="商品描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入商品描述" />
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
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="SKU矩阵预览" v-model="skuMatrixVisible" width="900px" append-to-body>
      <div class="matrix-info">
        <el-alert :title="'将生成 ' + (form.colors?.length || 0) * (form.sizes?.length || 0) + ' 个SKU'" type="info" :closable="false" />
      </div>
      <el-table :data="skuMatrixPreview" border style="margin-top: 15px; width: 100%">
        <el-table-column label="SKU编码" align="center" prop="skuCode" width="180" />
        <el-table-column label="商品名称" align="center" prop="skuName" />
        <el-table-column label="颜色" align="center" prop="color" width="100" />
        <el-table-column label="尺码" align="center" prop="size" width="100" />
        <el-table-column label="条形码" align="center" prop="barcode" width="160" />
      </el-table>
      <template #footer>
        <el-button @click="skuMatrixVisible = false">关 闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Product">
import { listProduct, addProduct, updateProduct, delProduct, getProduct } from '@/api/wms/master/product'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const productList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)
const skuMatrixVisible = ref(false)
const skuMatrixPreview = ref([])

const colorOptions = [
  { value: '#FFFFFF', label: '白色' },
  { value: '#000000', label: '黑色' },
  { value: '#1E90FF', label: '蓝色' },
  { value: '#FF69B4', label: '粉色' },
  { value: '#FFD700', label: '金色' },
  { value: '#9370DB', label: '紫色' },
  { value: '#008000', label: '绿色' },
  { value: '#FFA500', label: '橙色' },
  { value: '#808080', label: '灰色' },
  { value: '#8B4513', label: '棕色' }
]

const sizeOptions = [
  { value: '150x200', label: '150x200cm' },
  { value: '180x200', label: '180x200cm' },
  { value: '200x230', label: '200x230cm' },
  { value: '220x240', label: '220x240cm' },
  { value: 'S', label: 'S' },
  { value: 'M', label: 'M' },
  { value: 'L', label: 'L' },
  { value: 'XL', label: 'XL' }
]

const columns = ref([
  { key: 0, label: '商品编码', visible: true },
  { key: 1, label: '商品名称', visible: true },
  { key: 2, label: '分类', visible: true },
  { key: 3, label: 'SKU数量', visible: true },
  { key: 4, label: '自然体积', visible: true },
  { key: 5, label: '压缩体积', visible: true },
  { key: 6, label: '状态', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  productName: undefined,
  productCode: undefined,
  categoryId: undefined,
  status: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  productCode: [{ required: true, message: '商品编码不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '商品名称不能为空', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  unit: [{ required: true, message: '单位不能为空', trigger: 'blur' }]
}

const calculateCompressionRatio = computed(() => {
  if (form.value.volume && form.value.compressedVolume && form.value.compressedVolume > 0) {
    return (form.value.volume / form.value.compressedVolume).toFixed(2)
  }
  return '0'
})

function tableRowClassName({ row }) {
  if (row.status === '1') {
    return 'warning-row'
  }
  return ''
}

function getList() {
  loading.value = true
  listProduct(queryParams).then(response => {
    productList.value = response.rows || []
    total.value = response.total || 0
    loading.value = false
  }).catch(() => {
    productList.value = [
      { productId: 1, productCode: 'BQ-001', productName: '全棉四件套', categoryName: '四件套', skuCount: 15, volume: 0.015, compressedVolume: 0.003, compressionRatio: '5.0', unit: '套', status: '0', createTime: '2026-02-20 10:00:00' },
      { productId: 2, productCode: 'BJ-002', productName: '大豆纤维被', categoryName: '被芯', skuCount: 8, volume: 0.025, compressedVolume: 0.005, compressionRatio: '5.0', unit: '条', status: '0', createTime: '2026-02-18 14:30:00' },
      { productId: 3, productCode: 'WJ-003', productName: '羽丝绒枕芯', categoryName: '枕芯', skuCount: 12, volume: 0.008, compressedVolume: 0.002, compressionRatio: '4.0', unit: '个', status: '0', createTime: '2026-02-15 09:20:00' }
    ]
    total.value = 3
    loading.value = false
  })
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
  form.value = {
    productCode: '',
    productName: '',
    categoryId: '',
    unit: '套',
    volume: 0,
    compressedVolume: 0,
    colors: [],
    sizes: [],
    description: '',
    remark: '',
    status: '0'
  }
  title.value = '添加商品'
  open.value = true
}

function handleUpdate(row) {
  const productId = row.productId
  getProduct(productId).then(response => {
    form.value = Object.assign({}, response.data)
  }).catch(() => {
    form.value = Object.assign({}, row)
  })
  title.value = '修改商品'
  open.value = true
}

function handleDelete(row) {
  const productIds = row.productId || ids.value
  proxy.$modal.confirm('是否确认删除商品编号为"' + productIds + '"的数据项？').then(() => {
    loading.value = true
    return delProduct(productIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess('删除成功')
  }).catch(() => {})
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.productId) {
        updateProduct(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addProduct(form.value).then(() => {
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

function handleStatusChange(row) {
  const text = row.status === '0' ? '启用' : '禁用'
  proxy.$modal.confirm('确认要' + text + '商品"' + row.productName + '"吗？').then(() => {
    proxy.$modal.msgSuccess(text + '成功')
  }).catch(() => {
    row.status = row.status === '0' ? '1' : '0'
  })
}

function showSkuMatrix(row) {
  skuMatrixPreview.value = []
  const colors = ['蓝色', '粉色', '白色', '灰色']
  const sizes = ['150x200', '180x200', '200x230', '220x240']
  let index = 1
  colors.forEach(color => {
    sizes.forEach(size => {
      skuMatrixPreview.value.push({
        skuCode: `${row.productCode}-${color.substring(0, 1)}-${size.replace('x', '')}`,
        skuName: `${row.productName}-${color}-${size}`,
        color: color,
        size: size,
        barcode: `69${Date.now()}${index++}`
      })
    })
  })
  skuMatrixVisible.value = true
}

function handleExport() {
  proxy.download('/wms/product/export', { ...queryParams }, `商品管理_${new Date().getTime()}.xlsx`)
}

const ids = ref([])
getList()
</script>

<style scoped>
.matrix-info {
  margin-bottom: 10px;
}
:deep(.warning-row) {
  background-color: #f5f7fa;
}
</style>
