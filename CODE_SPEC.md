# 仓擎管理系统代码编写规范

## 一、项目技术栈概览

### 1.1 核心技术
| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 3.5.x | 核心框架 |
| Element Plus | 2.13.x | UI组件库 |
| Pinia | 3.0.x | 状态管理 |
| Vue Router | 4.5.x | 路由管理 |
| Axios | 1.9.x | HTTP请求 |
| Vite | 6.3.x | 构建工具 |
| Sass | 1.89.x | CSS预处理器 |

### 1.2 项目结构
```
src/
├── api/                    # API接口层
│   ├── system/            # 系统模块API
│   ├── monitor/           # 监控模块API
│   └── tool/              # 工具模块API
├── assets/                # 静态资源
├── components/            # 公共组件
├── directive/             # 自定义指令
├── layout/                # 布局组件
├── plugins/               # 插件封装
├── router/                # 路由配置
├── store/                 # 状态管理
├── utils/                 # 工具函数
└── views/                 # 页面视图
```

---

## 二、API模块组织规范

### 2.1 API文件命名
- 使用模块名称命名，如 `user.js`、`dept.js`、`menu.js`
- 放在对应的功能模块目录下（如 `src/api/system/`）

### 2.2 API函数定义规范
```javascript
// src/api/system/user.js 示例
import request from '@/utils/request'
import { parseStrEmpty } from "@/utils/ruoyi";

// 查询列表
export function listUser(query) {
  return request({
    url: '/system/user/list',
    method: 'get',
    params: query
  })
}

// 查询详情
export function getUser(userId) {
  return request({
    url: '/system/user/' + parseStrEmpty(userId),
    method: 'get'
  })
}

// 新增数据
export function addUser(data) {
  return request({
    url: '/system/user',
    method: 'post',
    data: data
  })
}

// 修改数据
export function updateUser(data) {
  return request({
    url: '/system/user',
    method: 'put',
    data: data
  })
}

// 删除数据
export function delUser(userId) {
  return request({
    url: '/system/user/' + userId,
    method: 'delete'
  })
}
```

### 2.3 API命名规范
| 操作类型 | 命名规则 | 示例 |
|---------|---------|------|
| 列表查询 | list + 模块名 | `listUser` |
| 详情查询 | get + 模块名 | `getUser` |
| 新增 | add + 模块名 | `addUser` |
| 修改 | update + 模块名 | `updateUser` |
| 删除 | del + 模块名 | `delUser` |
| 导出 | export + 模块名 | `exportUser` |
| 导入 | import + 模块名 | `importUser` |
| 重置密码 | reset + 模块名 + Pwd | `resetUserPwd` |

---

## 三、组件使用规范

### 3.1 公共组件引用
项目已全局注册以下组件，无需手动引入：
- `DictTag` - 字典标签
- `Pagination` - 分页组件
- `FileUpload` - 文件上传
- `ImageUpload` - 图片上传
- `ImagePreview` - 图片预览
- `RightToolbar` - 表格工具栏
- `Editor` - 富文本编辑器
- `SvgIcon` - SVG图标

### 3.2 组件使用示例
```vue
<template>
  <!-- 分页组件使用 -->
  <pagination
    v-show="total > 0"
    :total="total"
    v-model:page="queryParams.pageNum"
    v-model:limit="queryParams.pageSize"
    @pagination="getList"
  />

  <!-- 字典标签使用 -->
  <dict-tag :type="dictType" :value="scope.row.status" />

  <!-- 表格工具栏 -->
  <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns" />

  <!-- 文件/图片上传 -->
  <image-upload v-model="form.avatar" />
  <file-upload v-model="form.file" />
</template>
```

### 3.3 自定义组件开发规范
```javascript
// 组件目录结构
components/
└── YourComponent/
    └── index.vue

// 使用 <script setup> 语法
<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  }
})

defineEmits(['update:modelValue', 'change'])
</script>

<template>
  <div class="your-component">
    {{ title }}
  </div>
</template>
```

---

## 四、页面视图规范

### 4.1 目录结构
```
views/
├── system/
│   ├── user/
│   │   ├── index.vue        # 列表页
│   │   ├── profile/        # 用户详情子模块
│   │   │   ├── index.vue
│   │   │   ├── userInfo.vue
│   │   │   └── resetPwd.vue
```

### 4.2 列表页模板
```vue
<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:user:add']">新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" :columns="columns"></right-toolbar>
    </el-row>

    <!-- 表格 -->
    <el-table v-loading="loading" :data="userList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="名称" align="center" prop="name" />
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup name="User">
// 引入API
import { listUser, getUser, addUser, updateUser, delUser } from '@/api/system/user'

// 响应式状态
const loading = ref(true)
const showSearch = ref(true)
const userList = ref([])
const total = ref(0)

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: undefined
})

// 查询方法
function getList() {
  loading.value = true
  listUser(queryParams).then(response => {
    userList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 搜索
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

// 重置
function resetQuery() {
  resetForm(queryRef)
  handleQuery()
}

// 新增
function handleAdd() {
  // 打开弹窗
}

// 修改
function handleUpdate(row) {
  // 打开弹窗
}

// 删除
function handleDelete(row) {
  // 删除逻辑
}

// 初始化
onMounted(() => {
  getList()
})
</script>
```

---

## 五、路由规范

### 5.1 路由配置
```javascript
// 动态路由示例
{
  path: '/system/user',
  component: Layout,
  hidden: false,
  permissions: ['system:user:list'],
  meta: {
    title: '用户管理',
    icon: 'user'
  },
  children: [
    {
      path: 'index',
      component: () => import('@/views/system/user/index'),
      name: 'User',
      meta: {
        title: '用户列表',
        icon: 'user'
      }
    }
  ]
}
```

### 5.2 路由属性说明
| 属性 | 说明 | 必填 |
|------|------|------|
| path | 路由路径 | 是 |
| component | 组件(Layout/视图) | 是 |
| hidden | 是否隐藏 | 否 |
| name | 路由名称 | 否 |
| meta.title | 菜单标题 | 是 |
| meta.icon | 菜单图标 | 否 |
| meta.noCache | 不缓存 | 否 |
| meta.breadcrumb | 显示面包屑 | 否 |
| meta.activeMenu | 高亮菜单 | 否 |
| permissions | 权限标识 | 否 |

---

## 六、状态管理规范

### 6.1 Pinia Store结构
```javascript
// store/modules/user.js
import { defineStore } from 'pinia'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'

export default defineStore('user', {
  state: () => ({
    token: getToken(),
    name: '',
    avatar: '',
    roles: [],
    permissions: []
  }),
  actions: {
    async login(userInfo) {
      const res = await login(userInfo)
      setToken(res.token)
      this.token = res.token
    },
    async getInfo() {
      const res = await getInfo()
      this.name = res.user.name
      this.avatar = res.user.avatar
      this.roles = res.roles
      this.permissions = res.permissions
    },
    async logout() {
      await logout(this.token)
      this.token = ''
      this.roles = []
      this.permissions = []
      removeToken()
    }
  }
})
```

### 6.2 Store模块划分
| 模块 | 用途 |
|------|------|
| app | 应用配置(侧边栏、主题等) |
| dict | 字典数据缓存 |
| permission | 权限路由 |
| settings | 系统设置 |
| tagsView | 标签页管理 |
| user | 用户信息、登录登出 |

---

## 七、权限控制规范

### 7.1 指令方式
```vue
<!-- 角色权限 -->
<div v-hasRole="['admin']">仅管理员可见</div>

<!-- 按钮权限 -->
<el-button v-hasPermi="['system:user:add']">新增</el-button>
```

### 7.2 函数方式
```javascript
import { hasPermi } from '@/utils/permission'

// JS中判断
if (hasPermi(['system:user:add'])) {
  // 有权限
}
```

---

## 八、全局方法与工具

### 8.1 已挂载的全局方法
在 `main.js` 中已挂载到 Vue 原型：

| 方法 | 用途 | 示例 |
|------|------|------|
| `useDict` | 获取字典数据 | `const { sys_normal_disable } = await useDict('sys_normal_disable')` |
| `download` | 下载文件 | `download('/system/user/export', { ids: ids })` |
| `parseTime` | 时间格式化 | `parseTime(new Date(), '{y}-{m}-{d}')` |
| `resetForm` | 重置表单 | `resetForm(formRef)` |
| `handleTree` | 树形数据处理 | `handleTree(data, 'id', 'parentId')` |
| `addDateRange` | 添加日期范围 | `addDateRange(params, dateRange)` |
| `selectDictLabel` | 获取字典标签 | `selectDictLabel(dictData, value)` |

### 8.2 插件方法
| 插件 | 方法 | 说明 |
|------|------|------|
| `$tab` | `tab.closeAll()`, `tab.closeOther()` | 页签操作 |
| `$auth` | `$auth.hasPermi()`, `$auth.hasRole()` | 权限判断 |
| `$cache` | `$cache.session.set()`, `$cache.local.get()` | 缓存操作 |
| `$modal` | `$modal.msg()`, `$modal.confirm()` | 弹窗操作 |

---

## 九、命名规范

### 9.1 文件命名
| 类型 | 规则 | 示例 |
|------|------|------|
| Vue组件 | 帕斯卡命名 | `UserInfo.vue` |
| API文件 | 驼峰命名 | `userManage.js` |
| 工具函数 | 驼峰命名 | `request.js` |
| 图片资源 | 蛇形命名 | `icon_arrow.svg` |

### 9.2 变量命名
| 类型 | 规则 | 示例 |
|------|------|------|
| 组件名 | 帕斯卡 | `const UserList = ref()` |
| 普通变量 | 驼峰 | `const userList = ref([])` |
| 常量 | 全大写 | `const MAX_COUNT = 100` |
| Props | 驼峰 | `defineProps({ userName: String })` |

---

## 十、开发注意事项

### 10.1 通用规则
1. **使用 `<script setup>` 语法** - 项目统一使用 Composition API
2. **组件导入路径** - 使用 `@/` 别名指向 `src/`
3. **API请求** - 使用已封装的 `request` 工具，遵循项目统一错误处理
4. **字典使用** - 优先使用 `useDict` 钩子获取字典数据
5. **权限控制** - 按钮级别必须添加 `v-hasPermi` 指令

### 10.2 表单规范
```javascript
// 使用 reactive 定义表单数据
const form = reactive({
  name: '',
  status: '0',
  remark: ''
})

// 表单校验规则
const rules = {
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
}
```

### 10.3 表格规范
```javascript
// 表格列配置（支持动态显隐）
const columns = ref([
  { key: 0, label: '编号', visible: true },
  { key: 1, label: '名称', visible: true },
  { key: 2, label: '状态', visible: true }
])
```

---

## 十一、新增功能模块流程

1. **创建API接口** - 在 `src/api/` 对应模块下创建 `xxx.js`
2. **创建页面视图** - 在 `src/views/` 下创建页面文件
3. **配置路由** - 后端返回菜单权限，前端动态加载
4. **使用状态管理** - 如需全局状态，在 `src/store/modules/` 下创建

---

> 本规范基于 RuoYi-Vue-Plus 3.9.1 版本整理
> 最后更新: 2026-02-27
