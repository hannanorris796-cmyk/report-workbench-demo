import {useEffect, useState} from 'react'
import {ChevronDown, CloudUpload, Plus, Search, Upload, X} from 'lucide-react'
import {materialsService} from './revisionMaterials/service'
import type {Records, Tab} from './revisionMaterials/types'

import {suggest, type defaults} from './reportDefaults'
const catalog:Record<string,string[][]>={
  高等职业教育专科:[['畜牧业类','动物医学（410301）','畜牧兽医（410303）'],['机械设计制造类','数控技术（460103）','模具设计与制造（460113）'],['自动化类','电气自动化技术（460306）','机电一体化技术（460301）'],['汽车制造类','新能源汽车技术（460702）','智能网联汽车技术（460704）'],['计算机类','人工智能技术应用（510209）','计算机应用技术（510201）'],['建筑设备类','建筑智能化工程技术（440404）']],
  高等职业教育本科:[['机械设计制造类','智能制造工程技术（260102）'],['机电设备类','装备智能化技术（260201）'],['自动化类','自动化技术与应用（260301）']],
  普通本科:[['力学类','工程力学（080102）'],['计算机类','计算机科学与技术（080901）'],['机械类','机械工程（080201）']],
  中等职业教育:[['财务会计类','会计事务（730301）'],['自动化类','机电技术应用（660301）'],['计算机类','计算机应用（710201）']]
}
const industries=['畜牧养殖','宠物医疗','动物防疫','高端装备制造','机器人','新能源汽车','智能网联新能源汽车','人工智能产业','数字产业','低空经济','医疗健康','现代服务业','智能建造']
const provinces='北京市 天津市 河北省 山西省 内蒙古自治区 辽宁省 吉林省 黑龙江省 上海市 江苏省 浙江省 安徽省 福建省 江西省 山东省 河南省 湖北省 湖南省 广东省 广西壮族自治区 海南省 重庆市 四川省 贵州省 云南省 西藏自治区 陕西省 甘肃省 青海省 宁夏回族自治区 新疆维吾尔自治区 台湾省 香港特别行政区 澳门特别行政区'.split(' ')
export function Scope({base,change,moreMajors=[],moreRegions=[],setMoreMajors=()=>{},setMoreRegions=()=>{}}:{base:typeof defaults;change:(value:typeof defaults)=>void;moreMajors?:string[];moreRegions?:string[];setMoreMajors?:(value:string[])=>void;setMoreRegions?:(value:string[])=>void}){
  const groups=catalog[base.education]??[]
  const chosen=base.industry?base.industry.split('、'):[]
  const recommended=base.major?suggest(base.major):[]
  const toggle=(values:string[],value:string,update:(next:string[])=>void)=>update(values.includes(value)?values.filter(item=>item!==value):[...values,value])
  return <section className="generation-card"><div className="generation-card-title"><span>2</span><h2>数据范围</h2></div>
  <div className="new-report-fields">
    <label>教育层次<select value={base.education} onChange={e=>change({...base,education:e.target.value,major:'',industry:''})}>{Object.keys(catalog).map(x=><option key={x}>{x}</option>)}</select></label>
    <label>专业 <em>*</em><select required value={base.major} onChange={e=>{const major=groups.find(g=>g[0]===e.target.value)?.[1]??e.target.value;change({...base,major,industry:''})}}>
      <option value="">请选择具体专业，如 工程力学（080102）</option>
      {groups.map(([group,...names])=><optgroup key={group} label={group}><option value={group}>{group} · 自动选择首个专业</option>{names.map(x=><option key={x}>{x}</option>)}</optgroup>)}
    </select><small>仅可选择具体专业，点选专业类将选择其下首个可用专业</small></label>
    <div>产业链<details className="industry-picker"><summary>{chosen.length?chosen.map(x=><span key={x}>{x}</span>):<span>自动适配</span>}<ChevronDown size={16}/></summary>
      <div>{industries.map(x=><label key={x}><input type="checkbox" checked={chosen.includes(x)} disabled={!chosen.includes(x)&&chosen.length>=3} onChange={e=>change({...base,industry:(e.target.checked?[...chosen,x]:chosen.filter(y=>y!==x)).join('、')})}/>{x}</label>)}<button disabled={!base.major} onClick={()=>change({...base,industry:recommended.join('、')})}>自动选择推荐产业链</button></div></details>
      <small>{base.major?`自动适配将纳入建议优先的 ${recommended.length} 条产业链（最多 3 条），也可手动多选`:'请先选择专业，系统将按专业推荐产业链'}</small></div>
    <label>区域<select required value={base.region} onChange={e=>change({...base,region:e.target.value})}><option value="">请选择经济区或省份</option><optgroup label="经济区">{['京津冀','长三角','粤港澳大湾区','成渝地区双城经济圈','长江经济带'].map(x=><option key={x}>{x}</option>)}</optgroup><optgroup label="省份">{provinces.map(x=><option key={x}>{x}</option>)}</optgroup></select><small>请选择一个主要区域，可在下方添加批量目标</small></label>
    <details className="batch-targets"><summary>批量选择更多专业与区域（可选）</summary><div><strong>专业</strong><div className="batch-target-grid">{groups.flatMap(group=>group.slice(1)).filter(item=>item!==base.major).map(item=><label key={item}><input type="checkbox" checked={moreMajors.includes(item)} onChange={()=>toggle(moreMajors,item,setMoreMajors)}/>{item}</label>)}</div><strong>区域</strong><div className="batch-target-grid">{['京津冀','长三角','粤港澳大湾区','成渝地区双城经济圈','长江经济带',...provinces].filter(item=>item!==base.region).map(item=><label key={item}><input type="checkbox" checked={moreRegions.includes(item)} onChange={()=>toggle(moreRegions,item,setMoreRegions)}/>{item}</label>)}</div><small>创建后将按专业与区域的组合分别生成报告。</small></div></details>
    <label>产业数据时间范围<select value={base.period} onChange={e=>change({...base,period:e.target.value})}><option>近 1 年</option><option>近 3 年</option><option>近 5 年</option></select></label>
  </div></section>
}

export type Material={tab:Tab;name:string;key:string}
const labels={plan:'人培方案',employment:'就业数据',course:'课程标准',other:'其他补充材料'}
function fileStore(key:string,file:File){
  return new Promise<void>((resolve,reject)=>{
    const open=indexedDB.open('report-attachments',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('files')
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      const tx=db.transaction('files','readwrite')
      tx.oncomplete=()=>{db.close();resolve()}
      tx.onabort=()=>{db.close();reject(tx.error)}
      tx.objectStore('files').put(file,key)
    }
  })
}
export function Materials({major,value,change,notify}:{major:string;value:Material[];change:(v:Material[])=>void;notify:(s:string)=>void}){
  const [records,setRecords]=useState<Records>()
  const [picker,setPicker]=useState<Tab>()
  const [query,setQuery]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{materialsService.list().then(setRecords).catch(()=>notify('资料库加载失败'))},[notify])
  const name=major.split('（')[0]
  const disabled=!name||busy
  const available=(tab:Tab)=>(records?.[tab]??[]).filter(x=>x.specialty===name||x.specialties?.includes(name)||x.specialty==='所有专业适用')
  function toggle(item:Material){
    if(value.some(v=>v.key===item.key))change(value.filter(v=>v.key!==item.key))
    else change([...value.filter(v=>item.tab!=='plan'||v.tab!=='plan'),item])
  }
  async function add(tab:Tab,file?:File){
    if(!file||disabled)return
    if(!/\.(xlsx|csv|pdf|docx?)$/i.test(file.name)||file.size>50*1024*1024)return notify('请选择 50 MB 以内的 XLSX、CSV、PDF、DOC 或 DOCX 文件')
    const key=crypto.randomUUID()
    setBusy(true)
    try{await fileStore(key,file);toggle({tab,key,name:file.name})}catch{notify('无法在浏览器中保存文件，请检查剩余空间')}finally{setBusy(false)}
  }
  const upload=(tab:Tab,text:string)=><label className="file-action" title={text||(tab==='plan'?'上传人培方案':'上传其他补充材料')}><Upload size={16}/>{text}<input hidden type="file" aria-label={text||(tab==='plan'?'上传人培方案':'上传其他补充材料')} disabled={disabled} accept=".xlsx,.csv,.pdf,.doc,.docx" onChange={e=>{void add(tab,e.target.files?.[0]);e.target.value=''}}/></label>
  return <details className="generation-card materials" open><summary className="new-report-advanced-toggle"><span>3</span><strong>补充材料</strong><ChevronDown size={16}/></summary>
    <small>{name?name+' · 上传的文件保存在当前浏览器':'请先选择对标专业'}</small>
    {(['plan','employment','course','other'] as const).map(tab=>{
      const selected=value.filter(x=>x.tab===tab)
      return <section key={tab}><h3>{labels[tab]}</h3>
        {selected.filter(x=>tab!=='employment'||!x.key.startsWith('cohort-')).map(x=><button className="material-chip" key={x.key} onClick={()=>toggle(x)}>{x.name}<X size={14}/></button>)}
        <div className={'material-actions '+tab}>
          {tab==='plan'&&!selected.length&&<span>尚未选择</span>}
          {tab==='employment'?Array.from({length:5},(_,i)=>{
            const year=(new Date().getFullYear()-i)+'届'
            const data=records?.employment.find(x=>x.specialty===name&&x.cohort===year)
            const key='cohort-'+year
            return <label key={year}><input type="checkbox" disabled={disabled||!data} checked={selected.some(x=>x.key===key)} onChange={()=>toggle({tab,name:year,key})}/>{year}</label>
          }):<button disabled={disabled} onClick={()=>{setPicker(picker===tab?undefined:tab);setQuery('')}}>{tab==='plan'?<><Search size={15}/>搜索添加</>:<><Plus size={15}/>{tab==='course'?'添加已有课标':'添加已有资料'}</>}</button>}
          {tab!=='other'&&upload(tab,tab==='employment'?'补充数据':tab==='course'?'上传新的课标':'')}
        </div>
        {picker===tab&&<div className="material-picker"><input autoFocus placeholder="搜索文件名" value={query} onChange={e=>setQuery(e.target.value)}/>{available(tab).filter(x=>x.fileName.includes(query)).map(x=><button key={x.id} onClick={()=>{toggle({tab,name:x.fileName,key:x.id});setPicker(undefined)}}>{selected.some(v=>v.key===x.id)?'✓ ':''}{x.fileName}</button>)}{!available(tab).some(x=>x.fileName.includes(query))&&<small>没有匹配的资料</small>}</div>}
        {tab==='other'&&<><div className="material-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void add(tab,e.dataTransfer.files[0])}}><CloudUpload size={34}/>可上传课程评价、企业用工反馈、实习情况等其他素材。{upload(tab,'')}</div><small>支持 .xlsx .csv .pdf .doc .docx，单文件不超过 50 MB</small></>}
      </section>
    })}
  </details>
}
