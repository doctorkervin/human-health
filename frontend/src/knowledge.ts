import type { Organ, BodySystem } from './domain'
const base = 'https://www.niddk.nih.gov/health-information/digestive-diseases/'
const digestion = {
  publisher: 'NIH · NIDDK',
  title: 'Your Digestive System & How It Works',
  url: base + 'digestive-system-how-it-works',
}
const biliary = {
  publisher: 'NIH · NIDDK',
  title: 'Definition & Facts for Gallstones',
  url: base + 'gallstones/definition-facts',
}
export const digestive: BodySystem = {
  kind: 'system',
  id: 'digestive',
  name: '消化系统',
  summary: '将食物分解为可吸收的营养物质，并排出残渣。',
  sources: [digestion],
}
export const categories = ['all', 'hbp', 'gi'] as const
export type Category = (typeof categories)[number]
function organ<I extends string>(
  id: I,
  name: string,
  english: string,
  category: Exclude<Category, 'all'>,
  summary: string,
  functionText: string,
  ...extra: (typeof digestion)[]
) {
  return {
    kind: 'organ',
    systemId: digestive.id,
    id,
    name,
    english,
    category,
    summary,
    functionText,
    sources: [digestion, ...extra],
  } as const satisfies Organ
}
export const organs = [
  organ(
    'liver',
    '肝脏',
    'Liver',
    'hbp',
    '肝脏位于腹腔右上方，紧贴膈肌下方。它是消化系统中重要的实质性器官。',
    '产生胆汁，帮助消化脂肪。处理从小肠吸收的营养物质，并根据身体需要储存或分配。',
    biliary,
    {
      publisher: 'Johns Hopkins Medicine',
      title: 'Liver: Anatomy and Functions',
      url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/liver-anatomy-and-functions',
    },
  ),
  organ(
    'gallbladder',
    '胆囊',
    'Gallbladder',
    'hbp',
    '胆囊是位于肝脏下方的梨形小囊，通过胆囊管与胆道相连。',
    '在两餐之间储存胆汁。进食后收缩，将胆汁经胆管送入小肠。',
    biliary,
  ),
  organ(
    'duct',
    '胆管',
    'Bile ducts',
    'hbp',
    '胆管是连接肝脏、胆囊和小肠的一组管道。',
    '输送胆汁，让胆汁流向胆囊储存，或进入小肠参与消化。',
    biliary,
  ),
  organ(
    'pancreas',
    '胰腺',
    'Pancreas',
    'hbp',
    '胰腺是位于腹部的腺体，周围有胃和肠道等器官。',
    '分泌含有多种消化酶的胰液，帮助分解碳水化合物、脂肪和蛋白质。',
    {
      publisher: 'NIH · NCI',
      title: 'Pancreas',
      url: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/pancreas',
    },
  ),
  organ(
    'stomach',
    '胃',
    'Stomach',
    'gi',
    '胃是连接食管和小肠的中空肌性器官。',
    '通过肌肉收缩将食物和胃液混合，再将食糜逐步送入小肠。',
  ),
  organ(
    'small',
    '小肠',
    'Small intestine',
    'gi',
    '小肠连接胃和大肠，分为十二指肠、空肠和回肠。',
    '将食糜与消化液混合，吸收大部分营养物质和部分水分。',
  ),
  organ(
    'large',
    '大肠',
    'Large intestine',
    'gi',
    '大肠围绕部分小肠，包含盲肠、结肠和直肠等结构。',
    '吸收食物残渣中的水分，形成粪便并将其推向直肠。',
  ),
]
export type Id = (typeof organs)[number]['id']
export function visibleOrgans(category: Category) {
  return organs.filter((o) => category === 'all' || o.category === category)
}
export const phases: readonly [string, string] = ['肝脏 → 胆管 → 胆囊', '胆囊 → 胆管 → 十二指肠']

const englishText: Record<Id, { summary: string; functionText: string }> = {
  liver: {
    summary: 'The liver is a solid organ in the upper right abdomen, just below the diaphragm.',
    functionText:
      'It makes bile to help digest fats. It processes nutrients absorbed by the small intestine and stores or distributes them as needed.',
  },
  gallbladder: {
    summary:
      'The gallbladder is a pear-shaped sac beneath the liver. The cystic duct connects it to the biliary tract.',
    functionText:
      'It stores bile between meals. After you eat, it contracts to send bile through the bile ducts into the small intestine.',
  },
  duct: {
    summary: 'The bile ducts are tubes that connect the liver, gallbladder and small intestine.',
    functionText:
      'They carry bile to the gallbladder for storage or to the small intestine to aid digestion.',
  },
  pancreas: {
    summary: 'The pancreas is a gland in the abdomen, near the stomach and intestines.',
    functionText:
      'It releases digestive enzymes that help break down carbohydrates, fats and proteins.',
  },
  stomach: {
    summary: 'The stomach is a hollow, muscular organ between the esophagus and small intestine.',
    functionText:
      'Its muscles mix food with gastric juices and gradually release the mixture into the small intestine.',
  },
  small: {
    summary:
      'The small intestine connects the stomach to the large intestine. It consists of the duodenum, jejunum and ileum.',
    functionText:
      'It mixes partially digested food with digestive juices and absorbs most nutrients and some water.',
  },
  large: {
    summary:
      'The large intestine surrounds part of the small intestine. It includes the cecum, colon and rectum.',
    functionText: 'It absorbs water from waste, forms stool and moves it toward the rectum.',
  },
}
export function localizeOrgan(organ: (typeof organs)[number], locale: 'zh-CN' | 'en') {
  return locale === 'en' ? { ...organ, name: organ.english, ...englishText[organ.id] } : organ
}
