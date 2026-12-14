export type ChapterTemplate = { id:string; name:string; type:string; intro:string; scene:string; structure:string; dimensions:string; data:string; style:string; output:string; sectionContent?:string; builtIn?:boolean }

export const chapterSeed:ChapterTemplate[]=[
  {id:'cluster',name:'产业集群分析模板',type:'产业分析',intro:'从区域集聚、企业分布和重点领域展开',scene:'产业集群章节',structure:'概况 → 区域对比 → 专业启示',dimensions:'区域、企业、产业方向',data:'平台产业集群库、企业库',style:'证据先行，明确口径',output:'正文＋对比表',builtIn:true},
  {id:'enterprise',name:'重点企业分析模板',type:'企业分析',intro:'梳理重点企业和产业链位置',scene:'重点企业章节',structure:'筛选方法 → 企业画像 → 合作线索',dimensions:'区域、规模、业务',data:'平台企业库',style:'客观描述',output:'名录＋分析',builtIn:true},
  {id:'job',name:'岗位需求分析模板',type:'岗位分析',intro:'呈现岗位分布与招聘要求',scene:'岗位需求章节',structure:'样本说明 → 岗位分布 → 趋势',dimensions:'区域、岗位、时间',data:'平台岗位库',style:'区分样本与总体',output:'图表＋分析',builtIn:true},
  {id:'ability',name:'岗位能力分析模板',type:'能力分析',intro:'分析技能与职业素养',scene:'能力需求章节',structure:'岗位任务 → 技能要求 → 培养映射',dimensions:'岗位、技能、任务',data:'平台技能库',style:'面向教学应用',output:'能力矩阵＋正文',builtIn:true},
  {id:'fit',name:'专业适配分析模板',type:'专业建设',intro:'连接产业、岗位与课程',scene:'建设建议章节',structure:'证据 → 差距 → 改进建议',dimensions:'专业、课程、岗位',data:'平台专业与岗位库',style:'可执行、可复核',output:'建议清单',builtIn:true},
]
