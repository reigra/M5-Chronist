import { UI } from '../constants/ui'

const DB_NAME = 'M5-Chronist-Assets'
const DB_VERSION = 1
const STORE = 'files'
const TEMPLATE_ID = 'sheetTemplate'

/** File name of the supported data sheet template. */
export const SHEET_TEMPLATE_FILE_NAME = 'Datenblaetter_M5edit2.pdf'

/** Archived download page of the data sheet template. */
export const SHEET_TEMPLATE_DOWNLOAD_URL =
  'https://web.archive.org/web/20260302074041/https://midgard-online.de/spielhilfen/datenblaetter.html'

/** Metadata of the imported data sheet template (no payload). */
export interface SheetTemplateInfo {
  fileName: string
  importedAt: string
}

interface StoredTemplate extends SheetTemplateInfo {
  id: string
  data: ArrayBuffer
}

/**
 * SheetTemplateStorage — keeps the user-imported data sheet template
 * (Datenblaetter_M5edit2.pdf) in IndexedDB. The app does not ship the template;
 * users import it alongside the rule files.
 */
class SheetTemplateStorage {
  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  private async run<T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      const request = op(tx.objectStore(STORE))
      tx.oncomplete = () => { db.close(); resolve(request.result) }
      tx.onerror = () => { db.close(); reject(tx.error) }
    })
  }

  /**
   * Validate and store a data sheet template, replacing any previous one.
   *
   * @param file - The selected PDF file.
   * @returns Metadata of the stored template.
   * @throws If the file is not the supported data sheet template.
   */
  async importFile(file: File): Promise<SheetTemplateInfo> {
    return this.importData(await file.arrayBuffer(), file.name)
  }

  /**
   * Validate and store template content, replacing any previous one.
   * Used by the file import and by the backup restore.
   *
   * @param data       - Content of the PDF.
   * @param fileName   - Original file name.
   * @param importedAt - Import timestamp to keep (restore); defaults to now.
   * @returns Metadata of the stored template.
   * @throws If the data is not the supported data sheet template.
   */
  async importData(data: ArrayBuffer, fileName: string, importedAt?: string): Promise<SheetTemplateInfo> {
    const { pdfSheetService } = await import('./PdfSheetService')
    if (!(await pdfSheetService.isSupportedTemplate(data))) {
      throw new Error(`${UI.sheetTemplateInvalid} (${fileName})`)
    }
    const entry: StoredTemplate = {
      id: TEMPLATE_ID, fileName, importedAt: importedAt ?? new Date().toISOString(), data,
    }
    await this.run('readwrite', store => store.put(entry))
    return { fileName: entry.fileName, importedAt: entry.importedAt }
  }

  /** @returns Metadata of the imported template, or null if none is stored. */
  async info(): Promise<SheetTemplateInfo | null> {
    const entry = await this.get()
    return entry ? { fileName: entry.fileName, importedAt: entry.importedAt } : null
  }

  /** @returns Content of the imported template, or null if none is stored. */
  async load(): Promise<ArrayBuffer | null> {
    return (await this.get())?.data ?? null
  }

  /** @returns Metadata and content of the imported template (for backups), or null. */
  async loadWithInfo(): Promise<(SheetTemplateInfo & { data: ArrayBuffer }) | null> {
    const entry = await this.get()
    return entry ? { fileName: entry.fileName, importedAt: entry.importedAt, data: entry.data } : null
  }

  private async get(): Promise<StoredTemplate | undefined> {
    return await this.run('readonly', store => store.get(TEMPLATE_ID)) as StoredTemplate | undefined
  }

  /** Delete the imported template. */
  async remove(): Promise<void> {
    await this.run('readwrite', store => store.delete(TEMPLATE_ID))
  }
}

export const sheetTemplateStorage = new SheetTemplateStorage()
