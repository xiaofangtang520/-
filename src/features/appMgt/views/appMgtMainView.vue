<script setup lang="ts">
import { ref, onMounted, onErrorCaptured } from 'vue'
import appMgtCard from '../components/appMgtCard.vue';
import appMgtGroup from '../components/appMgtGroup.vue';
import appMgtDragIndicator from '../components/appMgtDragIndicator.vue';
import appMgtDeleteZone from '../components/appMgtDeleteZone.vue';
import { useAppMgtDrag } from '../utils/appMgtDrag';

// 捕获组件错误
onErrorCaptured((err, instance, info) => {
  console.error(`【应用管理】组件错误: ${info}`, err);
  return false; // 阻止错误继续传播
});

// 定义应用和分组类型
interface AppItem {
  id: string;
  name: string;
  icon: string;
  group: string;
  color?: string;
}

interface GroupItem {
  id: string;
  name: string;
}

// 示例数据
const groups = ref<GroupItem[]>([
  { id: 'g1', name: '常用' },
  { id: 'g2', name: '工作' },
  { id: 'g3', name: '娱乐' }
])
const activeGroup = ref('g1')
const apps = ref<AppItem[]>([
  { id: 'a1', name: '应用列表', icon: '📄', group: 'g1', color: '#8BC34A' },
  { id: 'a2', name: '应用列表', icon: '📄', group: 'g1', color: '#8BC34A' },
  { id: 'a3', name: '应用列表', icon: '📄', group: 'g1', color: '#8BC34A' },
  { id: 'a4', name: '权限管理', icon: '🔒', group: 'g2', color: '#64B5F6' },
  { id: 'a5', name: '权限管理', icon: '🔒', group: 'g2', color: '#64B5F6' },
  { id: 'a6', name: '系统设置', icon: '⚙️', group: 'g3', color: '#FF8A65' }
])

// 拖拽/分组/删除 hooks glue
const drag = useAppMgtDrag(apps, groups, removeApp, moveAppToGroup)

function selectGroup(id: string) {
  try {
    console.log(`【应用管理】选择分组: ${id}`);
    activeGroup.value = id;
  } catch (error) {
    console.error('【应用管理】选择分组失败', error);
  }
}

function removeApp(appId: string) {
  try {
    console.log(`【应用管理】移除应用: ${appId}`);
    apps.value = apps.value.filter(a => a.id !== appId);
  } catch (error) {
    console.error('【应用管理】移除应用失败', error);
  }
}

// 移动应用到其他分组
function moveAppToGroup(appId: string, targetGroupId: string) {
  try {
    console.log(`【应用管理】移动应用: ${appId} 到分组: ${targetGroupId}`);
    const appIndex = apps.value.findIndex(a => a.id === appId);
    if (appIndex !== -1) {
      apps.value[appIndex].group = targetGroupId;
    }
  } catch (error) {
    console.error('【应用管理】移动应用失败', error);
  }
}

// 处理应用点击事件
function handleAppClick(app: AppItem, event: Event) {
  // 如果是长按状态，阻止点击事件
  if (drag.isLongPress.value || drag.isDragging.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (drag.longPressTimeout.value) {
    clearTimeout(drag.longPressTimeout.value);
    drag.longPressTimeout.value = null;
  }
  console.log(`【应用管理】点击应用: ${app.name}`);
}
</script>

<template>
  <div class="app-mgt-view">
    <div class="back-header compact-header">
      <span class="back-icon">&#8592;</span>
      <span>我的应用</span>
      </div>
    
    <main class="app-mgt-main">
      <appMgtGroup
        v-for="g in groups" 
        :key="g.id"
        :group="g"
        :is-target-group="drag.dragTargetGroup.value === g.id"
        :is-dragging="drag.isDragging.value"
        :placeholder-count="apps.filter(a=>a.group===g.id).length < 3 ? 5 : 0"
      >
        <appMgtCard
          v-for="app in apps.filter(a=>a.group===g.id)" 
          :key="app.id"
          :app="app"
          :is-dragged="!!(drag.draggedApp.value && drag.draggedApp.value.id === app.id)"
          @touch-start="drag.handleTouchStart"
          @touch-move="drag.handleTouchMove"
          @touch-end="drag.handleTouchEnd"
          @touch-cancel="drag.handleTouchCancel"
          @mouse-down="drag.handleMouseDown"
          @pointer-down="drag.handlePointerDown"
          @click="handleAppClick"
        />
      </appMgtGroup>
    </main>
    
    <!-- 拖拽图标 -->
    <appMgtDragIndicator
      :visible="drag.dragIconVisible.value && !!drag.draggedApp.value"
      :position="drag.dragIconPosition.value"
      :icon="drag.draggedApp.value?.icon || ''"
      :color="drag.draggedApp.value?.color"
    />
    
    <!-- 删除区域 -->
    <appMgtDeleteZone
      :visible="drag.showDeleteZone.value"
      :is-active="drag.deleteZoneActive.value"
    />
  </div>
</template>

<style lang="scss">
@import '../styles/appMgtMainView.scss';
</style> 