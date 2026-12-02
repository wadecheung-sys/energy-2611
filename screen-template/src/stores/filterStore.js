// stores/filterStore.js
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useFilterStore = defineStore('filter', () => {
    // 从 localStorage 初始化数据
    const getInitialInvertValue = () => {
        const saved = localStorage.getItem('filter-invert')
        return saved ? parseInt(saved) : 0
    }

    const getInitialHueRotateValue = () => {
        const saved = localStorage.getItem('filter-hue-rotate')
        return saved ? parseInt(saved) : 0
    }

    // 滤镜数值状态
    const invertValue = ref(getInitialInvertValue()) // invert 0-100
    const hueRotateValue = ref(getInitialHueRotateValue()) // hue-rotate 0-360

    // 监听数据变化并保存到 localStorage
    watch(invertValue, (newValue) => {
        localStorage.setItem('filter-invert', newValue.toString())
    }, { immediate: false })

    watch(hueRotateValue, (newValue) => {
        localStorage.setItem('filter-hue-rotate', newValue.toString())
    }, { immediate: false })

    // 计算完整的滤镜样式字符串
    const filterStyle = computed(() => {
        return `filter: invert(${invertValue.value}%) hue-rotate(${hueRotateValue.value}deg)`
    })

    // 设置预设主题
    const setPreset = (invert, hueRotate) => {
        invertValue.value = invert
        hueRotateValue.value = hueRotate
    }

    // 重置为默认值
    const resetToDefault = () => {
        invertValue.value = 0
        hueRotateValue.value = 0
        localStorage.removeItem('filter-invert')
        localStorage.removeItem('filter-hue-rotate')
    }

    return {
        invertValue,
        hueRotateValue,
        filterStyle,
        setPreset,
        resetToDefault
    }
})
