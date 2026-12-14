export type OutlineItem = { id:string; title:string; level:1|2|3; prompt:string; number:string; group:string; recommended?:boolean; warning?:string }
export type Group = { id:string; title:string; items:OutlineItem[] }
const item=(id:string,title:string,group:string,recommended=true,warning?:string):OutlineItem=>({id,title,level:2,prompt:'',number:id,group,recommended,warning})
export const animalOutlineGroups:Group[]=[
  {id:'abstract',title:'摘要',items:[item('abstract','摘要','摘要')]},
  {id:'1',title:'调研背景与方法',items:[item('1.1','背景与目的','一、调研背景与方法'),item('1.2','数据与方法','一、调研背景与方法')]},
  {id:'2',title:'产业发展现状与趋势',items:[item('2.1','政策与战略导向','二、产业发展现状与趋势'),item('2.2','产业链全景','二、产业发展现状与趋势',false),item('2.3','产业规模、结构与区域布局','二、产业发展现状与趋势'),item('2.4','技术与业界趋势','二、产业发展现状与趋势')]},
  {id:'3',title:'产业人才需求分析',items:[item('3.1','需求总量与增长趋势','三、产业人才需求分析'),item('3.2','岗位体系与层次结构','三、产业人才需求分析'),item('3.3','能力与证书要求','三、产业人才需求分析'),item('3.4','用人企业画像与合作对象','三、产业人才需求分析')]},
  {id:'4',title:'人才供给现状与供需矛盾',items:[item('4.1','区域院校布局与毕业生供给','四、人才供给现状与供需矛盾'),item('4.2','毕业生就业质量与培养内容对照','四、人才供给现状与供需矛盾',false,'需要参考人培方案撰写 · 需要参考本专业就业情况撰写'),item('4.3','结构性矛盾','四、人才供给现状与供需矛盾',false,'需要参考人培方案撰写')]},
  {id:'5',title:'专业（群）与产业适配分析',items:[item('5.1','专业组群设置','五、专业（群）与产业适配分析'),item('5.2','办学基础支撑','五、专业（群）与产业适配分析',false,'需要参考人培方案撰写'),item('5.3','目标可达成性与保障','五、专业（群）与产业适配分析')]},
  {id:'6',title:'调研结论',items:[item('6.1','调研结论','六、调研结论')]},
  {id:'7',title:'专业建设建议',items:[item('7.1','培养定位','七、专业建设建议'),item('7.2','培养方案调整','七、专业建设建议'),item('7.3','资源与机制','七、专业建设建议')]},
  {id:'8',title:'专业适配典型工作岗位画像',items:[item('8.1','养殖技术员','八、专业适配典型工作岗位画像'),item('8.2','水产技术员','八、专业适配典型工作岗位画像'),item('8.3','宠物美容师','八、专业适配典型工作岗位画像'),item('8.4','养殖生产技术员','八、专业适配典型工作岗位画像',false),item('8.5','宠物医生助理','八、专业适配典型工作岗位画像',false),item('8.6','兽医','八、专业适配典型工作岗位画像',false),item('8.7','猪场技术员','八、专业适配典型工作岗位画像',false),item('8.8','兽医助理','八、专业适配典型工作岗位画像',false)]},
]
export const animalOutline=animalOutlineGroups.flatMap(group=>group.items)
export const recommendedAnimalOutline=animalOutline.filter(chapter=>chapter.recommended)

