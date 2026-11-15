<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { UI } from '../constants/ui'
import { SHEET_TEMPLATE_DOWNLOAD_URL } from '../services/SheetTemplateStorage'

const emit = defineEmits<{
  (e: 'close'): void
}>()

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="template-missing" @click.self="emit('close')">
    <div class="template-missing__dialog" role="alertdialog" :aria-label="UI.sheetTemplateMissingTitle">
      <h2>{{ UI.sheetTemplateMissingTitle }}</h2>
      <p>{{ UI.sheetTemplateMissingText }}</p>
      <p>
        {{ UI.sheetTemplateDownloadHint }}<br />
        <a :href="SHEET_TEMPLATE_DOWNLOAD_URL" target="_blank" rel="noopener noreferrer">{{ SHEET_TEMPLATE_DOWNLOAD_URL }}</a>
      </p>
      <div class="template-missing__actions">
        <RouterLink class="btn-confirm" :to="{ name: 'rules' }">{{ UI.sheetTemplateToRules }}</RouterLink>
        <button class="btn-cancel" @click="emit('close')">{{ UI.sheetTemplateClose }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.template-missing {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.45);
}

.template-missing__dialog {
  max-width: 34rem;
  padding: 1.25rem 1.5rem;
  background: #fff;
  border-radius: 6px;
  font-family: sans-serif;
  line-height: 1.5;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.template-missing__dialog h2 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}

.template-missing__dialog a {
  color: #2a4a7a;
  word-break: break-all;
}

.template-missing__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
}

.template-missing__actions .btn-confirm {
  text-decoration: none;
}
</style>
