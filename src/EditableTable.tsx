import { useState } from 'react'
import './EditableTable.css'

export default function EditableTable({headers,rows,onChange}:{headers:string[];rows:string[][];onChange:(headers:string[],rows:string[][])=>void}){
  const [cell,setCell]=useState<[number,number]>([0,0])
  const [headerColor,setHeaderColor]=useState('#edf3fc')
  const change=(row:number,col:number,value:string)=>{if(row<0){const next=[...headers];next[col]=value;onChange(next,rows)}else{const next=rows.map(item=>[...item]);next[row][col]=value;onChange(headers,next)}}
  const addRow=()=>onChange(headers,[...rows,headers.map(()=>'')])
  const addColumn=()=>onChange([...headers,'新列'],rows.map(row=>[...row,'']))
  const deleteRow=()=>{if(rows.length<2)return;onChange(headers,rows.filter((_,index)=>index!==Math.min(cell[0],rows.length-1)))}
  const deleteColumn=()=>{if(headers.length<2)return;onChange(headers.filter((_,index)=>index!==cell[1]),rows.map(row=>row.filter((_,index)=>index!==cell[1])))}
  return <div className="editable-table"><div className="editable-table-actions"><button onClick={addRow}>＋ 行</button><button onClick={addColumn}>＋ 列</button><button onClick={deleteRow}>删除行</button><button onClick={deleteColumn}>删除列</button><label>表头颜色 <select value={headerColor} onChange={event=>setHeaderColor(event.target.value)}><option value="#edf3fc">浅蓝</option><option value="#f1f3f6">浅灰</option><option value="#ffffff">白色</option></select></label></div><div className="table-wrap"><table><thead><tr>{headers.map((value,col)=><th key={col} style={{background:headerColor}} contentEditable suppressContentEditableWarning onFocus={()=>setCell([0,col])} onBlur={event=>change(-1,col,event.currentTarget.innerText)}>{value}</th>)}</tr></thead><tbody>{rows.map((row,rowIndex)=><tr key={rowIndex}>{headers.map((_,col)=><td key={col} contentEditable suppressContentEditableWarning onFocus={()=>setCell([rowIndex,col])} onBlur={event=>change(rowIndex,col,event.currentTarget.innerText)}>{row[col]??''}</td>)}</tr>)}</tbody></table></div></div>
}
