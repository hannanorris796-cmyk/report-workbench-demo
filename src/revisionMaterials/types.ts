export type Tab = 'plan' | 'employment' | 'course' | 'other'
export type BaseRecord = { id: string; fileName: string; specialty: string; specialties?: string[]; uploadedAt: string }
export type PlanRecord = BaseRecord & { major: string; year: string; code: string; school: string; status: string }
export type EmploymentRecord = BaseRecord & { size: string; cohort: string; uploader: string; result: string; status: string }
export type CourseRecord = BaseRecord & { course: string; status: string }
export type OtherRecord = BaseRecord & { size: string; linked: boolean; tags: string[] }
export type Records = { plan: PlanRecord[]; employment: EmploymentRecord[]; course: CourseRecord[]; other: OtherRecord[] }
export type UploadPayload = { file: File; specialty?: string; specialties?: string[]; cohort?: string; tags?: string[] }
export interface MaterialsService {
  list(): Promise<Records>
  upload(tab: Tab, payload: UploadPayload): Promise<void>
  remove(tab: Exclude<Tab, 'employment'>, id: string): Promise<void>
  revokeImport(id: string): Promise<void>
  download(tab: Tab, id: string): Promise<void>
  downloadEmploymentTemplate(): Promise<void>
  updateOtherTags(id: string, tags: string[]): Promise<void>
}
