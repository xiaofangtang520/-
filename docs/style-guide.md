# 样式编写指南

## 样式分离规范

为了保持代码的可维护性和模块化，我们采用了样式分离的方式组织CSS代码。这意味着组件的样式不再直接写在Vue单文件组件中，而是分离到独立的样式文件中。

### 文件结构

```
src/
├── features/
│   ├── feature-name/
│   │   ├── components/
│   │   │   └── Component.vue
│   │   ├── styles/
│   │   │   └── Component.scss
│   │   └── views/
│   │       └── View.vue
├── shared/
│   ├── styles/
│   │   ├── global.scss      # 全局样式
│   │   ├── variables.scss   # 全局变量(可选)
│   │   └── mixins.scss      # 全局混入(可选)
```

### 使用方法

1. 组件中引用外部样式文件：

```vue
<template>
  <!-- 组件模板 -->
</template>

<script setup lang="ts">
  // 组件逻辑
</script>

<style src="../styles/Component.scss" lang="scss" scoped></style>
```

2. 如果需要使用全局变量或混入，可以在样式文件中导入：

```scss
// Component.scss
@import '@/shared/styles/variables.scss';
@import '@/shared/styles/mixins.scss';

.component {
  // 使用全局变量和混入
  color: var(--color-primary);
  @include flex-center;
}
```

### 全局样式

全局样式定义在 `src/shared/styles/global.scss` 中，包含：

- CSS变量定义（颜色、字体、边距等）
- 基础样式重置
- 通用工具类
- 全局修复

### 命名规范

1. **文件命名**：与对应的组件同名，使用PascalCase，如 `LoginForm.vue` 对应 `LoginForm.scss`
2. **类名命名**：使用kebab-case，如 `.login-form`，`.form-group`
3. **嵌套规则**：尽量不要超过3层嵌套，以保持样式的可维护性
4. **作用域**：一般情况下使用 `scoped` 样式，避免样式冲突

### 最佳实践

1. **使用CSS变量**：尽量使用 `:root` 中定义的CSS变量，保持一致性
2. **响应式设计**：使用媒体查询确保在不同设备上的良好体验
3. **避免内联样式**：除非是动态计算的样式，否则避免使用内联样式
4. **注释**：为复杂的样式块添加注释，说明其用途
5. **使用工具类**：对于常见的样式需求，使用全局定义的工具类

### 优势

1. **可维护性**：样式代码与组件逻辑分离，更易于维护
2. **可重用性**：样式可以在多个组件之间共享
3. **文件大小**：减少单文件组件的代码量，提高可读性
4. **团队协作**：前端开发者可以专注于组件逻辑，UI设计师可以专注于样式
5. **缓存优化**：样式文件可以单独缓存，提高性能

### Element Plus 集成

当与Element Plus等UI框架一起使用时，可以使用`:deep()`选择器覆盖其默认样式：

```scss
.my-component {
  :deep(.el-input__wrapper) {
    // 自定义Element Plus组件样式
  }
}
``` 