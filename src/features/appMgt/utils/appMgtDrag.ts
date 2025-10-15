import { ref, onMounted, onUnmounted } from 'vue'

export function useAppMgtDrag(apps, groups, removeApp, moveAppToGroup) {
  // 拖拽删除相关状态
  const draggedApp = ref<any>(null)
  const showDeleteZone = ref(false)
  const deleteZoneActive = ref(false)
  const longPressTimeout = ref<number|null>(null)
  const touchStartPosition = ref({ x: 0, y: 0 })
  const mousePosition = ref({ x: 0, y: 0 })
  const touchMoved = ref(false)
  const isLongPress = ref(false)
  const isMobileDevice = ref(false)

  // 拖拽图标位置
  const dragIconPosition = ref({ x: 0, y: 0 })
  const dragIconVisible = ref(false)
  const dragIconOffset = ref({ x: 0, y: 0 })

  // 拖拽分组相关状态
  const dragTargetGroup = ref<string|null>(null)
  const isDragging = ref(false)

  // 检测是否为移动设备
  function detectMobileDevice() {
    isMobileDevice.value = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  }

  // 长按开始处理
  function handleTouchStart(app, event, cardElement) {
    if (event.cancelable) event.preventDefault()
    touchMoved.value = false
    isLongPress.value = false
    const touch = event.touches[0]
    touchStartPosition.value = { x: touch.clientX, y: touch.clientY }
    const cardRect = cardElement.getBoundingClientRect()
    dragIconOffset.value = { x: touch.clientX - cardRect.left, y: touch.clientY - cardRect.top }
    if (longPressTimeout.value) clearTimeout(longPressTimeout.value)
    longPressTimeout.value = window.setTimeout(() => {
      if (!touchMoved.value) {
        isLongPress.value = true
        draggedApp.value = app
        isDragging.value = true
        showDeleteZone.value = true
        dragIconPosition.value = { x: touch.clientX - dragIconOffset.value.x, y: touch.clientY - dragIconOffset.value.y }
        dragIconVisible.value = true
        try { if (navigator.vibrate) navigator.vibrate([100, 50, 100]) } catch (e) {}
      }
    }, 200)
  }

  // 鼠标按下处理
  function handleMouseDown(app, event, cardElement) {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    isLongPress.value = false
    mousePosition.value = { x: event.clientX, y: event.clientY }
    const cardRect = cardElement.getBoundingClientRect()
    dragIconOffset.value = { x: event.clientX - cardRect.left, y: event.clientY - cardRect.top }
    longPressTimeout.value = window.setTimeout(() => {
      isLongPress.value = true
      draggedApp.value = app
      isDragging.value = true
      showDeleteZone.value = true
      dragIconPosition.value = { x: event.clientX - dragIconOffset.value.x, y: event.clientY - dragIconOffset.value.y }
      dragIconVisible.value = true
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }, 500)
  }

  // 触摸移动处理
  function handleTouchMove(event) {
    const touch = event.touches[0]
    const deltaX = Math.abs(touch.clientX - touchStartPosition.value.x)
    const deltaY = Math.abs(touch.clientY - touchStartPosition.value.y)
    if (!isLongPress.value && (deltaX > 2 || deltaY > 2)) {
      touchMoved.value = true
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
    }
    if (!draggedApp.value || !isDragging.value) return
    if (event.cancelable) event.preventDefault()
    dragIconPosition.value = { x: touch.clientX - dragIconOffset.value.x, y: touch.clientY - dragIconOffset.value.y }
    checkDragTargets(touch.clientX, touch.clientY)
  }

  // 鼠标移动处理
  function handleMouseMove(event) {
    const deltaX = Math.abs(event.clientX - mousePosition.value.x)
    const deltaY = Math.abs(event.clientY - mousePosition.value.y)
    if (!isLongPress.value && (deltaX > 5 || deltaY > 5)) {
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
    }
    if (!draggedApp.value || !isDragging.value) return
    dragIconPosition.value = { x: event.clientX - dragIconOffset.value.x, y: event.clientY - dragIconOffset.value.y }
    checkDragTargets(event.clientX, event.clientY)
    event.preventDefault()
  }

  // 检查拖拽目标（分组或删除区域）
  function checkDragTargets(clientX, clientY) {
    dragTargetGroup.value = null
    deleteZoneActive.value = false
    const deleteZone = document.querySelector('.delete-zone')
    if (deleteZone) {
      const deleteRect = deleteZone.getBoundingClientRect()
      const expandedDeleteRect = {
        left: deleteRect.left - 15,
        right: deleteRect.right + 15,
        top: deleteRect.top - 15,
        bottom: deleteRect.bottom + 15
      }
      if (
        clientX >= expandedDeleteRect.left &&
        clientX <= expandedDeleteRect.right &&
        clientY >= expandedDeleteRect.top &&
        clientY <= expandedDeleteRect.bottom
      ) {
        deleteZoneActive.value = true
        return
      }
    }
    const groupSections = document.querySelectorAll('.app-group-section')
    let bestGroup: string | null = null
    let bestScore = -Infinity
    const groupArr = groups.value as any[]
    for (let i = 0; i < groupSections.length; i++) {
      const groupSection = groupSections[i]
      const rect = groupSection.getBoundingClientRect()
      const expandedRect = {
        left: rect.left - 25,
        right: rect.right + 25,
        top: rect.top - 80,
        bottom: rect.bottom + 150
      }
      if (
        clientX >= expandedRect.left &&
        clientX <= expandedRect.right &&
        clientY >= expandedRect.top &&
        clientY <= expandedRect.bottom
      ) {
        const groupId = groupArr[i]?.id
        if (groupId === draggedApp.value?.group) continue
        const centerX = (rect.left + rect.right) / 2
        const centerY = (rect.top + rect.bottom) / 2
        const distanceX = Math.abs(clientX - centerX) / rect.width
        const distanceY = Math.abs(clientY - centerY) / rect.height
        const score = 1 - (0.2 * distanceX * distanceX + 0.8 * distanceY * distanceY)
        if (score > bestScore) {
          bestScore = score
          bestGroup = groupId
        }
      }
    }
    if (bestGroup && bestScore > 0.12) {
      dragTargetGroup.value = bestGroup
    }
  }

  // 触摸结束处理
  function handleTouchEnd(event) {
    if (event.cancelable) event.preventDefault()
    if (!isLongPress.value) {
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
      return
    }
    finishDrag()
  }

  // 鼠标释放处理
  function handleMouseUp(event) {
    if (!isLongPress.value) {
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
      return
    }
    finishDrag()
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  // 结束拖拽操作
  function finishDrag() {
    if (longPressTimeout.value) {
      clearTimeout(longPressTimeout.value)
      longPressTimeout.value = null
    }
    if (draggedApp.value && deleteZoneActive.value) {
      removeApp(draggedApp.value.id)
    } else if (draggedApp.value && dragTargetGroup.value) {
      moveAppToGroup(draggedApp.value.id, dragTargetGroup.value)
    }
    draggedApp.value = null
    showDeleteZone.value = false
    deleteZoneActive.value = false
    dragTargetGroup.value = null
    isDragging.value = false
    isLongPress.value = false
    dragIconVisible.value = false
  }

  // 触摸取消处理
  function handleTouchCancel() {
    finishDrag()
  }

  // 阻止默认的上下文菜单
  function handleContextMenu(event) {
    if (isDragging.value) event.preventDefault()
  }

  // Pointer事件处理
  function handlePointerDown(app, event, cardElement) {
    if (event.pointerType === 'mouse') return
    if (event.pointerType === 'touch') {
      if (event.cancelable) event.preventDefault()
      isLongPress.value = false
      touchMoved.value = false
      touchStartPosition.value = { x: event.clientX, y: event.clientY }
      const cardRect = cardElement.getBoundingClientRect()
      dragIconOffset.value = { x: event.clientX - cardRect.left, y: event.clientY - cardRect.top }
      if (longPressTimeout.value) clearTimeout(longPressTimeout.value)
      longPressTimeout.value = window.setTimeout(() => {
        if (!touchMoved.value) {
          isLongPress.value = true
          draggedApp.value = app
          isDragging.value = true
          showDeleteZone.value = true
          dragIconPosition.value = { x: event.clientX - dragIconOffset.value.x, y: event.clientY - dragIconOffset.value.y }
          dragIconVisible.value = true
          try { if (navigator.vibrate) navigator.vibrate([100, 50, 100]) } catch (e) {}
          document.addEventListener('pointermove', handlePointerMove)
          document.addEventListener('pointerup', handlePointerUp)
          document.addEventListener('pointercancel', handlePointerCancel)
        }
      }, 180)
      document.addEventListener('pointermove', checkPointerMove)
    }
  }

  function checkPointerMove(event) {
    const deltaX = Math.abs(event.clientX - touchStartPosition.value.x)
    const deltaY = Math.abs(event.clientY - touchStartPosition.value.y)
    if (deltaX > 2 || deltaY > 2) {
      touchMoved.value = true
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
      document.removeEventListener('pointermove', checkPointerMove)
    }
  }

  function handlePointerMove(event) {
    if (!draggedApp.value || !isDragging.value) return
    if (event.cancelable) event.preventDefault()
    dragIconPosition.value = { x: event.clientX - dragIconOffset.value.x, y: event.clientY - dragIconOffset.value.y }
    checkDragTargets(event.clientX, event.clientY)
  }

  function handlePointerUp(event) {
    document.removeEventListener('pointermove', checkPointerMove)
    if (!isLongPress.value) {
      if (longPressTimeout.value) {
        clearTimeout(longPressTimeout.value)
        longPressTimeout.value = null
      }
      return
    }
    finishDrag()
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', handlePointerUp)
    document.removeEventListener('pointercancel', handlePointerCancel)
  }

  function handlePointerCancel() {
    document.removeEventListener('pointermove', checkPointerMove)
    finishDrag()
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', handlePointerUp)
    document.removeEventListener('pointercancel', handlePointerCancel)
  }

  onMounted(() => {
    detectMobileDevice()
    document.addEventListener('contextmenu', handleContextMenu)
  })
  onUnmounted(() => {
    document.removeEventListener('contextmenu', handleContextMenu)
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    document.removeEventListener('pointermove', handlePointerMove)
    document.removeEventListener('pointerup', handlePointerUp)
    document.removeEventListener('pointercancel', handlePointerCancel)
    document.removeEventListener('pointermove', checkPointerMove)
  })

  return {
    draggedApp,
    showDeleteZone,
    deleteZoneActive,
    longPressTimeout,
    touchStartPosition,
    mousePosition,
    touchMoved,
    isLongPress,
    isMobileDevice,
    dragIconPosition,
    dragIconVisible,
    dragIconOffset,
    dragTargetGroup,
    isDragging,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleTouchCancel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    checkDragTargets,
    finishDrag,
    handleContextMenu,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    checkPointerMove
  }
}
