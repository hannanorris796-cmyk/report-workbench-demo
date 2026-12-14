import { useState } from 'react'
import { BarChart3, Table2, Search, Database, X, Sparkles, BookOpen, FileText, Plus, ArrowLeft } from 'lucide-react'
import './AiFunctionPanel.css'

export type FunctionKind = 'chart'|'table'|'policy'|'data'
const specs = {
  chart:{name:'帮我画图',icon:BarChart3,intro:'把当前报告或平台数据整理成可阅读的图表，并说明指标口径。',scene:'适合比较区域、年份和岗位趋势；需要确定维度与指标。',result:'生成图表及文字解读',fields:[['图表类型','柱状图'],['数据维度','区域'],['横轴字段','地区'],['纵轴指标','企业数'],['分组方式','产业链环节'],['区域范围','全国'],['时间范围','近 3 年']]},
  table:{name:'帮我做表格',icon:Table2,intro:'按指定主题整理结构化数据，形成可继续编辑的报告表格。',scene:'适合企业名录、区域对比和岗位能力矩阵。',result:'生成表格和来源说明',fields:[['表格主题','区域产业对比'],['数据范围','平台样本'],['行字段','地区'],['列字段','产业链环节'],['展示指标','企业数'],['排序方式','按企业数降序']]},
  policy:{name:'帮我搜政策',icon:Search,intro:'检索相关政策线索，按地区、级别和时间梳理要点。',scene:'适合写政策背景、专业建设依据；也可以直接用自然语言描述要求。',result:'生成政策清单和引用建议',fields:[['政策关键词','职业教育'],['发布地区','全国'],['政策级别','国家级'],['发布部门','教育部门'],['时间范围','近 3 年'],['政策类型','专业建设']]},
  data:{name:'帮我查数据',icon:Database,intro:'从平台演示数据中查找指标，并标注统计范围和来源。',scene:'适合补充产业、企业、岗位和专业布点证据；也可以直接描述问题。',result:'生成数据表和口径说明',fields:[['数据类型','产业数据'],['数据指标','企业数'],['专业或产业链','新能源汽车'],['区域','全国'],['统计时间范围','近 3 年'],['数据粒度','省份']]},
} as const

type Choice={id:string;name:string;description:string}
type Props={
  onUse:(kind:FunctionKind,params:Record<string,string>)=>void
  onClose:()=>void
  skills:Choice[]
  fullTemplates:Choice[]
  chapterTemplates:Choice[]
  promptTemplates:Choice[]
  onSkill:(name:string)=>void
  onTemplate:(id:string)=>void
  onReference:()=>void
  onCreatePrompt:(name:string,text:string)=>void
}

export default function AiFunctionPanel({onUse,onClose,skills,fullTemplates,chapterTemplates,promptTemplates,onSkill,onTemplate,onReference,onCreatePrompt}:Props){
  const [kind,setKind]=useState<FunctionKind|null>(null)
  const [params,setParams]=useState<Record<string,string>>({})
  const [preview,setPreview]=useState(false)
  const [naturalRequest,setNaturalRequest]=useState('')
  const [category,setCategory]=useState<'home'|'skills'|'templates'|'create'>('home')
  const [query,setQuery]=useState('')
  const [newName,setNewName]=useState('')
  const [newText,setNewText]=useState('')
  const spec=kind?specs[kind]:null
  const value=(field:string,initial:string)=>params[field]??initial
  const matches=(item:Choice)=>`${item.name} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase())
  const choice=(item:Choice,action:()=>void)=><button className="ai-picker-choice" key={item.id} onClick={action}><span><strong>{item.name}</strong><small>{item.description}</small></span><span className="ai-picker-arrow">＋</span></button>
  return <div className="ai-function-panel"><div className="ai-function-header"><div>{(kind||category!=='home')&&<button className="ai-picker-back" aria-label="返回功能列表" onClick={()=>{setKind(null);setCategory('home');setQuery('')}}><ArrowLeft size={16}/></button>}<strong>{spec?.name??({home:'添加到对话',skills:'选择 Skill',templates:'选择写作模板',create:'新建提示词模板'}[category])}</strong></div><button onClick={onClose} aria-label="关闭功能面板"><X size={16}/></button></div>{spec?<><p>{spec.intro}</p><p><b>适用场景：</b>{spec.scene}</p><p><b>结果：</b>{spec.result}</p><div className="ai-function-fields">{spec.fields.map(([field,initial])=><label key={field}>{field}<input value={value(field,initial)} onChange={event=>{setParams(current=>({...current,[field]:event.target.value}));setPreview(false)}}/></label>)}</div>{(kind==='policy'||kind==='data')&&<label className="ai-natural-request">也可以直接描述要求<textarea value={naturalRequest} onChange={event=>setNaturalRequest(event.target.value)} placeholder={kind==='policy'?'例如：查找近三年广东省职业教育专业建设政策':'例如：查询广东和江苏近三年相关岗位数量'}/></label>}{preview&&<div className="ai-function-preview"><strong>预览</strong>{kind==='chart'?<div className="mock-bars">{[62,83,47,96].map((height,index)=><div key={index}><i style={{height:height+'%'}}/><span>{['广东','江苏','浙江','其他'][index]}</span></div>)}</div>:kind==='table'?<table><tbody><tr><th>{value('行字段','地区')}</th><th>{value('展示指标','企业数')}</th></tr><tr><td>广东</td><td>148,726</td></tr><tr><td>江苏</td><td>105,676</td></tr></tbody></table>:<p>{kind==='policy'?'将检索政策名称、发布部门与发布时间；正式引用前需核验原文。':'来源：平台演示数据库；统计范围和样本口径随查询条件调整。'}</p>}</div>}<div className="ai-function-actions"><button onClick={()=>setPreview(true)}>预览</button><button className="primary" onClick={()=>onUse(kind!,{...Object.fromEntries(spec.fields.map(([field,initial])=>[field,value(field,initial)])),...(naturalRequest.trim()?{'自然语言要求':naturalRequest.trim()}:{})})}>加入对话</button></div></>:category==='create'?<div className="ai-template-create"><label>模板名称<input value={newName} onChange={event=>setNewName(event.target.value)} placeholder="例如：区域岗位分析"/></label><label>写作规则<textarea value={newText} onChange={event=>setNewText(event.target.value)} placeholder="描述希望 AI 遵循的写作要求"/></label><button className="ai-picker-primary" disabled={!newName.trim()||!newText.trim()} onClick={()=>onCreatePrompt(newName.trim(),newText.trim())}>保存并添加到对话</button></div>:<><input className="ai-picker-search" aria-label="搜索功能、Skill 或模板" value={query} onChange={event=>setQuery(event.target.value)} placeholder="搜索功能、Skill 或模板…"/>{category==='home'?<div className="ai-picker-scroll"><div className="ai-picker-heading">添加</div><button className="ai-picker-row" onClick={()=>setCategory('skills')}><Sparkles size={17}/><span>Skill 技能</span><small>分析能力</small>›</button><button className="ai-picker-row" onClick={()=>setCategory('templates')}><BookOpen size={17}/><span>写作模板</span><small>可扩展</small>›</button><button className="ai-picker-row" onClick={onReference}><FileText size={17}/><span>参考资料与政策</span>›</button><div className="ai-picker-heading">报告功能</div>{(Object.keys(specs) as FunctionKind[]).filter(key=>`${specs[key].name} ${specs[key].intro}`.includes(query)).map(key=>{const item=specs[key];return <button className="ai-picker-row" key={key} onClick={()=>{setKind(key);setParams({});setPreview(false)}}><item.icon size={17}/><span>{item.name}</span>›</button>})}</div>:category==='skills'?<div className="ai-picker-scroll">{skills.filter(matches).map(item=>choice(item,()=>onSkill(item.name)))}{!skills.some(matches)&&<p>没有匹配的 Skill</p>}</div>:<div className="ai-picker-scroll"><button className="ai-picker-create" onClick={()=>setCategory('create')}><Plus size={15}/> 新建提示词模板</button>{[["整篇报告模板",fullTemplates],["章节模板",chapterTemplates],["提示词模板",promptTemplates]] .map(([label,items])=><div key={label as string}><div className="ai-picker-heading">{label as string}</div>{(items as Choice[]).filter(matches).map(item=>choice(item,()=>onTemplate(item.id)))}</div>)}</div>}</>}</div>
}
