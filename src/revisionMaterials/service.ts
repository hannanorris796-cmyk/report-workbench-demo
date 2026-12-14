import { seed } from './seed'
import type { MaterialsService, Records, Tab, UploadPayload } from './types'

const mode = import.meta.env.VITE_DATA_MODE || 'mock'
const baseUrl = import.meta.env.VITE_API_BASE_URL || ''
const storageKey = 'revision-materials-mock-v1'
const cloneSeed = (): Records => structuredClone(seed)
const read = (): Records => { try { const records=(JSON.parse(localStorage.getItem(storageKey) || 'null') || cloneSeed()) as Records; records.other.forEach(row=>{if(!row.specialty&&!row.specialties?.length){row.specialty=row.id==='o1'?'数控技术':'所有专业适用'}row.linked=true}); return records } catch { return cloneSeed() } }
const write = (records: Records) => localStorage.setItem(storageKey, JSON.stringify(records))
const missingBackend = (): never => { throw new Error(mode === 'mock' ? 'Mock 演示未配置真实文件服务，此操作未提交到服务器。' : `API 模式尚未配置接口契约与实现（VITE_API_BASE_URL=${baseUrl || '空'}）。`) }
let apiService: MaterialsService | null = null
export const registerMaterialsApi = (service: MaterialsService) => { apiService = service }

// API boundaries are intentionally explicit: no endpoint paths or response fields are guessed.
export const materialsService: MaterialsService = {
  async list() { return mode === 'mock' ? read() : apiService ? apiService.list() : missingBackend() },
  async upload(tab: Tab, payload: UploadPayload) { return apiService && mode !== 'mock' ? apiService.upload(tab,payload) : missingBackend() },
  async remove(tab, id) { if (mode !== 'mock') return apiService ? apiService.remove(tab,id) : missingBackend(); const records = read(); if(tab==='plan')records.plan=records.plan.filter(item=>item.id!==id); if(tab==='course')records.course=records.course.filter(item=>item.id!==id); if(tab==='other')records.other=records.other.filter(item=>item.id!==id); write(records) },
  async revokeImport(id) { if (mode !== 'mock') return apiService ? apiService.revokeImport(id) : missingBackend(); const records = read(); records.employment = records.employment.filter(item => item.id !== id); write(records) },
  async download(tab, id) { return apiService && mode !== 'mock' ? apiService.download(tab,id) : missingBackend() },
  async downloadEmploymentTemplate() { return apiService && mode !== 'mock' ? apiService.downloadEmploymentTemplate() : missingBackend() },
  async updateOtherTags(id, tags) { if (mode !== 'mock') return apiService ? apiService.updateOtherTags(id,tags) : missingBackend(); const records=read(); const row=records.other.find(item=>item.id===id); if(!row)throw new Error('资料不存在或已删除'); row.tags=[...new Set(tags.map(tag=>tag.trim()).filter(Boolean))]; write(records) },
}
export const isMock = mode === 'mock'
