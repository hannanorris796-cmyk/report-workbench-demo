import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown, Copy, Download, FileText, ArrowLeft, LoaderCircle, Plus, Save, Search, Sparkles, Trash2, Upload } from 'lucide-react'
import { chapterSeed, type ChapterTemplate } from './chapterSeed'
import './GenerationWorkflow.css'

export type GeneratedSection = { id:string; number:string; title:string; group:string; content:string; html?:string; custom?:boolean; hasData?:boolean }
export type DemoReport = { id:string; title:string; createdAt:string; updatedAt?:string; sections:GeneratedSection[]; mode:'standard'|'auto'|'semi'; status?:'draft'|'generating'|'completed'; progress?:number; generationStartedAt?:number; templateName?:string; meta?:{education:string;major:string;industry:string;region:string;period:string;depth:string;jobCategories?:string[];materials?:Material[];outline?:DraftChapter[];fullId?:string;prompt?:string} }
type DraftChapter = { id:string; title:string; level:1|2|3; templateId?:string; prompt:string; number?:string; group?:string; data?:string }
type FullTemplate = { id:string; name:string; intro:string; scene:string; style:string; format:string; charts:string; chapters:DraftChapter[]; builtIn?:boolean }
type PromptTemplate = { id:string; name:string; scope:'report'|'chapter'; text:string; builtIn?:boolean }
type AgentUse = { chapter:string; skill:string; reason:string; data:string }
type Props = { currentReport:DemoReport; initialPage?:'list'|'create'|'library'|'upload'; onOpenReport:(report:DemoReport)=>void; onClose:()=>void }

const id=()=>`${Date.now()}-${Math.random().toString(36).slice(2,6)}`
const store=<T,>(key:string,fallback:T):T=>{try{const value=localStorage.getItem(key);return value?JSON.parse(value) as T:fallback}catch{return fallback}}
const chapters:DraftChapter[]=[
  {id:'c1',title:'调研背景与目的',level:1,prompt:'说明调研目标与产业背景'},
  {id:'c2',title:'产业集群与发展现状',level:2,prompt:'分析区域产业集聚特征'},
  {id:'c3',title:'重点企业与岗位需求',level:2,prompt:'结合企业和岗位样本识别需求'},
  {id:'c4',title:'岗位能力与技能需求',level:2,prompt:'归纳能力要求及变化趋势'},
  {id:'c5',title:'专业适配与建设建议',level:1,prompt:'提出可执行的专业建设建议'},
]
const outlineGroups:[string,[string,string,string?][]][]=[
  ['一、调研背景与方法',[['1.1','调研背景与目的'],['1.2','专业定位与特色'],['1.3','调研内容与方法']]],
  ['二、产业人才需求分析',[['2.1.1','产业链岗位分布现状','招聘岗位大数据'],['2.1.2','产业集群与发展状况','产业供需分布'],['2.1.3','产业人才需求评估','招聘岗位大数据'],['2.2.1','重点企业名录','企业库'],['2.2.2','企业规模构成','企业库'],['2.2.3','企业区域分布','企业库'],['2.3','区域人才供需分布','产业供需分布'],['2.4','人才需求年度趋势','招聘需求趋势']]],
  ['三、岗位与能力需求分析',[['3.1.1','学历与经验要求分布','招聘岗位大数据'],['3.1.2','重点城市需求分布','招聘需求趋势'],['3.1.3','岗位薪资分布','招聘需求趋势'],['3.2.1','硬技能需求 TOP20','岗位技能画像'],['3.2.2','软技能与职业素养','岗位技能画像'],['3.2.3','职业证书要求','证书库'],['3.2.4','技能趋势（新增与消亡）','技能趋势库']]],
  ['四、专业布局与建设建议',[['4.1','专业开设院校分布','院校专业库'],['4.2','专业发展趋势','院校专业库'],['4.3','区域产教匹配分析','产业供需分布']]],
  ['五、结论与建议',[['5.1','主要发现'],['5.2.1','课程体系初步建议'],['5.2.2','实践教学与证书衔接建议'],['5.2.3','师资与教学资源建议'],['5.2.4','产教融合策略建议']]],
]
const outlineSeed:DraftChapter[]=outlineGroups.flatMap(([group,items])=>items.map(([number,title,data])=>({id:number,title,level:number.split('.').length===2?2:3,prompt:'',number,group,data})))
const fullSeed:FullTemplate[]=[
  {id:'standard',name:'标准专业调研报告',intro:'完整的产业、岗位、能力与专业建设分析结构',scene:'高校专业优化与产业适配',style:'客观、审慎、面向高校决策',format:'三级标题；结论附数据口径',charts:'产业分布表、岗位趋势图',chapters,builtIn:true},
  {id:'industry',name:'产业发展分析报告',intro:'聚焦产业链、企业和区域发展趋势',scene:'产业发展调研',style:'数据先行、结论审慎',format:'章节标题与数据说明',charts:'产业分布图、企业对比表',chapters:chapters.filter(item=>['c1','c2','c3','c5'].includes(item.id)),builtIn:true},
  {id:'jobs',name:'岗位需求分析报告',intro:'聚焦招聘样本、岗位结构与能力要求',scene:'岗位需求调研',style:'客观、突出样本口径',format:'章节标题与岗位证据',charts:'岗位趋势图、能力矩阵',chapters:chapters.filter(item=>['c1','c3','c4','c5'].includes(item.id)),builtIn:true},
  {id:'skills',name:'职业能力分析报告',intro:'梳理岗位任务、技能与职业证书',scene:'能力标准调研',style:'清晰、可追溯',format:'章节标题与能力映射',charts:'技能矩阵',chapters:chapters.filter(item=>['c1','c4','c5'].includes(item.id)),builtIn:true},
  {id:'major',name:'专业适配分析报告',intro:'对照产业需求分析专业培养定位',scene:'专业建设决策',style:'审慎、面向行动',format:'章节标题与建议',charts:'专业岗位适配表',chapters,builtIn:true},
  {id:'regional',name:'区域人才供需报告',intro:'比较区域产业布局与人才需求',scene:'区域人才调研',style:'区域对比、注明口径',format:'章节标题与区域对比',charts:'区域对比表、需求趋势图',chapters:chapters.filter(item=>['c1','c2','c3','c4','c5'].includes(item.id)),builtIn:true},
]
const promptSeed:PromptTemplate[]=[{id:'p1',name:'审慎证据型写法',scope:'report',text:'先说明数据范围和统计口径，再给出专业建设建议；避免把招聘样本直接推断为人才缺口。',builtIn:true},{id:'p2',name:'区域岗位分析',scope:'chapter',text:'突出本地区岗位类型、技能要求和学校课程之间的对应关系。',builtIn:true}]
import {defaults, suggest} from './reportDefaults'
import {Scope, Materials, type Material} from './ReportForm'
import {ReportOutline} from './ReportOutline'
import {animalOutlineGroups, recommendedAnimalOutline} from './reportOutlineData'
import './ReportPages.css'
function formatTime(raw:string){
 const d=new Date(raw)
 if(isNaN(d.getTime()))return raw
 const pad=(n:number)=>String(n).padStart(2,'0')
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
function inferSkills(chapter:DraftChapter,requirement:string):AgentUse[] {const text=[chapter.title,chapter.prompt,requirement].join(' ');const uses:AgentUse[]=[];if(/产业|集群|区域/.test(text))uses.push({chapter:chapter.title,skill:'产业集群分析',reason:'章节需要区域与产业结构证据',data:'平台产业集群库'});if(/企业/.test(text))uses.push({chapter:chapter.title,skill:'重点企业分析',reason:'章节涉及企业画像与分布',data:'平台企业库'});if(/岗位|招聘/.test(text))uses.push({chapter:chapter.title,skill:'岗位需求分析',reason:'章节涉及岗位需求样本',data:'平台岗位库'});if(/技能|能力|任务/.test(text))uses.push({chapter:chapter.title,skill:'技能需求分析',reason:'章节涉及技能与工作任务',data:'平台技能库'});if(/专业|课程|培养/.test(text))uses.push({chapter:chapter.title,skill:'专业适配分析',reason:'章节需要映射专业培养目标',data:'平台专业与岗位库'});return uses.length?uses:[{chapter:chapter.title,skill:'标准报告写作',reason:'整理章节内容与写作规范',data:'报告参数与模板规则'}]}

export default function GenerationWorkflow({currentReport,initialPage='list',onOpenReport}:Props){
  const [page,setPage]=useState<'list'|'create'|'library'|'upload'>(initialPage)
  const [mode,setMode]=useState<'auto'|'semi'>('auto')
  const [base,setBase]=useState(defaults)
  const [moreMajors,setMoreMajors]=useState<string[]>([])
  const [moreRegions,setMoreRegions]=useState<string[]>([])
  const [advanced,setAdvanced]=useState(true)
  const [materials,setMaterials]=useState<Material[]>([])
  const [editing,setEditing]=useState<DemoReport>()
  const shell=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(shell.current)shell.current.scrollTop=0},[page])
  const [fullTemplates,setFullTemplates]=useState<FullTemplate[]>(()=>{const saved=store<FullTemplate[]>('rw-full-templates',[]);return [...fullSeed.filter(item=>!saved.some(old=>old.id===item.id)),...saved]})
  const [chapterTemplates,setChapterTemplates]=useState<ChapterTemplate[]>(()=>{const saved=store<ChapterTemplate[]>('rw-chapter-templates',[]);return [...chapterSeed.filter(item=>!saved.some(savedItem=>savedItem.id===item.id)),...saved]})
  const [prompts,setPrompts]=useState<PromptTemplate[]>(()=>store('rw-prompt-templates',promptSeed))
  const [reports,setReports]=useState<DemoReport[]>(()=>store('rw-reports',[currentReport]))
  const [fullId,setFullId]=useState('standard')
  const [draft,setDraft]=useState<DraftChapter[]>(structuredClone(recommendedAnimalOutline))
  const [reportName,setReportName]=useState('')
  const [jobCategories,setJobCategories]=useState<string[]>(['核心关键'])
  const [reportSearch,setReportSearch]=useState('')
  const [reportFilter,setReportFilter]=useState<'all'|'draft'|'generating'|'completed'>('all')
  const [globalPrompt,setGlobalPrompt]=useState('')
  const [assetTab,setAssetTab]=useState<'full'|'chapter'|'prompt'>('full')
  const [detailId,setDetailId]=useState('standard')
  const [editingAsset,setEditingAsset]=useState(false)
  const [newPromptName,setNewPromptName]=useState('')
  const [uploadFile,setUploadFile]=useState<File|null>(null)
  const [assetSearch,setAssetSearch]=useState('')
  const [uploadError,setUploadError]=useState('')
  const [extractStep,setExtractStep]=useState(-1)
  const [extractedName,setExtractedName]=useState('')
  const [extractedStyle,setExtractedStyle]=useState('客观、数据驱动')
  const [extractedChapters,setExtractedChapters]=useState<DraftChapter[]>(structuredClone(chapters))
  const [checkedChapters,setCheckedChapters]=useState<string[]>([])
  const [notice,setNotice]=useState('')
  const fileInput=useRef<HTMLInputElement>(null)
  const timer=useRef<number|null>(null)
  useEffect(()=>{localStorage.setItem('rw-full-templates',JSON.stringify(fullTemplates))},[fullTemplates])
  useEffect(()=>{localStorage.setItem('rw-chapter-templates',JSON.stringify(chapterTemplates))},[chapterTemplates])
  useEffect(()=>{localStorage.setItem('rw-prompt-templates',JSON.stringify(prompts))},[prompts])
  useEffect(()=>{localStorage.setItem('rw-reports',JSON.stringify(reports))},[reports])
  useEffect(()=>{
    const interval=window.setInterval(()=>setReports(items=>{
      if(!items.some(report=>report.status==='generating'))return items
      return items.map(report=>{
        if(report.status!=='generating')return report
        const progress=Math.min(100,Math.floor((Date.now()-(report.generationStartedAt??Date.now()))/5000*100))
        if(progress===(report.progress??0)&&progress<100)return report
        return {...report,progress,status:progress>=100?'completed' as const:'generating' as const,updatedAt:progress>=100?new Date().toLocaleString('zh-CN'):report.updatedAt}
      })
    }),250)
    return()=>window.clearInterval(interval)
  },[])

  useEffect(()=>()=>{if(timer.current!==null)window.clearInterval(timer.current)},[])
  useEffect(()=>{if(!notice)return;const timeout=setTimeout(()=>setNotice(''),3000);return()=>clearTimeout(timeout)},[notice])
  const selectedFull=fullTemplates.find(item=>item.id===fullId)
  const assets=assetTab==='full'?fullTemplates:assetTab==='chapter'?chapterTemplates:prompts
  const detail=assets.find(item=>item.id===detailId)??assets[0]
  const updateBase=(key:keyof typeof defaults,value:string)=>setBase(current=>({...current,[key]:value}))
  const openCreate=(report?:DemoReport)=>{
    const meta=report?.meta
    setEditing(report);setPage('create');setAdvanced(true);setMoreMajors([]);setMoreRegions([])
    setMode(report?.mode==='semi'?'semi':'auto')
    setBase(meta?{...meta,region:meta.region==='全国'?'':meta.region}:defaults)
    setMaterials(meta?.materials??[]);setJobCategories(meta?.jobCategories??['核心关键'])
    setFullId(meta?.fullId??'standard');setGlobalPrompt(meta?.prompt??'')
    setDraft(structuredClone(meta?.outline??(meta?.major&&!/动物|兽医/.test(meta.major)?outlineSeed:recommendedAnimalOutline)));setReportName(report?.title??'')
  }
  const title=reportName.trim()||base.major.split('（')[0]+'专业（群）产业适配分析报告'
  const effectiveIndustry=base.industry||suggest(base.major).join('、')
  const meta={...base,industry:effectiveIndustry,jobCategories,materials,outline:draft,fullId,prompt:globalPrompt}
  const chooseFull=(templateId:string)=>{setFullId(templateId);const template=fullTemplates.find(item=>item.id===templateId);setDraft(structuredClone(templateId==='standard'?(/动物|兽医/.test(base.major)?recommendedAnimalOutline:outlineSeed):template?.chapters??[]))}
  const openLibrary=(tab:'full'|'chapter'|'prompt')=>{setAssetTab(tab);setDetailId((tab==='full'?fullTemplates:tab==='chapter'?chapterTemplates:prompts)[0]?.id??'');setEditingAsset(false);setPage('library')}
  const savePrompt=(scope:'report'|'chapter',text:string)=>{if(!text.trim()){setNotice('请先填写提示词');return}const name=newPromptName.trim()||`${scope==='report'?'整篇':'章节'}提示词 ${prompts.length+1}`;const item:PromptTemplate={id:id(),name,scope,text:text.trim()};setPrompts(items=>[...items,item]);setNewPromptName('');setNotice('提示词已保存到提示词库')}
  const startRun=()=>{
    if(!base.major.trim()||!effectiveIndustry.trim()){setNotice('请填写专业与产业链');return}
    if(!base.region||base.region==='全国'){setNotice('请选择经济区或省份');return}
    if((new Set([base.major,...moreMajors])).size*(new Set([base.region,...moreRegions])).size>12){setNotice('单次最多创建 12 份报告，请减少专业或区域');return}
    const plan=structuredClone(draft)
    if(!plan.length){setNotice('请先添加至少一个章节');return}
    const sections:GeneratedSection[]=plan.map((item,index)=>{
      const group=item.group??(index+1)+'、'+item.title
      const template=chapterTemplates.find(value=>value.id===item.templateId)
      const used=[...new Set(inferSkills(item,[globalPrompt,...jobCategories].join(' ')).map(value=>value.skill))].join('、')
      const requirement=[globalPrompt,materials.length?'补充材料：'+materials.map(x=>x.name).join('、'):'',jobCategories.length?'岗位分类：'+jobCategories.join('、'):'',item.prompt,template?.structure].filter(Boolean).join('；')
      return {id:item.id==='abstract'?'report-abstract':id(),number:item.id==='abstract'?'':item.number??String(index+1),title:item.title,group,custom:true,hasData:/产业|企业|岗位/.test(item.title),content:'【Mock Agent 生成】'+item.title+'\n围绕'+base.major+'与'+effectiveIndustry+'产业链，在'+base.region+'范围内分析'+base.period+'的公开可追溯样本与平台演示数据。\n写作要求：'+(requirement||'使用系统默认写作规范')+'。\nAgent 编排：'+used+'。正式报告需核对原始数据来源、统计时间与样本口径。'}
    })
    const now=new Date().toLocaleString('zh-CN')
    const majors=[...new Set([base.major,...moreMajors])]
    const regions=[...new Set([base.region,...moreRegions])]
    const batch=majors.length*regions.length>1
    const generated:DemoReport[]=majors.flatMap(major=>regions.map(region=>{
      const industry=major===base.major?effectiveIndustry:suggest(major).join('、')
      const reportTitle=batch?(reportName.trim()?reportName.trim()+' · '+major.split('（')[0]+' · '+region:major.split('（')[0]+' · '+region+'产业适配分析报告'):title
      return {id:!batch&&editing?.id?editing.id:id(),title:reportTitle,createdAt:!batch&&editing?.createdAt?editing.createdAt:now,updatedAt:now,sections:sections.map(section=>({...section,id:section.id==='report-abstract'||section.id==='report-references'?section.id:id(),content:section.content.replaceAll(base.major,major).replaceAll(effectiveIndustry,industry).replaceAll(base.region,region)})),mode,status:'generating' as const,progress:0,generationStartedAt:Date.now(),templateName:selectedFull?.name??'标准专业调研报告',meta:{...meta,major,region,industry,materials:major===base.major?materials:[]}}
    }))
    setReports(items=>[...generated,...items.filter(value=>!generated.some(report=>report.id===value.id))])
    setReportFilter('all');setReportSearch('');setPage('list')
    setNotice(batch?`已创建 ${generated.length} 份报告，正在生成`:'报告已加入列表，正在生成')
  }
  const saveDraft=()=>{if(!base.major.trim()||!effectiveIndustry.trim()){setNotice('请填写专业与产业链');return}const now=new Date().toLocaleString('zh-CN');const report:DemoReport={id:editing?.id??id(),title,createdAt:editing?.createdAt??now,updatedAt:now,sections:draft.map((item,index)=>({id:item.id==='abstract'?'report-abstract':id(),number:item.id==='abstract'?'':item.number??String(index+1),title:item.title,group:item.group??`${index+1}、${item.title}`,content:'',custom:true})),mode,status:'draft',templateName:selectedFull?.name??'标准专业调研报告',meta};setReports(items=>[report,...items.filter(x=>x.id!==report.id)]);setReportFilter('all');setReportSearch('');setPage('list');setNotice('草稿已保存')}
  const exportReport=(report:DemoReport)=>{const escape=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');const html='<html><meta charset="utf-8"><body><h1>'+escape(report.title)+'</h1>'+report.sections.map(item=>'<h2>'+escape(item.number+' '+item.title)+'</h2><p>'+escape(item.content)+'</p>').join('')+'</body></html>';const url=URL.createObjectURL(new Blob([html],{type:'application/msword'}));const link=document.createElement('a');link.href=url;link.download=report.title+'.doc';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const deleteReport=(report:DemoReport)=>{if(!window.confirm(`删除「${report.title}」？此操作将从本地报告列表移除。`))return;setReports(items=>items.filter(item=>item.id!==report.id))}
  const visibleReports=reports.filter(report=>{const status=report.status??'completed';return(reportFilter==='all'||reportFilter===status)&&`${report.title} ${report.meta?.major??''} ${report.meta?.industry??''}`.toLowerCase().includes(reportSearch.toLowerCase())})
  const acceptFile=(file?:File)=>{if(!file)return;const lower=file.name.toLowerCase();if(!lower.endsWith('.docx')&&!lower.endsWith('.pdf')){setUploadError('仅支持 .docx 或 .pdf；此文件无法进入模拟解析。');setUploadFile(null);return}if(file.size===0){setUploadError('文件为空，无法解析。');setUploadFile(null);return}setUploadError('');setUploadFile(file);setExtractedName(file.name.replace(/\.(docx|pdf)$/i,'')+' · 结构模板');setExtractedChapters(structuredClone(chapters));setCheckedChapters([]);setExtractStep(0);let next=0;if(timer.current!==null)window.clearInterval(timer.current);timer.current=window.setInterval(()=>{next++;setExtractStep(next);if(next>=6&&timer.current!==null){window.clearInterval(timer.current);timer.current=null}},420)}
  const saveExtract=(kind:'full'|'chapter')=>{if(!uploadFile||extractStep<6)return;if(kind==='full'){const item:FullTemplate={id:id(),name:extractedName.trim()||'导入报告结构模板',intro:'从上传报告提取的结构与写作规则草稿',scene:'参考报告结构复用',style:extractedStyle,format:'按章节层级与写作规范输出',charts:'动态数据占位，不固定历史数值',chapters:extractedChapters.map(chapter=>({...chapter,prompt:chapter.prompt||'使用动态数据，不复用原报告结论'}))};setFullTemplates(items=>[...items,item]);setDetailId(item.id);setAssetTab('full');setNotice('整篇报告模板已保存')}else{const selected=extractedChapters.filter(item=>checkedChapters.includes(item.id));if(!selected.length){setNotice('请先勾选需要保存的章节模板');return}const items:ChapterTemplate[]=selected.map(item=>({id:id(),name:item.title+'模板',type:'导入章节',intro:'从已有报告提取的分析方法草稿',scene:item.title,structure:item.prompt||'背景 → 数据分析 → 结论',dimensions:'区域、时间、专业',data:'动态数据占位；不固定原报告历史数值',style:extractedStyle,output:'正文与图表说明'}));setChapterTemplates(current=>[...current,...items]);setDetailId(items[0].id);setAssetTab('chapter');setNotice(`已保存 ${items.length} 个选中的章节模板`)}setPage('library')}
  const copyAsset=()=>{if(!detail)return;const copy={...detail,id:id(),name:detail.name+'（副本）',builtIn:false};if(assetTab==='full')setFullTemplates(items=>[...items,copy as FullTemplate]);else if(assetTab==='chapter')setChapterTemplates(items=>[...items,copy as ChapterTemplate]);else setPrompts(items=>[...items,copy as PromptTemplate]);setDetailId(copy.id);setNotice('已复制模板')}
  const deleteAsset=()=>{if(!detail||detail.builtIn){setNotice('系统内置资产不可删除，可先复制后修改');return}if(assetTab==='full')setFullTemplates(items=>items.filter(item=>item.id!==detail.id));else if(assetTab==='chapter')setChapterTemplates(items=>items.filter(item=>item.id!==detail.id));else setPrompts(items=>items.filter(item=>item.id!==detail.id));setDetailId('');setNotice('已删除')}
  const extractCurrent=()=>{setUploadFile(new File(['当前报告结构'],'当前报告.docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));setExtractedName(currentReport.title+'模板');setExtractedStyle('客观、审慎');setExtractedChapters(currentReport.sections.filter(section=>section.id!=='report-abstract'&&section.id!=='report-references'&&!section.group.startsWith('附录 ')).map(section=>({id:section.id,title:section.title,level:section.number.split('.').length>2?3:2,prompt:section.content.slice(0,70)})));setCheckedChapters([]);setExtractStep(6);setPage('upload')}
  const editDetail=(field:string,value:string)=>{if(!detail)return;if(assetTab==='full')setFullTemplates(items=>items.map(item=>item.id===detail.id?{...item,[field]:value}:item));else if(assetTab==='chapter')setChapterTemplates(items=>items.map(item=>item.id===detail.id?{...item,[field]:value}:item));else setPrompts(items=>items.map(item=>item.id===detail.id?{...item,[field]:value}:item))}

  const activeOutlineGroups=/动物|兽医/.test(base.major)?animalOutlineGroups:outlineGroups.map(([group,items])=>({id:group,title:group,items:items.map(([number,name,data])=>({id:number,title:name,level:(number.split('.').length===2?2:3) as 2|3,prompt:'',number,group,data,recommended:true}))}))
  return <div ref={shell} className={"generation-shell report-page "+page}>
    {page!=='create'&&<div className="generation-top">{page==='list'?<button className="button primary" onClick={()=>openCreate()}><Plus size={16}/>新建报告</button>:<><h1>{page==='library'?'模板管理':page==='upload'?'从已有报告提取模板':'生成报告'}</h1><button className="button secondary" onClick={()=>setPage('list')}>报告列表</button></>}</div>}
    {page==='list'&&<div className="generation-list">
      <div className="report-stats">{([
        ['报告总数',reports.length,FileText],['生成中',reports.filter(item=>item.status==='generating').length,LoaderCircle],['已完成',reports.filter(item=>!item.status||item.status==='completed').length,CheckCircle2],['本月新增',reports.filter(item=>formatTime(item.createdAt).slice(0,7)===formatTime(new Date().toISOString()).slice(0,7)).length,CalendarDays]
      ] as [string,number,typeof FileText][]).map(([label,value,Icon])=><div key={String(label)}><span><Icon size={16}/>{String(label)}</span><strong>{String(value)}</strong></div>)}</div>

      <div className="report-list-panel"><div className="report-list-filters"><label><Search size={16}/><input aria-label="搜索报告" placeholder="搜索报告名 / 专业 / 产业链" value={reportSearch} onChange={event=>setReportSearch(event.target.value)}/></label><div>{([['all','全部'],['generating','生成中'],['completed','已完成'],['draft','草稿']] as const).map(([key,label])=><button key={key} className={reportFilter===key?'selected':''} onClick={()=>setReportFilter(key)}>{label}</button>)}</div></div>
        <div className="report-list-table"><div className="report-list-head"><span>报告</span><span>区域</span><span>状态</span><span>更新时间</span><span>操作</span></div>{visibleReports.map(report=><div className="report-list-row" key={report.id}><div><strong>{report.title}</strong><small>{report.meta?.major.split('（')[0]??'专业未设置'} · {report.meta?.industry??'产业链未设置'}</small>{report.status==='generating'&&<div className="report-row-progress" role="progressbar" aria-label={report.title+'生成进度'} aria-valuenow={report.progress??0} aria-valuemin={0} aria-valuemax={100}><span style={{width:(report.progress??0)+'%'}}/></div>}</div><span>{report.meta?.region??'全国'}</span><span className={'report-status '+(report.status??'completed')}>{report.status==='draft'?'草稿':report.status==='generating'?'生成中 '+(report.progress??0)+'%':<><CheckCircle2 size={13}/>已完成</>}</span><span>{formatTime(report.updatedAt??report.createdAt)}</span><div className="report-row-actions">{report.status==='generating'?<span className="report-generating-label">生成中</span>:<button onClick={()=>report.status==='draft'?openCreate(report):onOpenReport(report)}>{report.status==='draft'?'继续编辑':'查看'} <ArrowRight size={14}/></button>}<button disabled={report.status==='generating'} aria-label={'导出 '+report.title} title="导出 Word" onClick={()=>exportReport(report)}><Download size={15}/></button><button aria-label={'删除 '+report.title} title="删除报告" onClick={()=>deleteReport(report)}><Trash2 size={15}/></button></div></div>)}{!visibleReports.length&&<div className="report-list-empty">没有符合条件的报告</div>}</div>
      </div></div>}
    {page==='create'&&<div className="new-report-page"><button className="report-return" onClick={()=>setPage('list')}><ArrowLeft size={14}/>返回报告列表</button>
      <section className="generation-card new-report-template-first"><div className="generation-card-title"><span>1</span><div><h2>选择报告模板</h2><p>模板决定报告结构和写作规则，后续仍可调整章节。</p></div></div><div className="new-report-template-options">{fullTemplates.map(item=><button key={item.id} className={fullId===item.id?'selected':''} onClick={()=>chooseFull(item.id)}><strong>{item.name}</strong><small>{item.intro}</small></button>)}</div><button className="new-report-template-manage" onClick={()=>openLibrary('full')}>管理报告模板 <ArrowRight size={14}/></button></section>
      <Scope base={base} moreMajors={moreMajors} moreRegions={moreRegions} setMoreMajors={setMoreMajors} setMoreRegions={setMoreRegions} change={next=>{if(next.major!==base.major){setMaterials([]);setMoreMajors([]);setDraft(structuredClone(fullId==='standard'?(/动物|兽医/.test(next.major)?recommendedAnimalOutline:outlineSeed):selectedFull?.chapters??[]));setReportName('')}setBase(next)}}/>
      <section className="generation-card">
        <button className="new-report-advanced-toggle" onClick={()=>setAdvanced(!advanced)}><span>3</span><strong>章节配置</strong><ChevronDown size={16} className={advanced?'rotated':''}/></button>
        {advanced&&<div className="new-report-advanced">
          <label>报告名称<input value={reportName||title} onChange={event=>setReportName(event.target.value)} placeholder="输入报告名称"/></label>
          <ReportOutline groups={activeOutlineGroups} selected={draft} onChange={setDraft}/>
          <details className="report-writing-settings"><summary>更多写作设置</summary>
            <label>分析深度<select value={base.depth} onChange={event=>updateBase('depth',event.target.value)}><option>标准分析</option><option>深入分析</option><option>简明摘要</option></select></label>
            <fieldset><legend>岗位分类</legend>{['核心关键','技术研发','生产制造','运营管理'].map(item=><label key={item}><input type="checkbox" checked={jobCategories.includes(item)} onChange={event=>setJobCategories(values=>event.target.checked?[...values,item]:values.filter(value=>value!==item))}/>{item}</label>)}</fieldset>
            <label>生成方式<select value={mode} onChange={event=>setMode(event.target.value as 'auto'|'semi')}><option value="auto">全自动生成</option><option value="semi">半自动生成</option></select></label>
            <label>写作要求<textarea value={globalPrompt} onChange={event=>setGlobalPrompt(event.target.value)} placeholder="例如：突出区域岗位变化，并注明数据口径"/></label>
            <div className="new-report-prompt-actions"><select aria-label="选择提示词模板" value="" onChange={event=>{const prompt=prompts.find(value=>value.id===event.target.value);if(prompt)setGlobalPrompt(prompt.text)}}><option value="">选择提示词模板…</option>{prompts.filter(item=>item.scope==='report').map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select><input placeholder="新提示词模板名称" value={newPromptName} onChange={event=>setNewPromptName(event.target.value)}/><button onClick={()=>savePrompt('report',globalPrompt)}>保存提示词</button></div>
          </details>
        </div>}
      </section><Materials key={base.major} major={base.major} value={materials} change={setMaterials} notify={setNotice}/><div className="new-report-actions"><button className="button secondary" onClick={saveDraft}>仅保存草稿</button><button className="button primary" onClick={startRun}><Sparkles size={16}/> 创建并开始生成</button></div></div>}
    {page==='library'&&<div className="generation-library"><div className="library-tabs"><button className={assetTab==='full'?'selected':''} onClick={()=>openLibrary('full')}>整篇报告模板</button><button className={assetTab==='chapter'?'selected':''} onClick={()=>openLibrary('chapter')}>章节模板</button><button className={assetTab==='prompt'?'selected':''} onClick={()=>openLibrary('prompt')}>提示词模板</button><button onClick={()=>setPage('upload')}><Upload size={15}/> 上传报告提取模板</button></div><div className="library-layout"><div className="library-items"><input aria-label="搜索模板" className="library-search" placeholder="搜索模板名称或适用场景" value={assetSearch} onChange={event=>setAssetSearch(event.target.value)}/>{assets.filter(item=>(item.name+('scene' in item?item.scene:'')).includes(assetSearch)).map(item=><button className={detail?.id===item.id?'selected':''} key={item.id} onClick={()=>{setDetailId(item.id);setEditingAsset(false)}}><BookOpen size={17}/><span><strong>{item.name}</strong><small>{'scene' in item?item.scene:'scope' in item?(item.scope==='report'?'整篇报告提示词':'章节提示词'):''}</small></span></button>)}</div><div className="library-detail">{detail?<><div className="library-detail-head"><div><span>{assetTab==='full'?'整篇报告模板':assetTab==='chapter'?'章节模板':'提示词模板'}</span><h2>{detail.name}</h2></div><div><button onClick={()=>setEditingAsset(!editingAsset)}>{editingAsset?'完成编辑':'编辑'}</button><button onClick={copyAsset}><Copy size={14}/> 复制</button><button onClick={deleteAsset}><Trash2 size={14}/> 删除</button></div></div>{editingAsset?<div className="library-edit-fields"><label>名称<input value={detail.name} onChange={event=>editDetail('name',event.target.value)}/></label>{assetTab==='prompt'?<label>提示词<textarea value={(detail as PromptTemplate).text} onChange={event=>editDetail('text',event.target.value)}/></label>:<><label>介绍<input value={(detail as FullTemplate|ChapterTemplate).intro} onChange={event=>editDetail('intro',event.target.value)}/></label><label>适用场景<input value={(detail as FullTemplate|ChapterTemplate).scene} onChange={event=>editDetail('scene',event.target.value)}/></label><label>写作风格<input value={(detail as FullTemplate|ChapterTemplate).style} onChange={event=>editDetail('style',event.target.value)}/></label></>}</div>:assetTab==='full'?<div className="library-preview"><p>{(detail as FullTemplate).intro}</p><p>适用场景：{(detail as FullTemplate).scene}</p><p>文风：{(detail as FullTemplate).style} · 格式：{(detail as FullTemplate).format}</p><p>图表与数据：{(detail as FullTemplate).charts}</p><h3>报告目录结构</h3>{(detail as FullTemplate).chapters.map(item=><div key={item.id} style={{paddingLeft:(item.level-1)*16}}>{item.title} <small>{item.prompt}</small></div>)}</div>:assetTab==='chapter'?<div className="library-preview">{Object.entries(detail as ChapterTemplate).filter(([key])=>!['id','name','builtIn'].includes(key)).map(([key,value])=><p key={key}>{({type:'章节类型',intro:'介绍',scene:'场景',structure:'结构',dimensions:'分析维度',data:'数据需求',style:'写作规范',output:'输出格式'} as Record<string,string>)[key]}：{String(value)}</p>)}</div>:<div className="library-preview"><p>适用范围：{(detail as PromptTemplate).scope==='report'?'整篇报告':'单个章节'}</p><p>{(detail as PromptTemplate).text}</p></div>}</>:<p>暂无资产。可从上传报告或保存提示词开始。</p>}</div></div><div className="library-footer"><button className="button secondary" onClick={()=>setPage('upload')}>上传报告提取模板</button><button className="button secondary" onClick={extractCurrent}><Save size={14}/> 从当前报告抽取模板</button><button className="button primary" onClick={()=>{openCreate();if(assetTab==='full'&&detail)chooseFull(detail.id)}}>使用模板新建报告</button></div></div>}
    {page==='upload'&&<div className="generation-upload"><div className="generation-card"><div className="generation-card-title"><span><Upload size={19}/></span><div><h2>上传已有报告，AI 提取模板</h2><p>模拟提取结构、方法和文风；不保留原报告学校、历史数据或结论</p></div></div><div className="upload-drop" onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();acceptFile(event.dataTransfer.files[0])}} onClick={()=>fileInput.current?.click()}><Upload size={26}/><strong>{uploadFile?.name??'拖拽 DOCX / PDF 到此处，或点击选择'}</strong><span>演示流程仅验证文件类型和大小，不解析真实正文</span></div><input ref={fileInput} type="file" accept=".docx,.pdf" hidden onChange={event=>acceptFile(event.target.files?.[0])}/>{uploadError&&<p className="upload-error">{uploadError}</p>}{uploadFile&&<div className="extract-steps">{['验证文件格式','识别标题与目录','提取章节层级','分析写作逻辑','识别图表需求','总结动态数据规则','生成模板草稿'].map((step,index)=><div key={step} className={index<=extractStep?'done':''}><Check size={14}/> {step}</div>)}</div>}</div>{extractStep>=6&&<div className="generation-card"><div className="generation-card-title"><span>✓</span><div><h2>模板草稿预览</h2><p>请审核并编辑提取结果，保存为整篇或拆解章节模板</p></div></div><div className="extract-preview"><div><strong>报告目录结构</strong>{extractedChapters.map(item=><div className="extract-outline-item" key={item.id} style={{paddingLeft:(item.level-1)*15}}>{item.title}</div>)}</div><div><strong>整篇报告模板与章节候选</strong><p>仅勾选具有通用价值的章节；未勾选的不会进入模板库。</p><label>模板名称<input value={extractedName} onChange={event=>setExtractedName(event.target.value)}/></label><label>写作风格<input value={extractedStyle} onChange={event=>setExtractedStyle(event.target.value)}/></label><p>章节要求：使用动态数据占位，保留分析维度与结构，不复制原报告结论。</p><p>数据展示：表格和图表按新报告的区域、时间重新生成。</p><div className="extract-candidates">{extractedChapters.map(item=><label key={item.id} className="extract-candidate"><input type="checkbox" checked={checkedChapters.includes(item.id)} onChange={event=>setCheckedChapters(values=>event.target.checked?[...values,item.id]:values.filter(value=>value!==item.id))}/><span><strong>{item.title}</strong><small>介绍：可复用当前章节的分析方法</small><small>写作逻辑：{item.prompt||'背景 → 数据 → 结论'}</small><small>适用性：同类专业与区域调研；确认具有通用价值后保存</small></span></label>)}</div><div className="extract-choice"><button className="button secondary" onClick={()=>saveExtract('full')}>保存整篇报告模板</button><button className="button primary" onClick={()=>saveExtract('chapter')}>保存已勾选的 {checkedChapters.length} 个章节模板</button></div></div></div></div>}</div>}
    {notice&&<div className="generation-toast"><CheckCircle2 size={16}/>{notice}</div>}
  </div>
}
