import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { type Group, type OutlineItem } from './reportOutlineData'

export function ReportOutline({groups,selected,onChange}:{groups:Group[];selected:Pick<OutlineItem,'id'>[];onChange:(items:OutlineItem[])=>void}){
  const [collapsed,setCollapsed]=useState<string[]>([])
  const selectedIds=new Set(selected.map(chapter=>chapter.id))
  const toggleItems=(items:OutlineItem[],checked:boolean)=>onChange(groups.flatMap(group=>group.items).filter(chapter=>checked?items.some(item=>item.id===chapter.id)||selectedIds.has(chapter.id):!items.some(item=>item.id===chapter.id)&&selectedIds.has(chapter.id)))
  return <div className="report-outline-tree">
    <div className="report-outline-heading"><strong>请勾选需要的章节</strong><button type="button" onClick={()=>onChange(groups.flatMap(group=>group.items).filter(chapter=>chapter.recommended))}>自动选择推荐章节</button></div>
    <div className="report-outline-list">{groups.map(group=>{const count=group.items.filter(chapter=>selectedIds.has(chapter.id)).length;const isCollapsed=collapsed.includes(group.id);return <div className="report-outline-group" key={group.id}>
      <div className="report-outline-row"><button className={'report-outline-caret '+(isCollapsed?'closed':'')} type="button" aria-label={(isCollapsed?'展开':'收起')+group.title} onClick={()=>setCollapsed(current=>isCollapsed?current.filter(id=>id!==group.id):[...current,group.id])}><ChevronDown size={15}/></button><input type="checkbox" aria-label={'选择'+group.title} checked={count===group.items.length} disabled={group.id==='abstract'} ref={node=>{if(node)node.indeterminate=count>0&&count<group.items.length}} onChange={event=>toggleItems(group.items,event.target.checked)}/><button type="button" className="report-outline-label" onClick={()=>setCollapsed(current=>isCollapsed?current.filter(id=>id!==group.id):[...current,group.id])}>{group.title}</button></div>
      {!isCollapsed&&group.id!=='abstract'&&group.items.map(chapter=><div className="report-outline-row child" key={chapter.id}><input type="checkbox" aria-label={'选择'+chapter.title} checked={selectedIds.has(chapter.id)} onChange={event=>toggleItems([chapter],event.target.checked)}/><span>{chapter.title}</span>{chapter.warning&&<small className="report-outline-warning">⚠ {chapter.warning}</small>}</div>)}
    </div>})}</div>
  </div>
}
