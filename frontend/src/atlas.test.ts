import { it, expect, beforeEach } from 'vitest'
import { organs, digestive, digestionStages } from './knowledge'
import { useAtlas } from './store'
import { geometry, foodPaths } from './geometry'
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

it('消化演示包含顺序一致的路径及双语说明', () => {
  expect(digestionStages.map((stage) => stage.id)).toEqual([
    'mouth',
    'esophagus',
    'stomach',
    'duodenum',
    'absorb',
    'colon',
    'rectum',
  ])
  for (const stage of digestionStages) {
    expect(foodPaths[stage.id]).toMatch(/^M/)
    expect(stage['zh-CN'][1]).toBeTruthy()
    expect(stage.en[1]).toBeTruthy()
  }
})
