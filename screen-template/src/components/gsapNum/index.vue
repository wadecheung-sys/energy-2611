<template>
  <div v-if="show" class="gsapNum numcardItem1">
    <span
        class="gsapNum"
        ref="number"
        :style="{ color }"
    >
      {{ displayValue }}
    </span>
  </div>
</template>

<script>
import { gsap } from 'gsap';

export default {
  props: {
    number: {
      type: [Number, String],
      default() {
        return 0;
      },
    },
    comma: {
      type: Boolean,
      default: false,
    },
    delay: {
      type: [Number, String],
      default() {
        return 0;
      },
    },
    color: {
      type: String,
      default: '#FFFFFF',
    },
  },
  data() {
    return {
      rawNumber: 0,
      show: true,
      showComma: false,
      decimalPlaces: 0,
      isNumericValue: true,
      animationTween: null,
    };
  },
  computed: {
    displayValue() {
      if (!this.isNumericValue) {
        return this.number;
      }

      const value = Number(this.rawNumber);

      if (!Number.isFinite(value)) {
        return this.number;
      }

      if (this.showComma) {
        return new Intl.NumberFormat('zh-CN', {
          minimumFractionDigits: this.decimalPlaces,
          maximumFractionDigits: this.decimalPlaces,
        }).format(value);
      }

      return this.decimalPlaces > 0
          ? value.toFixed(this.decimalPlaces)
          : String(Math.round(value));
    },
    currentNumber: {
      get() {
        return this.rawNumber;
      },
      set(value) {
        this.rawNumber = value;
      },
    },
  },
  watch: {
    number: {
      immediate: false,
      handler(newVal) {
        this.startAnimation(newVal);
      },
    },
    show() {
      this.startAnimation(this.number);
    },
    comma(newVal) {
      this.showComma = newVal;
    },
  },
  methods: {
    isValidNumber(value) {
      if (typeof value === 'number') {
        return Number.isFinite(value);
      }

      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed === '') return false;
        return Number.isFinite(Number(trimmed));
      }

      return false;
    },
    getDecimalPlaces(value) {
      const str = String(value).trim();
      if (!str.includes('.')) return 0;
      return (str.split('.')[1] || '').length;
    },
    killTween() {
      if (this.animationTween) {
        this.animationTween.kill();
        this.animationTween = null;
      }
    },
    startAnimation(value) {
      if (!this.show) return;

      this.killTween();
      this.showComma = this.comma;

      if (!this.isValidNumber(value)) {
        this.isNumericValue = false;
        this.rawNumber = value;
        return;
      }

      const target = Number(value);
      this.isNumericValue = true;
      this.decimalPlaces = this.getDecimalPlaces(value);
      this.rawNumber = 0;

      this.animationTween = gsap.to(this, {
        currentNumber: target,
        duration: 2,
        delay: parseFloat(this.delay) || 0,
        ease: 'power1.out',
        onUpdate: () => {
          const current = Number(this.currentNumber);

          if (this.decimalPlaces === 0) {
            this.rawNumber = Math.round(current);
          } else {
            this.rawNumber = current;
          }
        },
        onComplete: () => {
          this.rawNumber = target;
          this.animationTween = null;
        },
      });
    },
  },
  mounted() {
    this.showComma = this.comma;
    this.startAnimation(this.number);
  },
  beforeUnmount() {
    this.killTween();
  },
};
</script>

<style lang="scss" scoped>
.numcardItem1 {
  .gsapNum {
    width: auto !important;
    font-size: 26px;
    font-family: DingTalkJinBuTi;
    font-weight: normal;
    animation: slideUp 1s forwards;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>