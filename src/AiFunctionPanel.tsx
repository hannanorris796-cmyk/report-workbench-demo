import { useState } from 'react'
import { BarChart3, Table2, Search, X, BookOpen, Plus, ArrowLeft } from 'lucide-react'
import './AiFunctionPanel.css'

export type FunctionKind = 'chart'|'table'|'policy'|'data'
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

const entries = [
  {kind:'policy' as const,name:'搜资料',icon:Search,description:'用一句话描述要找的政策或资料'},
  {kind:'chart' as const,name:'画图',icon:BarChart3,description:'选择图表和预设数据口径'},
  {kind:'table' as const,name:'做表格',icon:Table2,description:'选择可编辑的预设表格'},
]

export default function AiFunctionPanel({onUse,onClose,fullTemplates,chapterTemplates,promptTemplates,onTemplate,onCreatePrompt}:Props){
  const [kind,setKind]=useState<FunctionKind|null>(null)
  const [category,setCategory]=useState<'home'|'templates'|'create'>('home')
  const [query,setQuery]=useState('')
  const [params,setParams]=useState<Record<string,string>>({})
  const [newName,setNewName]=useState('')
  const [newText,setNewText]=useState('')
  const set=(key:string,value:string)=>setParams(current=>({...current,[key]:value}))
  const choose=(items:Choice[])=><>{items.filter(item=>`${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase())).map(item=><button className="ai-picker-choice" key={item.id} onClick={()=>onTemplate(item.id)}><span><strong>{item.name}</strong><small>{item.description}</small></span><span className="ai-picker-arrow">＋</span></button>)}</>
  const selected=entries.find(item=>item.kind===kind)
  const picker=(label:string,key:string,options:string[])=><label>{label}<select value={params[key]??options[0]} onChange={event=>set(key,event.target.value)}>{options.map(option=><option key={option}>{option}</option>)}</select></label>
  return <div className="ai-function-panel">
    <div className="ai-function-header"><div>{(kind||category!=='home')&&<button className="ai-picker-back" aria-label="返回功能列表" onClick={()=>{setKind(null);setCategory('home')}}><ArrowLeft size={16}/></button>}<strong>{selected?.name??(category==='templates'?'写作模板':category==='create'?'新建提示词模板':'添加到对话')}</strong></div><button onClick={onClose} aria-label="关闭功能面板"><X size={16}/></button></div>
    {kind?<><p>{selected?.description}</p><div className="ai-function-fields">
      {kind==='policy'&&<><label>查找内容<textarea value={params['自然语言要求']??''} onChange={event=>set('自然语言要求',event.target.value)} placeholder="例如：查找近三年广东省职业教育专业建设政策"/></label>{picker('发布时间','时间范围',['不限','近 1 年','近 3 年','近 5 年'])}<label>发布地区（可选）<input value={params['发布地区']??''} onChange={event=>set('发布地区',event.target.value)} placeholder="不填则不限地区"/></label></>}
      {kind==='chart'&&<>{picker('图表主题','图表主题',['区域产业对比','岗位需求趋势','技能需求分布'])}{picker('展示方式','图表类型',['柱状图','折线图','饼图'])}<p>横轴、纵轴和数据口径由图表主题确定，可在对话中补充要求。</p></>}
      {kind==='table'&&<>{picker('表格主题','表格主题',['区域产业对比','重点企业名录','岗位能力矩阵'])}<p>表格字段和数据口径由所选主题确定，生成后可在正文中编辑。</p></>}
    </div><div className="ai-function-actions"><button className="primary" onClick={()=>onUse(kind,params)}>添加到对话</button></div></>:category==='create'?<div className="ai-template-create"><label>模板名称<input value={newName} onChange={event=>setNewName(event.target.value)} placeholder="例如：区域岗位分析"/></label><label>写作规则<textarea value={newText} onChange={event=>setNewText(event.target.value)} placeholder="描述希望 AI 遵循的写作要求"/></label><button className="ai-picker-primary" disabled={!newName.trim()||!newText.trim()} onClick={()=>onCreatePrompt(newName.trim(),newText.trim())}>保存并添加到对话</button></div>:<><input className="ai-picker-search" aria-label="搜索功能或模板" value={query} onChange={event=>setQuery(event.target.value)} placeholder="搜索功能或模板…"/><div className="ai-picker-scroll">{category==='home'?<><div className="ai-picker-heading">功能</div>{entries.filter(item=>`${item.name} ${item.description}`.includes(query)).map(item=><button className="ai-picker-row" key={item.kind} onClick={()=>{setKind(item.kind);setParams({})}}><item.icon size={17}/><span>{item.name}</span><small>{item.description}</small>›</button>)}<button className="ai-picker-row" onClick={()=>setCategory('templates')}><BookOpen size={17}/><span>用模板</span><small>报告与章节写作规则</small>›</button></>:<><button className="ai-picker-create" onClick={()=>setCategory('create')}><Plus size={15}/> 新建提示词模板</button><div className="ai-picker-heading">整篇报告模板</div>{choose(fullTemplates)}<div className="ai-picker-heading">章节模板</div>{choose(chapterTemplates)}<div className="ai-picker-heading">提示词模板</div>{choose(promptTemplates)}</>}</div></>}
  </div>
}
