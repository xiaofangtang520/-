# 页面标题与返回按钮统一样式指南

## 概述

本项目采用统一的页面头部组件样式（page-header），包含一致的返回按钮和标题布局。所有功能模块必须共享此样式以保持统一的用户界面体验。

## 样式位置与引用方式

核心样式定义位于：`src/shared/styles/common/page-header.scss`

引用方式有两种：
1. **全局样式已引入**：通过`global.scss`已全局引入，可直接使用
2. **模块特定引入**：在模块样式文件中使用`@use`引入
   ```scss
   @use '@/shared/styles/common/page-header.scss';
   ```

## HTML结构规范

所有页面必须使用以下统一的HTML结构：

```html
<div class="page-header">
  <div class="header-content">
    <div class="back-button-container">
      <el-button class="back-button" text @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h1>页面标题</h1>
    </div>
  </div>
</div>
```

## 功能实现

1. **返回按钮功能**：
   ```typescript
   // 返回上一页
   const goBack = () => {
     router.back();
   };
   ```

2. **导入必要组件**：
   ```typescript
   import { ArrowLeft } from '@element-plus/icons-vue';
   import { useRouter } from 'vue-router';
   
   const router = useRouter();
   ```

## 统一样式规范

所有页面必须遵循以下样式规范，严禁在各页面中单独定义不同的样式：

1. **返回箭头**：
   - 统一使用Element Plus的`ArrowLeft`图标组件
   - 字体大小：`24px`
   - 颜色：`#409EFF`（Element Plus主色调蓝色）
   - 悬停颜色：`#66b1ff`
   - 右侧边距：`10px`

2. **标题文本**：
   - 字体大小：`24px`
   - 字体粗细：`500`（medium）
   - 颜色：`#303133`（Element Plus主文本色）
   - 边距：`margin: 0`

3. **CSS定义**：
   ```scss
   .back-button {
     font-size: 24px;
     margin-right: 10px;
     color: #409EFF;

     &:hover {
       color: #66b1ff;
     }
   }

   h1 {
     font-size: 24px;
     font-weight: 500;
     color: #303133;
     margin: 0;
   }
   ```

## 样式定制

如需在特定页面调整样式，应基于基础类进行扩展，而非修改基础样式：

```scss
.page-header {
  // 扩展基本样式，不要修改共享样式文件
  margin-bottom: 30px; // 自定义间距

  h1 {
    // 修改特定页面的标题样式
    color: #409EFF;
  }
}
```

## 示例

以下是`PartnerApplicationView.vue`中的实现示例：

```vue
<template>
  <div class="partner-application-view">
    <!-- 标准页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>合作伙伴申请</h1>
        </div>
      </div>
    </div>
    
    <!-- 页面内容 -->
    <!-- ... -->
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ArrowLeft } from '@element-plus/icons-vue';

const router = useRouter();

// 返回上一页
const goBack = () => {
  router.back();
};
</script>
```

## 最佳实践

1. **保持一致性**：所有页面必须使用统一的页面头部样式
2. **避免修改基础样式**：不要直接修改`page-header.scss`文件
3. **尊重视觉层次**：保持标题与返回按钮的视觉关系
4. **适当处理返回逻辑**：某些特殊页面可能需要自定义返回逻辑，而非简单的`router.back()`
5. **严禁自定义样式**：不要在各页面中重新定义返回箭头的颜色、大小、图标类型等

## 注意事项

- 确保引入所需的Element Plus图标组件
- 页面标题应简洁明了，反映当前页面的核心功能
- 在响应式布局中，确保页面头部在各种屏幕尺寸下正确显示
- 统一的样式有助于提高用户体验和认知一致性

遵循以上规范可确保整个应用程序具有一致的用户界面和导航体验。 