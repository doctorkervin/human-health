import { it, expect, beforeEach } from 'vitest'
import { organs, digestive } from './knowledge'
import { useAtlas } from './store'
import { geometry } from './geometry'
const state = useAtlas.getState
beforeEach(() => {
  useAtlas.setState(useAtlas.getInitialState())
})
it('每个器官有唯一标识、系统、图形及来源', () => {
  expect(new Set(organs.map((o) => o.id)).size).toBe(organs.length)
  for (const o of organs) {
    expect(o.systemId).toBe(digestive.id)
    expect(geometry[o.id]).toBeDefined()
    expect(new URL(o.sources[0].url).protocol).toBe('https:')
  }
})
it('保留可见选择，否则切换到首项', () => {
  state().select('small')
  state().filter('gi')
  expect(state().selected).toBe('small')
  state().filter('hbp')
  expect(state().selected).toBe('liver')
})
it('缩放范围', () => {
  state().scale(0)
  expect(state().zoom).toBe(1)
  state().scale(10)
  expect(state().zoom).toBe(3)
})
it('动画显示全路径，切换分类时停止', () => {
  state().filter('gi')
  state().play(0)
  expect(state()).toMatchObject({ selected: 'duct', category: 'all', phase: 0 })
  state().filter('hbp')
  expect(state().phase).toBeNull()
})
