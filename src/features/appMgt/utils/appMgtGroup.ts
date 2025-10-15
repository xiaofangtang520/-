import { ref } from 'vue'

export function appMgtGroup() {
  const groups = ref([
    { id: 'g1', name: '常用' },
    { id: 'g2', name: '工作' },
    { id: 'g3', name: '娱乐' }
  ])
  const activeGroup = ref('g1')

  function selectGroup(id) {
    activeGroup.value = id
  }

  return {
    groups,
    activeGroup,
    selectGroup
  }
} 