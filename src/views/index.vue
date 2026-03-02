<template>
  <div class="dashboard-container">
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="(item, index) in statisticsData" :key="index">
        <div class="stat-card" :style="{ borderLeftColor: item.color }">
          <div class="stat-icon" :style="{ backgroundColor: item.bgColor }">
            <el-icon :size="28" :color="item.color">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">{{ item.label }}</div>
            <div class="stat-value">{{ item.value }}</div>
            <div class="stat-footer">
              <span class="trend" :class="item.trend > 0 ? 'up' : 'down'">
                <el-icon><component :is="item.trend > 0 ? 'ArrowUp' : 'ArrowDown'" /></el-icon>
                {{ Math.abs(item.trend) }}%
              </span>
              <span class="compare">较上周</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">库存概览</span>
              <el-radio-group v-model="chartTimeRange" size="small">
                <el-radio-button value="week">本周</el-radio-button>
                <el-radio-button value="month">本月</el-radio-button>
                <el-radio-button value="year">本年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="inventoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">SKU分类分布</span>
            </div>
          </template>
          <div ref="categoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="bottom-row">
      <el-col :xs="24" :lg="14">
        <el-card class="quick-entry-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷入口</span>
            </div>
          </template>
          <div class="quick-entry-grid">
            <div class="quick-entry-item" v-for="(item, index) in quickEntries" :key="index" @click="handleQuickEntry(item)">
              <div class="entry-icon" :style="{ backgroundColor: item.bgColor }">
                <el-icon :size="24" :color="item.color">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <div class="entry-label">{{ item.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card class="todo-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">待办事项</span>
              <el-tag type="danger" size="small">{{ todoList.length }} 项待处理</el-tag>
            </div>
          </template>
          <div class="todo-list">
            <div class="todo-item" v-for="(item, index) in todoList" :key="index">
              <div class="todo-icon" :style="{ backgroundColor: item.bgColor }">
                <el-icon :size="16" :color="item.color">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <div class="todo-content">
                <div class="todo-title">{{ item.title }}</div>
                <div class="todo-desc">{{ item.desc }}</div>
              </div>
              <el-button type="primary" link size="small" @click="handleTodo(item)">处理</el-button>
            </div>
            <el-empty v-if="todoList.length === 0" description="暂无待办事项" :image-size="60" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="table-row">
      <el-col :span="24">
        <el-card class="table-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">库存预警</span>
              <el-button type="primary" link @click="goToInventoryWarning">
                查看全部 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <el-table :data="warningList" style="width: 100%">
            <el-table-column prop="skuCode" label="SKU编码" width="140" />
            <el-table-column prop="skuName" label="商品名称" :show-overflow-tooltip="true" />
            <el-table-column prop="category" label="分类" width="100" />
            <el-table-column prop="currentStock" label="当前库存" width="100" align="right" />
            <el-table-column prop="minStock" label="最低库存" width="100" align="right" />
            <el-table-column prop="maxStock" label="最高库存" width="100" align="right" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.statusType" size="small">{{ scope.row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="预警时间" width="180" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import {
  Box,
  ShoppingCart,
  House,
  User,
  OfficeBuilding,
  Van,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Warning,
  Clock,
  Document
} from '@element-plus/icons-vue'
import { getDashboardStats, getWarningList } from '@/api/wms/inventory'
import { listInbound } from '@/api/wms/inbound'
import { listOutbound } from '@/api/wms/outbound'

const router = useRouter()

const chartTimeRange = ref('month')
const inventoryChartRef = ref(null)
const categoryChartRef = ref(null)

const statisticsData = ref([
  {
    label: '今日入库',
    value: '1,286',
    trend: 12.5,
    icon: markRaw(Box),
    color: '#409EFF',
    bgColor: '#E6F7FF'
  },
  {
    label: '今日出库',
    value: '956',
    trend: -3.2,
    icon: markRaw(Van),
    color: '#52C41A',
    bgColor: '#F6FFED'
  },
  {
    label: '库存总量',
    value: '86,420',
    trend: 5.8,
    icon: markRaw(OfficeBuilding),
    color: '#FAAD14',
    bgColor: '#FFFBE6'
  },
  {
    label: 'SKU品类',
    value: '3,256',
    trend: 8.3,
    icon: markRaw(ShoppingCart),
    color: '#722ED1',
    bgColor: '#F9F0FF'
  }
])

const quickEntries = ref([
  { label: '采购入库', icon: markRaw(Box), color: '#409EFF', bgColor: '#E6F7FF', path: '/wms/inbound/purchase' },
  { label: '销售出库', icon: markRaw(Van), color: '#52C41A', bgColor: '#F6FFED', path: '/wms/outbound/sales' },
  { label: '库存查询', icon: markRaw(OfficeBuilding), color: '#FAAD14', bgColor: '#FFFBE6', path: '/wms/inventory/query' },
  { label: '库存盘点', icon: markRaw(Document), color: '#722ED1', bgColor: '#F9F0FF', path: '/wms/inventory/check' },
  { label: '商品管理', icon: markRaw(ShoppingCart), color: '#EB2F96', bgColor: '#FFF0F6', path: '/wms/master/product' },
  { label: '客户管理', icon: markRaw(User), color: '#13C2C2', bgColor: '#E6FFFB', path: '/wms/master/customer' },
  { label: '供应商管理', icon: markRaw(House), color: '#FA8C16', bgColor: '#FFF7E6', path: '/wms/master/supplier' },
  { label: '仓库管理', icon: markRaw(OfficeBuilding), color: '#2F54EB', bgColor: '#F0F5FF', path: '/wms/master/warehouse' }
])

const todoList = ref([
  { title: '待质检入库单', desc: '3笔入库单等待质检', icon: markRaw(Clock), color: '#409EFF', bgColor: '#E6F7FF', path: '/wms/inbound/purchase' },
  { title: '待审核订单', desc: '15笔销售订单待审核', icon: markRaw(Document), color: '#FAAD14', bgColor: '#FFFBE6', path: '/wms/outbound/sales' },
  { title: '库存预警', desc: '8个SKU低于最低库存', icon: markRaw(Warning), color: '#FF4D4F', bgColor: '#FFF1F0', path: '/wms/inventory/query' }
])

const warningList = ref([
  { skuCode: 'BQ-001-BLU-L', skuName: '全棉四件套-蓝色-L', category: '四件套', currentStock: 15, minStock: 50, maxStock: 500, status: '库存不足', statusType: 'danger', createTime: '2026-02-27 10:30:00' },
  { skuCode: 'WJ-002-WHT-M', skuName: '羽丝绒枕芯-白色-M', category: '枕芯', currentStock: 8, minStock: 30, maxStock: 300, status: '库存不足', statusType: 'danger', createTime: '2026-02-27 09:15:00' },
  { skuCode: 'BJ-003-GRY-K', skuName: '大豆纤维被-灰色-200x230', category: '被芯', currentStock: 680, minStock: 100, maxStock: 500, status: '库存充足', statusType: 'success', createTime: '2026-02-26 16:20:00' },
  { skuCode: 'TC-004-RED-K', skuName: '珊瑚绒毯-红色-150x200', category: '毯类', currentStock: 520, minStock: 50, maxStock: 300, status: '库存过量', statusType: 'warning', createTime: '2026-02-26 14:10:00' }
])

function initInventoryChart() {
  if (!inventoryChartRef.value) return
  const chart = echarts.init(inventoryChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库量', '出库量'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: { lineStyle: { color: '#E5E5E5' } },
      axisLabel: { color: '#666' }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { type: 'dashed', color: '#E5E5E5' } }
    },
    series: [
      {
        name: '入库量',
        type: 'line',
        smooth: true,
        data: [120, 132, 145, 128, 156, 178, 165],
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.1)' }
      },
      {
        name: '出库量',
        type: 'line',
        smooth: true,
        data: [98, 110, 125, 118, 142, 156, 148],
        itemStyle: { color: '#52C41A' },
        areaStyle: { color: 'rgba(82, 196, 26, 0.1)' }
      }
    ]
  }
  chart.setOption(option)
}

function initCategoryChart() {
  if (!categoryChartRef.value) return
  const chart = echarts.init(categoryChartRef.value)
  const option = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: 10, top: 'center', itemWidth: 12, itemHeight: 12, textStyle: { color: '#666' } },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        data: [
          { value: 1250, name: '四件套', itemStyle: { color: '#409EFF' } },
          { value: 820, name: '被芯', itemStyle: { color: '#52C41A' } },
          { value: 580, name: '枕芯', itemStyle: { color: '#FAAD14' } },
          { value: 420, name: '毯类', itemStyle: { color: '#722ED1' } },
          { value: 186, name: '件套', itemStyle: { color: '#EB2F96' } }
        ]
      }
    ]
  }
  chart.setOption(option)
}

function handleQuickEntry(item) {
  router.push(item.path)
}

function handleTodo(item) {
  router.push(item.path)
}

function goToInventoryWarning() {
  router.push('/wms/inventory/query')
}

function loadDashboardData() {
  getDashboardStats().then(response => {
    if (response.data) {
      statisticsData.value = response.data.statistics || statisticsData.value
    }
  }).catch(() => {})
  
  getWarningList({ pageNum: 1, pageSize: 5 }).then(response => {
    warningList.value = response.rows || warningList.value
  }).catch(() => {})
  
  listInbound({ status: '0', pageNum: 1, pageSize: 5 }).then(response => {
    const pendingQc = response.total || 0
    todoList.value[0].desc = pendingQc + '笔入库单等待质检'
  }).catch(() => {})
  
  listOutbound({ status: '0', pageNum: 1, pageSize: 5 }).then(response => {
    const pendingAudit = response.total || 0
    todoList.value[1].desc = pendingAudit + '笔销售订单待审核'
  }).catch(() => {})
}

onMounted(() => {
  initInventoryChart()
  initCategoryChart()
  loadDashboardData()
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef3 100%);
  min-height: calc(100vh - 84px);
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #ffffff;
  border-radius: 12px;
  border-left: 4px solid;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #8c8c8c;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 8px;
}

.stat-footer {
  display: flex;
  align-items: center;
  font-size: 12px;

  .trend {
    display: flex;
    align-items: center;
    margin-right: 8px;

    &.up { color: #52c41a; }
    &.down { color: #ff4d4f; }
  }

  .compare {
    color: #8c8c8c;
  }
}

.chart-row, .bottom-row, .table-row {
  margin-bottom: 20px;
}

.chart-card, .quick-entry-card, .todo-card, .table-card {
  border-radius: 12px;
  border: none;

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #f0f0f0;
  }

  :deep(.el-card__body) {
    padding: 20px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.quick-entry-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.quick-entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f5f7fa;
    transform: scale(1.02);

    .entry-icon {
      transform: scale(1.1);
    }
  }
}

.entry-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.entry-label {
  font-size: 14px;
  color: #595959;
}

.todo-list {
  max-height: 280px;
  overflow-y: auto;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.todo-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.todo-content {
  flex: 1;
}

.todo-title {
  font-size: 14px;
  color: #262626;
  margin-bottom: 4px;
}

.todo-desc {
  font-size: 12px;
  color: #8c8c8c;
}

@media (max-width: 768px) {
  .quick-entry-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-card {
    padding: 16px;
  }

  .stat-value {
    font-size: 22px;
  }
}
</style>
