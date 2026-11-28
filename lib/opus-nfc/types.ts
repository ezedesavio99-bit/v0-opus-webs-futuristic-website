export type ItemKind = "combo" | "producto"

export type NfcItem = {
  id: string
  kind: ItemKind
  name: string
  description: string
  includes: string[]
  features: string[]
  customization: string
  signsCount: number | null
  /** null = "a consultar" */
  price: number | null
  promoPrice: number | null
  promoActive: boolean
  featured: boolean
  active: boolean
  sortOrder: number
  imageUrl: string | null
}

export type NfcSettings = {
  /** International format, digits only (e.g. 54911...) */
  whatsapp: string
}

export type Catalog = {
  items: NfcItem[]
  settings: NfcSettings
}

export type StoredImage = {
  id: string
  mime: string
  /** base64 */
  data: string
}

export interface NfcStore {
  listItems(): Promise<NfcItem[]>
  saveItem(item: NfcItem): Promise<void>
  deleteItem(id: string): Promise<void>
  getSettings(): Promise<Partial<NfcSettings>>
  saveSettings(settings: NfcSettings): Promise<void>
  saveImage(image: StoredImage): Promise<void>
  getImage(id: string): Promise<StoredImage | null>
  deleteImage(id: string): Promise<void>
}
