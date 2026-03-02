<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="仓库名称" prop="warehouseName">
        <el-input v-model="queryParams.warehouseName" placeholder="请输入仓库名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="仓库类型" prop="warehouseType">
        <el-select v-model="queryParams.warehouseType" placeholder="请选择类型" clearable style="width: 140px">
          <el-option label="中心仓" value="1" />
          <el-option label="区域仓" value="2" />
          <el-option label="门店仓" value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="启用" value="0" />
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

    <el-table v-loading="loading" :data="warehouseList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="仓库编码" align="center" key="warehouseCode" prop="warehouseCode" width="130" />
      <el-table-column label="仓库名称" align="center" key="warehouseName" prop="warehouseName" :show-overflow-tooltip="true" />
      <el-table-column label="仓库类型" align="center" key="warehouseType" prop="warehouseType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.warehouseType === '1'" type="primary">中心仓</el-tag>
          <el-tag v-else-if="scope.row.warehouseType === '2'" type="success">区域仓</el-tag>
          <el-tag v-else type="warning">门店仓</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="库区数量" align="center" key="zoneCount" prop="zoneCount" width="100" />
      <el-table-column label="货位数量" align="center" key="locationCount" prop="locationCount" width="100" />
      <el-table-column label="库区属性" align="center" key="zoneAttrs" prop="zoneAttrs" width="180">
        <template #default="scope">
          <el-tag v-for="attr in (scope.row.zoneAttrs || '').split(',')" :key="attr" type="info" style="margin-right: 4px">
            {{ attr }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" key="status" width="80">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="0" inactive-value="1" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>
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
            <el-form-item label="仓库编码" prop="warehouseCode">
              <el-input v-model="form.warehouseCode" placeholder="请输入仓库编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库名称" prop="warehouseName">
              <el-input v-model="form.warehouseName" placeholder="请输入仓库名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库类型" prop="warehouseType">
              <el-select v-model="form.warehouseType" placeholder="请选择类型" style="width: 100%">
                <el-option label="中心仓" value="1" />
                <el-option label="区域仓" value="2" />
                <el-option label="门店仓" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="manager">
              <el-input v-model="form.manager" placeholder="请输入负责人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="仓库地址" prop="address">
              <el-input v-model="form.address" placeholder="请输入仓库地址" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="库区属性">
              <el-checkbox-group v-model="form.zoneAttrs">
                <el-checkbox label="重物区">重物区(床垫)</el-checkbox>
                <el-checkbox label="轻泡区">轻泡区(枕芯)</el-checkbox>
                <el-checkbox label="恒温区">恒温区(真丝)</el-checkbox>
                <el-checkbox label="退货区">退货区</el-checkbox>
                <el-checkbox label="拣选区">拣选区</el-checkbox>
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

    <el-dialog title="仓库详情" v-model="detailVisible" width="900px" append-to-body>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="仓库编码">{{ currentRow.warehouseCode }}</el-descriptions-item>
            <el-descriptions-item label="仓库名称">{{ currentRow.warehouseName }}</el-descriptions-item>
            <el-descriptions-item label="仓库类型">
              <el-tag v-if="currentRow.warehouseType === '1'" type="primary">中心仓</el-tag>
              <el-tag v-else-if="currentRow.warehouseType === '2'" type="success">区域仓</el-tag>
              <el-tag v-else type="warning">门店仓</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="负责人">{{ currentRow.manager }}</el-descriptions-item>
            <el-descriptions-item label="地址" :span="2">{{ currentRow.address }}</el-descriptions-item>
            <el-descriptions-item label="库区数量">{{ currentRow.zoneCount }}</el-descriptions-item>
            <el-descriptions-item label="货位数量">{{ currentRow.locationCount }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="库区列表" name="zones">
          <el-table :data="zoneList" border style="width: 100%">
            <el-table-column prop="zoneCode" label="库区编码" width="120" />
            <el-table-column prop="zoneName" label="库区名称" />
            <el-table-column prop="zoneType" label="库区类型" width="100">
              <template #default="scope">
                <el-tag v-if="scope.row.zoneType === '1'" type="success">存储区</el-tag>
                <el-tag v-else-if="scope.row.zoneType === '2'" type="warning">拣选区</el-tag>
                <el-tag v-else type="info">退货区</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="locationCount" label="货位数" width="100" />
            <el-table-column prop="usedCount" label="已用" width="80" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="scope">
                <el-tag v-if="scope.row.status === '0'" type="success">正常</el-tag>
                <el-tag v-else type="danger">满</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup name="Warehouse">
import { listWarehouse, addWarehouse, updateWarehouse, delWarehouse, getWarehouse, getZoneList } from '@/api/wms/master/warehouse'

const { proxy } = getCurrentInstance()

const loading = ref(true)
const showSearch = ref(true)
const warehouseList = ref([])
const total = ref(0)
const single = ref(true)
const multiple = ref(true)
const title = ref('')
const open = ref(false)
const detailVisible = ref(false)
const activeTab = ref('info')
const currentRow = ref({})
const zoneList = ref([])

const columns = ref([
  { key: 0, label: '仓库编码', visible: true },
  { key: 1, label: '仓库名称', visible: true },
  { key: 2, label: '仓库类型', visible: true }
])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  warehouseName: undefined,
  warehouseType: undefined,
  status: undefined
})

const form = ref({})
const formRef = ref()
const rules = {
  warehouseCode: [{ required: true, message: '仓库编码不能为空', trigger: 'blur' }],
  warehouseName: [{ required: true, message: '仓库名称不能为空', trigger: 'blur' }],
  warehouseType: [{ required: true, message: '请选择仓库类型', trigger: 'change' }]
}

function getList() {
  loading.value = true
  listWarehouse(queryParams).then(response => {
    warehouseList.value = response.rows || []
    total.value = response.total || 0
  }).catch(() => {
    warehouseList.value = [
      { warehouseId: 1, warehouseCode: 'WH-001', warehouseName: '华东中心仓', warehouseType: '1', zoneCount: 8, locationCount: 5000, zoneAttrs: '重物区,轻泡区,恒温区', manager: '王主管', address: '上海市嘉定区物流园', status: '0' },
      { warehouseId: 2, warehouseCode: 'WH-002', warehouseName: '华南区域仓', warehouseType: '2', zoneCount: 5, locationCount: 3000, zoneAttrs: '轻泡区,拣选区', manager: '李经理', address: '广州市白云区', status: '0' },
      { warehouseId: 3, warehouseCode: 'WH-003', warehouseName: '北京门店仓', warehouseType: '3', zoneCount: 3, locationCount: 800, zoneAttrs: '拣选区,退货区', manager: '张店长', address: '北京市朝阳区', status: '0' }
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
  single.value = selection.length !== 1
  multiple.value = !selection.length
}

function handleAdd() {
  form.value = { status: '0', zoneAttrs: [] }
  title.value = '添加仓库'
  open.value = true
}

function handleUpdate(row) {
  const warehouseId = row.warehouseId
  getWarehouse(warehouseId).then(response => {
    form.value = Object.assign({}, response.data)
    form.value.zoneAttrs = form.value.zoneAttrs ? form.value.zoneAttrs.split(',') : []
  }).catch(() => {
    form.value = Object.assign({}, row)
    form.value.zoneAttrs = form.value.zoneAttrs ? form.value.zoneAttrs.split(',') : []
  })
  title.value = '修改仓库'
  open.value = true
}

function handleView(row) {
  currentRow.value = row
  const warehouseId = row.warehouseId
  getZoneList(warehouseId).then(response => {
    zoneList.value = response.data || []
  }).catch(() => {
    zoneList.value = [
      { zoneCode: 'A01', zoneName: 'A区-存储区', zoneType: '1', locationCount: 1000, usedCount: 650, status: '0' },
      { zoneCode: 'A02', zoneName: 'A区-轻泡区', zoneType: '1', locationCount: 800, usedCount: 420, status: '0' },
      { zoneCode: 'P01', zoneName: '拣选一区', zoneType: '2', locationCount: 500, usedCount: 380, status: '0' },
      { zoneCode: 'R01', zoneName: '退货区', zoneType: '3', locationCount: 200, usedCount: 45, status: '0' }
    ]
  })
  detailVisible.value = true
}

function handleDelete(row) {
  const warehouseIds = row.warehouseId
  proxy.$modal.confirm('是否确认删除仓库"' + row.warehouseName + '"？').then(() => {
    delWarehouse(warehouseIds).then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
  }).catch(() => {})
}

function submitForm() {
  formRef.value.validate(valid => {
    if (valid) {
      if (form.value.warehouseId) {
        updateWarehouse(form.value).then(() => {
          proxy.$modal.msgSuccess('修改成功')
          open.value = false
          getList()
        })
      } else {
        addWarehouse(form.value).then(() => {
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
