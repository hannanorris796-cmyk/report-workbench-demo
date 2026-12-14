export const defaults={education:'高等职业教育专科',major:'动物医学（410301）',industry:'',region:'京津冀',period:'近 5 年',depth:'标准分析'}

export function suggest(name:string){
  if(/动物|兽医/.test(name))return ['畜牧养殖','宠物医疗','动物防疫']
  if(/汽车/.test(name))return ['智能网联新能源汽车','新能源汽车','高端装备制造']
  if(/计算机|人工智能/.test(name))return ['人工智能产业','数字产业','机器人']
  if(/会计/.test(name))return ['现代服务业','数字产业']
  if(/建筑/.test(name))return ['智能建造','高端装备制造']
  return ['高端装备制造','机器人','新能源汽车']
}
