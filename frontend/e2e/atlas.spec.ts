import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.identity h2')).toHaveText('肝脏')
})
test('图形、标注、分类与详情联动', async ({ page }, info) => {
  await page.screenshot({ path: info.outputPath('atlas.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.locator('[data-organ=gallbladder] path').click()
  await expect(page.locator('.identity h2')).toHaveText('胆囊')

  await page.locator('svg text').filter({ hasText: '胰腺' }).click()
  await expect(page.getByRole('button', { name: '胰腺' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '胃肠道' }).click()
  await expect(page.locator('.items button')).toHaveCount(3)
  await expect(page.locator('.identity h2')).toHaveText('胃')
  await page.locator('summary').click()
  await expect(page.locator('details a').first()).toHaveAttribute(
    'href',
    /^https:\/\/www.niddk.nih.gov/,
  )
})
test('局部缩放和胆汁动画', async ({ page }) => {
  await page.getByRole('button', { name: '放大', exact: true }).click()
  await expect(page.locator('.toolbar')).toContainText('150%')
  await page.getByRole('button', { name: '恢复全图' }).first().click()
  await expect(page.locator('svg text')).toHaveCount(7)
  await page.getByRole('button', { name: /储存/ }).click()
  const motion = page.locator('animateMotion')
  await expect(motion).toHaveCount(3)
  const route = await motion.first().getAttribute('path')
  await page.locator('.flow').getByRole('button', { name: /释放/ }).click()
  await expect(motion.first()).not.toHaveAttribute('path', route!)
  await page.locator('.flow').getByRole('button', { name: /释放/ }).click()
  await expect(motion).toHaveCount(0)
})
test('语言切换同步图谱、详情和帮助，刷新保留语言', async ({ page }, info) => {
  const language = page.getByRole('combobox')
  await expect(language).toHaveValue('zh-CN')
  await page.getByRole('button', { name: '小肠', exact: true }).click()
  await language.selectOption('en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.identity h2')).toHaveText('Small intestine')
  await expect(page.locator('.detail p').first()).toContainText('small intestine')
  await expect(page.locator('svg text').filter({ hasText: 'Small intestine' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('english.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.getByRole('button', { name: 'User guide' }).click()
  await expect(page.getByRole('dialog')).toContainText('2D atlas')
  await page.reload()
  await expect(language).toHaveValue('en')
  await language.selectOption('zh-CN')
  await expect(page.locator('h1')).toHaveText('消化系统')
})
test('默认二维，三维可交互，切回二维保留选中项并停止动画', async ({ page }) => {
  const two = page.getByRole('button', { name: '二维' })
  const three = page.getByRole('button', { name: '三维' })
  await expect(two).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '胃肠道' }).click()
  await three.click()
  const model = page.locator('.stage canvas')
  await expect(model).toBeVisible()
  await expect(page.locator('.stage text')).toHaveCount(3)
  const anchor = page.locator('.stage circle').first()
  const start = await anchor.getAttribute('cx')
  await model.press('ArrowRight')
  await expect(anchor).not.toHaveAttribute('cx', start!)
  await model.press('Home')
  await expect(anchor).toHaveAttribute('cx', start!)
  const colon = page.locator('.stage circle').last()
  const box = (await colon.boundingBox())!
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  if (page.viewportSize()!.width < 740) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await expect(page.locator('.identity h2')).toHaveText('大肠')
  await page.locator('.stage').getByText('胃', { exact: true }).click()
  await two.click()
  await expect(page.locator('.identity h2')).toHaveText('胃')
  await page.getByRole('button', { name: /储存/ }).click()
  await three.click()
  await two.click()
  await expect(page.locator('animateMotion')).toHaveCount(0)
  await three.click()
  await page.reload()
  await expect(two).toHaveAttribute('aria-pressed', 'true')
})
test('消化全过程单次播放、分步查看和循环', async ({ page }, info) => {
  await page.clock.install()
  await page.locator('.start-journey').click()
  const modal = page.getByRole('dialog')
  const stage = modal.locator('h3')
  await expect(stage).toContainText('口腔')
  await modal.getByRole('button', { name: '暂停' }).click()
  await page.clock.fastForward(8000)
  await expect(stage).toContainText('口腔')
  await modal.getByRole('button', { name: '继续' }).click()
  for (const name of ['食管', '胃', '十二指肠', '小肠', '大肠', '直肠']) {
    await page.clock.fastForward(7100)
    await expect(stage).toContainText(name)
    if (name === '小肠') {
      await expect(modal.locator('svg text')).toHaveCount(2)
      await modal.screenshot({ path: info.outputPath('absorption.png') })
    }
  }
  await page.clock.fastForward(7100)
  await expect(modal.getByText('播放完成')).toBeVisible()
  await modal.getByRole('button', { name: '重新播放' }).click()
  await expect(stage).toContainText('口腔')
  await modal.getByRole('button', { name: '循环播放' }).click()
  await modal.getByRole('button', { name: /直肠/ }).click()
  await page.clock.fastForward(7100)
  await expect(stage).toContainText('口腔')
  await modal.getByRole('button', { name: '关闭' }).click()
  await expect(modal).toHaveCount(0)
})

test('WebGL 不可用时可以返回二维', async ({ page }) => {
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.locator('.modes button').last().click()
  await expect(page.getByText('无法显示三维模型，请使用二维图谱。')).toBeVisible()
  await page.locator('.layout').getByRole('button', { name: '二维', exact: true }).click()
  await expect(page.locator('svg.body')).toBeVisible()
})
