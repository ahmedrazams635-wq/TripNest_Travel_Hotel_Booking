<script setup lang="ts">
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js'
import { useThemeStore } from '~/stores/theme'
import { formatCurrency } from '~/utils/format'

/** Monthly travel spend (Chart.js, tree-shaken to the bar chart pieces). */
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps<{ data: { label: string; total: number }[] }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const theme = useThemeStore()
let chart: Chart<'bar'> | null = null

function colors() {
  const dark = theme.isDark
  return { bar: dark ? '#27bfab' : '#0f766e', grid: dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,15,12,0.06)', text: dark ? '#bdbab0' : '#6b675d' }
}

function render() {
  if (!canvas.value) return
  chart?.destroy()
  const c = colors()
  chart = new Chart(canvas.value, {
    type: 'bar',
    data: {
      labels: props.data.map((d) => d.label),
      datasets: [{ label: 'Spend', data: props.data.map((d) => d.total), backgroundColor: c.bar, borderRadius: 8, maxBarThickness: 36 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 500 },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => formatCurrency(Number(ctx.parsed.y)) } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: c.text } },
        y: { beginAtZero: true, grid: { color: c.grid }, border: { display: false }, ticks: { color: c.text, callback: (v) => formatCurrency(Number(v)) } },
      },
    },
  })
}

onMounted(render)
watch(() => [props.data, theme.isDark], render, { deep: true })
onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div>
    <div class="h-60">
      <canvas ref="canvas" role="img" :aria-label="`Bar chart of monthly travel spending: ${data.map((d) => `${d.label} ${formatCurrency(d.total)}`).join(', ')}`" />
    </div>
    <!-- Text alternative for assistive technology -->
    <table class="sr-only">
      <caption>Monthly travel spending</caption>
      <tr v-for="d in data" :key="d.label"><th scope="row">{{ d.label }}</th><td>{{ formatCurrency(d.total) }}</td></tr>
    </table>
  </div>
</template>
