<template>
  <div ref="dropdownRef" class="theme-dropdown">
    <!-- 主按钮 -->
    <button class="theme-btn" @click="toggleDropdown">
      <span class="btn-glow"></span>
      <span class="btn-text">主题色</span>
    </button>

    <!-- 下拉菜单 -->
    <transition name="dropdown">
      <div v-if="isOpen" class="dropdown-menu">
        <div class="menu-header">
          <span>滤镜设置</span>
        </div>

        <!-- 预设主题部分 -->
        <div class="preset-section">
          <div class="preset-label">快速预设</div>
          <div class="preset-grid">
            <button
                v-for="preset in presets"
                :key="preset.name"
                class="preset-btn"
                :class="{ active: isActivePreset(preset) }"
                @click="applyPreset(preset)"
            >
              <!-- 色卡:应用反向滤镜抵消全局滤镜 -->
              <div
                  class="preset-preview"
                  :style="{
                    filter: getCounterFilter(preset),
                    '--preset-invert': `${preset.invert}%`,
                    '--preset-hue': `${preset.hueRotate}deg`
                  }"
              ></div>
              <span>{{ preset.label }}</span>
            </button>
          </div>
        </div>

        <!-- Invert 反转控制 -->
        <div class="control-item">
          <div class="control-label">
            <span>反转 (Invert)</span>
            <span class="value">{{ invertValue }}%</span>
          </div>
          <input
              type="range"
              v-model.number="invertValue"
              min="0"
              max="100"
              step="1"
              class="slider"
          />
        </div>

        <!-- Hue Rotate 色相旋转控制 -->
        <div class="control-item">
          <div class="control-label">
            <span>色相旋转 (Hue)</span>
            <span class="value">{{ hueRotateValue }}°</span>
          </div>
          <input
              type="range"
              v-model.number="hueRotateValue"
              min="0"
              max="360"
              step="1"
              class="slider hue"
          />
        </div>

        <!-- 重置按钮 -->
        <div class="menu-footer">
          <button class="reset-btn" @click="handleReset">
            重置为默认
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useFilterStore } from '@/stores/filterStore'

const filterStore = useFilterStore()
const { invertValue, hueRotateValue } = storeToRefs(filterStore)
const { resetToDefault, setPreset } = filterStore

// 下拉菜单显示状态
const isOpen = ref(false)
const dropdownRef = ref(null)

// 4种预设主题配置
const presets = [
  { name: 'default', label: '默认', invert: 0, hueRotate: 0 },
  { name: 'dark', label: '浅色', invert: 100, hueRotate: 180 },
  { name: 'warm', label: '红色', invert: 0, hueRotate: 130 },
  { name: 'cool', label: '绿色', invert: 0, hueRotate: 265 }
]

// 核心函数:计算反向滤镜来抵消全局滤镜效果
const getCounterFilter = (preset) => {
  // 先抵消全局滤镜,再应用预设滤镜
  // invert的对冲:如果全局invert是100%,需要再invert 100%来抵消
  // hue-rotate的对冲:需要反向旋转相同角度

  const counterInvert = invertValue.value === 100 ? 100 : 0
  const counterHue = -hueRotateValue.value

  // 最终滤镜 = 抵消全局滤镜 + 预设自身滤镜
  const finalInvert = counterInvert === 100 ? (preset.invert === 100 ? 0 : 100) : preset.invert
  const finalHue = counterHue + preset.hueRotate

  return `invert(${finalInvert}%) hue-rotate(${finalHue}deg)`
}

// 切换下拉菜单
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

// 应用预设主题
const applyPreset = (preset) => {
  setPreset(preset.invert, preset.hueRotate)
}

// 判断当前是否为激活的预设
const isActivePreset = (preset) => {
  return invertValue.value === preset.invert && hueRotateValue.value === preset.hueRotate
}

// 重置
const handleReset = () => {
  resetToDefault()
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.theme-dropdown {
  position: relative;
  display: inline-block;
  margin-left: 10px;
}

/* 主按钮美化 - 玻璃态渐变效果 */
.theme-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 5px 14px;
  background: linear-gradient(135deg, #1f86f4 0%, #0d5ebd 100%);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 5px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
      0 4px 15px rgba(31, 134, 244, 0.4),
      0 1px 3px rgba(0, 0, 0, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

/* 按钮发光层 */
.btn-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.3),
      transparent
  );
  transition: left 0.6s ease;
}

/* 按钮文字 */
.btn-text {
  position: relative;
  z-index: 1;
  letter-spacing: 0.5px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

/* 悬停效果 */
.theme-btn:hover {
  transform: translateY(-3px) scale(1.02);
  background: linear-gradient(135deg, #2a95ff 0%, #1565c0 100%);
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow:
      0 8px 25px rgba(31, 134, 244, 0.6),
      0 3px 8px rgba(0, 0, 0, 0.15),
      inset 0 1px 0 rgba(255, 255, 255, 0.3),
      0 0 20px rgba(59, 130, 246, 0.4);
}

.theme-btn:hover .btn-glow {
  left: 100%;
}

/* 按下效果 */
.theme-btn:active {
  transform: translateY(-1px) scale(0.98);
  box-shadow:
      0 2px 10px rgba(31, 134, 244, 0.5),
      0 1px 3px rgba(0, 0, 0, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

/* 聚焦效果 */
.theme-btn:focus {
  outline: none;
  box-shadow:
      0 4px 15px rgba(31, 134, 244, 0.4),
      0 0 0 4px rgba(31, 134, 244, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

/* 下拉菜单 - 蓝色渐变背景 */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 320px;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #3b82f6 100%);
  border: 2px solid #60a5fa;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(59, 130, 246, 0.35),
  0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  padding: 16px;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.menu-header {
  padding-bottom: 12px;
  border-bottom: 2px solid rgba(96, 165, 250, 0.5);
  margin-bottom: 16px;
}

.menu-header span {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* 预设主题部分 */
.preset-section {
  margin-bottom: 20px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.preset-label {
  font-size: 13px;
  color: #e0f2fe;
  margin-bottom: 12px;
  font-weight: 500;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 4px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.preset-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(96, 165, 250, 0.6);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
  transform: translateY(-2px);
}

.preset-btn.active {
  background: rgba(96, 165, 250, 0.3);
  border-color: #60a5fa;
  box-shadow: 0 0 12px rgba(96, 165, 250, 0.6);
}

.preset-btn span {
  font-size: 11px;
  color: #e0f2fe;
  font-weight: 500;
}

/* 色卡预览 - 使用背景色而非渐变,更容易看出效果 */
.preset-preview {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #60A5FA 100%);
  border: 2px solid rgba(96, 165, 250, 0.5);
  transition: all 0.3s ease;
}

.preset-btn:hover .preset-preview {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5);
}

/* 控制项 */
.control-item {
  margin-bottom: 20px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(5px);
  transition: all 0.3s ease;
}

.control-item:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(96, 165, 250, 0.6);
  box-shadow: 0 2px 12px rgba(59, 130, 246, 0.3);
  transform: translateY(-2px);
}

.control-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
  color: #e0f2fe;
  font-weight: 500;
}

.value {
  font-weight: 700;
  color: #ffffff;
  background: rgba(59, 130, 246, 0.4);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid rgba(96, 165, 250, 0.3);
}

/* 滑块样式 - 蓝色主题 */
.slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.3) 0%, rgba(147, 197, 253, 0.5) 100%);
  outline: none;
  -webkit-appearance: none;
  cursor: pointer;
  border: 1px solid rgba(96, 165, 250, 0.4);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2) inset;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%);
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(96, 165, 250, 0.6),
  0 0 0 3px rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
  border: 2px solid #ffffff;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.3);
  box-shadow: 0 4px 16px rgba(96, 165, 250, 0.8),
  0 0 0 4px rgba(255, 255, 255, 0.4);
  background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 50%, #3b82f6 100%);
}

.slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%);
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 3px 10px rgba(96, 165, 250, 0.6),
  0 0 0 3px rgba(255, 255, 255, 0.3);
  transition: all 0.2s ease;
}

.slider::-moz-range-thumb:hover {
  transform: scale(1.3);
  box-shadow: 0 4px 16px rgba(96, 165, 250, 0.8),
  0 0 0 4px rgba(255, 255, 255, 0.4);
  background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 50%, #3b82f6 100%);
}

.slider.hue {
  background: linear-gradient(to right,
  hsl(0, 100%, 50%),
  hsl(60, 100%, 50%),
  hsl(120, 100%, 50%),
  hsl(180, 100%, 50%),
  hsl(240, 100%, 50%),
  hsl(300, 100%, 50%),
  hsl(360, 100%, 50%)
  );
  border: 1px solid rgba(96, 165, 250, 0.5);
  box-shadow: 0 3px 10px rgba(59, 130, 246, 0.4);
}

.slider.hue::-webkit-slider-thumb {
  background: linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%);
  border: 3px solid #3b82f6;
  box-shadow: 0 3px 12px rgba(59, 130, 246, 0.7),
  0 0 0 2px rgba(255, 255, 255, 0.5);
}

.slider.hue::-webkit-slider-thumb:hover {
  border-color: #60a5fa;
  transform: scale(1.3);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.9),
  0 0 0 3px rgba(255, 255, 255, 0.6);
}

.slider.hue::-moz-range-thumb {
  background: linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%);
  border: 3px solid #3b82f6;
  box-shadow: 0 3px 12px rgba(59, 130, 246, 0.7),
  0 0 0 2px rgba(255, 255, 255, 0.5);
}

/* 底部按钮 */
.menu-footer {
  padding-top: 12px;
  border-top: 2px solid rgba(96, 165, 250, 0.5);
}

.reset-btn {
  width: 100%;
  padding: 10px;
  background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
}

.reset-btn:hover {
  background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(96, 165, 250, 0.6);
  border-color: rgba(255, 255, 255, 0.5);
}

.reset-btn:active {
  transform: translateY(0);
}

/* 下拉动画 */
.dropdown-enter-active {
  animation: dropdown-in 0.3s ease;
}

.dropdown-leave-active {
  animation: dropdown-out 0.2s ease;
}

@keyframes dropdown-in {
  0% {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes dropdown-out {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
}

/* 响应式优化 */
@media (max-width: 768px) {
  .dropdown-menu {
    min-width: 280px;
  }
}
</style>
