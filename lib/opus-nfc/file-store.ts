// Local-only storage (used when NFC_DATA_DIR is set and there is no DATABASE_URL).
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import type { NfcItem, NfcSettings, NfcStore, StoredImage } from "./types"

type Db = { items: NfcItem[]; settings: Partial<NfcSettings> }

export function createFileStore(dir: string): NfcStore {
  const file = path.join(/*turbopackIgnore: true*/ dir, "catalog.json")
  const imageDir = path.join(/*turbopackIgnore: true*/ dir, "images")
  const imageFile = (id: string) => path.join(/*turbopackIgnore: true*/ imageDir, `${id}.json`)
  let queue: Promise<unknown> = Promise.resolve()

  const load = async (): Promise<Db> => {
    try {
      return JSON.parse(await readFile(file, "utf8"))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { items: [], settings: {} }
      throw error
    }
  }

  const update = (change: (db: Db) => void) => {
    const next = queue.then(async () => {
      const db = await load()
      change(db)
      await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true })
      await writeFile(`${file}.tmp`, JSON.stringify(db, null, 2))
      await rename(`${file}.tmp`, file)
    })
    queue = next.catch(() => {})
    return next
  }

  return {
    listItems: async () => (await load()).items,
    saveItem: (item) =>
      update((db) => {
        db.items = [...db.items.filter((i) => i.id !== item.id), item]
      }),
    deleteItem: (id) =>
      update((db) => {
        db.items = db.items.filter((i) => i.id !== id)
      }),
    getSettings: async () => (await load()).settings,
    saveSettings: (settings) =>
      update((db) => {
        db.settings = settings
      }),
    async saveImage(image) {
      await mkdir(/*turbopackIgnore: true*/ imageDir, { recursive: true })
      await writeFile(imageFile(image.id), JSON.stringify(image))
    },
    async getImage(id) {
      try {
        return JSON.parse(await readFile(imageFile(id), "utf8")) as StoredImage
      } catch {
        return null
      }
    },
    deleteImage: (id) => rm(imageFile(id), { force: true }),
  }
}
