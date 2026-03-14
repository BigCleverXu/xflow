<script setup lang="ts">
import type { DateValue } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { computed, ref, watch } from 'vue'
import { CalendarDate } from '@internationalized/date'
import { Calendar as CalendarIcon } from 'lucide-vue-next'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import 'dayjs/locale/zh-cn'
import {
  Calendar,
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNextButton,
  CalendarPrevButton,
} from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

dayjs.extend(customParseFormat)
dayjs.locale('zh-cn')

interface Props {
  modelValue?: string
  defaultValue?: string
  placeholder?: string
  disabled?: boolean
  class?: HTMLAttributes['class']
  format?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  defaultValue: undefined,
  placeholder: '选择日期时间',
  disabled: false,
  class: '',
  format: 'YYYY-MM-DD HH:mm:ss',
})

const emits = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const open = ref(false)
const selectedDate = ref<DateValue | undefined>()
const hour = ref(0)
const minute = ref(0)
const second = ref(0)

// 中文星期
const weekDays = ['一', '二', '三', '四', '五', '六', '日']

// 小时选项 (0-23)
const hourOptions = Array.from({ length: 24 }, (_, i) => i)

// 分钟选项 (0-59)
const minuteOptions = Array.from({ length: 60 }, (_, i) => i)

// 秒选项 (0-59)
const secondOptions = Array.from({ length: 60 }, (_, i) => i)

// 格式化显示的日期时间
const formattedValue = computed(() => {
  if (!selectedDate.value) return ''

  const year = selectedDate.value.year
  const month = String(selectedDate.value.month).padStart(2, '0')
  const day = String(selectedDate.value.day).padStart(2, '0')
  const h = String(hour.value).padStart(2, '0')
  const m = String(minute.value).padStart(2, '0')
  const s = String(second.value).padStart(2, '0')

  return `${year}-${month}-${day} ${h}:${m}:${s}`
})

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      const parsed = dayjs(newVal, props.format)
      if (parsed.isValid()) {
        hour.value = parsed.hour()
        minute.value = parsed.minute()
        second.value = parsed.second()
        selectedDate.value = new CalendarDate(
          parsed.year(),
          parsed.month() + 1,
          parsed.date(),
        )
      }
    } else {
      selectedDate.value = undefined
      hour.value = 0
      minute.value = 0
      second.value = 0
    }
  },
  { immediate: true },
)

// 监听日期选择变化
watch(selectedDate, () => {
  updateValue()
})

// 监听时间变化
watch([hour, minute, second], () => {
  updateValue()
})

function updateValue() {
  if (selectedDate.value) {
    emits('update:modelValue', formattedValue.value)
  }
}

function handleNow() {
  const now = dayjs()
  hour.value = now.hour()
  minute.value = now.minute()
  second.value = now.second()
  selectedDate.value = new CalendarDate(now.year(), now.month() + 1, now.date())
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        :disabled="disabled"
        :class="
          cn(
            'w-full justify-start text-left font-normal',
            !selectedDate && 'text-muted-foreground',
            props.class,
          )
        "
      >
        <CalendarIcon class="mr-2 h-4 w-4" />
        {{ selectedDate ? formattedValue : placeholder }}
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0" align="start">
      <Calendar
        v-model="selectedDate"
        :week-starts-on="1"
        locale="zh-CN"
        class="border-0"
      >
        <template #default="{ grid }">
          <CalendarHeader>
            <CalendarPrevButton />
            <CalendarHeading />
            <CalendarNextButton />
          </CalendarHeader>
          <CalendarGrid>
            <CalendarGridHead>
              <CalendarGridRow>
                <CalendarHeadCell
                  v-for="day in weekDays"
                  :key="day"
                  class="w-9"
                >
                  {{ day }}
                </CalendarHeadCell>
              </CalendarGridRow>
            </CalendarGridHead>
            <CalendarGridBody>
              <template
                v-for="(monthGrid, monthIndex) in grid"
                :key="monthIndex"
              >
                <CalendarGridRow
                  v-for="(week, weekIndex) in monthGrid.rows"
                  :key="`week-${monthIndex}-${weekIndex}`"
                >
                  <CalendarCell
                    v-for="(day, dayIndex) in week"
                    :key="`day-${monthIndex}-${weekIndex}-${dayIndex}`"
                    :date="day"
                  >
                    <CalendarCellTrigger :day="day" :month="monthGrid.value" />
                  </CalendarCell>
                </CalendarGridRow>
              </template>
            </CalendarGridBody>
          </CalendarGrid>
        </template>
      </Calendar>

      <!-- 时间选择器 -->
      <div class="border-t border-border p-3">
        <div class="flex items-center justify-center gap-2">
          <!-- 小时选择 -->
          <select
            v-model.number="hour"
            class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option v-for="h in hourOptions" :key="h" :value="h">
              {{ String(h).padStart(2, '0') }}
            </option>
          </select>
          <span class="text-sm">:</span>

          <!-- 分钟选择 -->
          <select
            v-model.number="minute"
            class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option v-for="m in minuteOptions" :key="m" :value="m">
              {{ String(m).padStart(2, '0') }}
            </option>
          </select>
          <span class="text-sm">:</span>

          <!-- 秒选择 -->
          <select
            v-model.number="second"
            class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option v-for="s in secondOptions" :key="s" :value="s">
              {{ String(s).padStart(2, '0') }}
            </option>
          </select>
        </div>

        <!-- 现在 按钮 -->
        <div class="mt-2 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            class="h-7 text-xs"
            @click="handleNow"
          >
            现在
          </Button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
