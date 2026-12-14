import type { MaterialsService, Records, Tab, UploadPayload } from './types'

/** Supply confirmed URLs and methods after the backend contract is agreed. */
export type Endpoint = { path: string; method: 'GET'|'POST'|'DELETE' }
export type Endpoints = {
  list: Endpoint
  upload: Record<Tab,Endpoint>
  remove: Record<Exclude<Tab,'employment'>, (id:string)=>Endpoint>
  revokeImport: (id:string)=>Endpoint
  download: Record<Tab,(id:string)=>Endpoint>
  employmentTemplate: Endpoint
  updateOtherTags?: (id:string)=>Endpoint
}
export type HttpOptions = { baseUrl: string; endpoints: Endpoints; token?:()=>string|null; timeoutMs?:number }

export function createHttpMaterialsService({baseUrl,endpoints,token,timeoutMs=20000}:HttpOptions):MaterialsService {
  async function request(endpoint:Endpoint, body?:BodyInit, contentType?:string):Promise<Response>{
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs)
    try{const headers=new Headers();const auth=token?.();if(auth)headers.set('Authorization',`Bearer ${auth}`);if(contentType)headers.set('Content-Type',contentType)
      const response=await fetch(new URL(endpoint.path,baseUrl),{method:endpoint.method,headers,body,signal:controller.signal})
      if(!response.ok)throw new Error(`服务请求失败（HTTP ${response.status}）`)
      return response
    }catch(error){if((error as Error).name==='AbortError')throw new Error('服务请求超时');throw error}finally{clearTimeout(timer)}
  }
  async function save(response:Response){const blob=await response.blob();const header=response.headers.get('Content-Disposition')||'';const encoded=/filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];const plain=/filename="?([^";]+)"?/i.exec(header)?.[1];const name=encoded?decodeURIComponent(encoded):plain||'下载文件';const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  return {
    async list(){return await (await request(endpoints.list)).json() as Records},
    async upload(tab,payload:UploadPayload){const form=new FormData();form.append('file',payload.file);if(payload.specialty)form.append('specialty',payload.specialty);payload.specialties?.forEach(specialty=>form.append('specialties',specialty));if(payload.cohort)form.append('cohort',payload.cohort);payload.tags?.forEach(tag=>form.append('tags',tag));await request(endpoints.upload[tab],form)},
    async remove(tab,id){await request(endpoints.remove[tab](id))},
    async revokeImport(id){await request(endpoints.revokeImport(id))},
    async download(tab,id){await save(await request(endpoints.download[tab](id)))},
    async downloadEmploymentTemplate(){await save(await request(endpoints.employmentTemplate))},
    async updateOtherTags(id,tags){if(!endpoints.updateOtherTags)throw new Error('尚未配置其他资料标签接口');await request(endpoints.updateOtherTags(id),JSON.stringify({tags}),'application/json')},
  }
}
