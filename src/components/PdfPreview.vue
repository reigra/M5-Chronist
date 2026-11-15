<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { saveFileAs } from '../services/FileProvider'
import { useNotifications } from '../composables/useNotifications'
import { UI } from '../constants/ui'

const props = defineProps<{
  /** The generated PDF */
  pdf: Blob
  /** Suggested file name for the download */
  fileName: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { error } = useNotifications()
const frame = ref<HTMLIFrameElement | null>(null)
const url = URL.createObjectURL(props.pdf)

async function download(): Promise<void> {
  try {
    await saveFileAs(props.pdf, props.fileName, 'application/pdf')
  } catch (e) {
    error(UI.sheetExportPdfError + (e instanceof Error ? ` ${e.message}` : ''))
  }
}

/** Prints only the PDF inside the frame, not the app page. */
function print(): void {
  const win = frame.value?.contentWindow
  if (!win) return
  win.focus()
  win.print()
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  URL.revokeObjectURL(url)
})
</script>

<template>
  <div class="pdf-preview" role="dialog" :aria-label="UI.pdfPreviewTitle">
    <div class="pdf-preview__toolbar">
      <button class="btn-nav" @click="download">{{ UI.pdfPreviewDownload }}</button>
      <button class="btn-nav" @click="print">{{ UI.pdfPreviewPrint }}</button>
      <span class="pdf-preview__title">{{ fileName }}</span>
      <button class="btn-nav pdf-preview__close" @click="emit('close')">{{ UI.pdfPreviewClose }}</button>
    </div>
    <iframe ref="frame" class="pdf-preview__frame" :src="url" :title="fileName" />
  </div>
</template>

<style scoped>
.pdf-preview {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  background: #525659;
}

.pdf-preview__toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #2a4a7a;
}

.pdf-preview__title {
  color: #c8d8f0;
  font-family: sans-serif;
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pdf-preview__close {
  margin-left: auto;
}

.pdf-preview__frame {
  flex: 1;
  width: 100%;
  border: 0;
}

/* Falls die App-Seite selbst gedruckt wird: Leiste nie mitdrucken */
@media print {
  .pdf-preview__toolbar { display: none; }
}
</style>
