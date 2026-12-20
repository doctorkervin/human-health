import { create } from 'zustand'
import { digestive, phases } from './knowledge'
const zh = {
  journey: '食物消化全过程',
  route: '口腔 → 胃 → 小肠吸收 → 大肠 → 排便',
  pause: '暂停',
  resume: '继续',
  replay: '重新播放',
  repeat: '循环播放',
  blood: '血液',
  lymph: '淋巴',
  timing: '示意动画，时长不代表实际消化时间。',
  done: '播放完成',
  language: '语言',
  atlas: '人体图谱',
  guide: '使用指南',
  close: '关闭',
  back: '返回人体图谱',
  system: digestive.name,
  view: '视图模式',
  two: '二维',
  three: '三维',
  rotate: '拖动或用方向键旋转',
  model: '消化系统三维示意图',
  noWebGL: '无法显示三维模型，请使用二维图谱。',
  loading: '正在加载三维图谱…',
  directory: '器官目录',
  categories: { all: '全部', hbp: '肝胆胰', gi: '胃肠道' },
  focus: '局部放大',
  reset: '恢复全图',
  functions: '主要功能',
  sources: '参考来源',
  flow: '胆汁流动',
  paths: phases,
  steps: ['两餐之间 · 储存', '进食之后 · 释放'],
  stop: ['停止储存动画', '停止释放动画'],
  front: '正面观',
  labels: '标注',
  diagram: '消化系统正面示意图',
  out: '缩小',
  in: '放大',
  notice: '解剖结构为简化示意，仅供健康科普学习，不能替代专业医疗建议。',
  tips: [
    '在二维图谱中筛选分类，点选器官或标注查看功能。手机上可左右滑动器官目录。',
    '用加减按钮围绕选中器官缩放。放大时自动隐藏标注，点击四角图标恢复全图。',
    '选择储存或释放查看胆汁流向。再次点击停止。动画演示典型路径，未展示所有分支。',
    '在三维视图中拖动或用方向键旋转，点选器官或标注查看详情。按 Home 恢复正面观。播放胆汁动画会切回二维。',
  ],
}
const en: typeof zh = {
  journey: 'Food through the digestive tract',
  route: 'Mouth → Stomach → Intestines → Elimination',
  pause: 'Pause',
  resume: 'Resume',
  replay: 'Replay',
  repeat: 'Loop',
  blood: 'Blood',
  lymph: 'Lymph',
  timing: 'Illustration only. Playback time is not digestion time.',
  done: 'Complete',
  language: 'Language',
  atlas: 'Anatomy Atlas',
  guide: 'User guide',
  close: 'Close',
  back: 'Back to atlas',
  system: 'Digestive System',
  view: 'View mode',
  two: '2D',
  three: '3D',
  rotate: 'Drag or use arrow keys',
  model: '3D digestive system',
  noWebGL: '3D unavailable. Use the 2D atlas.',
  loading: 'Loading 3D atlas…',
  directory: 'Organs',
  categories: { all: 'All', hbp: 'HBP', gi: 'GI tract' },
  focus: 'Zoom in',
  reset: 'Reset view',
  functions: 'Main functions',
  sources: 'References',
  flow: 'Bile flow',
  paths: ['Liver → Bile ducts → Gallbladder', 'Gallbladder → Bile ducts → Duodenum'],
  steps: ['Between meals · Storage', 'After meals · Release'],
  stop: ['Stop storage animation', 'Stop release animation'],
  front: 'Front view',
  labels: 'Labels',
  diagram: 'Front view of the digestive system',
  out: 'Zoom out',
  in: 'Zoom in',
  notice:
    'This simplified illustration is for education only and cannot replace professional medical advice.',
  tips: [
    'Filter the 2D atlas by category. HBP covers the liver, gallbladder, bile ducts and pancreas. GI tract covers the stomach and intestines. Select an organ or label to learn more. Swipe the list on mobile.',
    'Zoom around the selected organ with + and −. Labels hide when zoomed in. Use the four corners to reset the view.',
    'Select storage or release to see typical bile flow paths. Select again to stop. The animation omits some branches.',
    'Drag or use arrow keys to rotate the 3D model. Select an organ or label for details. Home resets the view. Bile flow plays in 2D.',
  ],
}
export const messages = { 'zh-CN': zh, en }
type Locale = keyof typeof messages
const key = 'humanhealth.language'
function initialLocale(): Locale {
  try {
    return localStorage.getItem(key) === 'en' ? 'en' : 'zh-CN'
  } catch {
    return 'zh-CN'
  }
}
export const useLanguage = create<{ locale: Locale; change: (locale: Locale) => void }>((set) => ({
  locale: initialLocale(),
  change: (locale) => {
    set({ locale })
    try {
      localStorage.setItem(key, locale)
    } catch {
      /* Storage can be blocked in private browsing. */
    }
  },
}))
