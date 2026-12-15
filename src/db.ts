import { get, set } from 'idb-keyval'
import type { Brand, Design } from './types'

export const loadBrand = () => get<Brand>('studio.brand')
export const saveBrand = (b: Brand) => set('studio.brand', b)
export const loadDesigns = async () => (await get<Design[]>('studio.designs')) ?? []
export const saveDesigns = (d: Design[]) => set('studio.designs', d)
export const loadOnboarded = async () => (await get<boolean>('studio.onboarded')) ?? false
export const saveOnboarded = (v: boolean) => set('studio.onboarded', v)
