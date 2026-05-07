<template>
  <div 
    class="glass-card"
    :class="[
      `elevation-${elevation}`,
      { 'hover-effect': hover, 'clickable': clickable }
    ]"
  >
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'GlassCard',
  props: {
    elevation: {
      type: Number,
      default: 1,
      validator: value => value >= 0 && value <= 3
    },
    hover: {
      type: Boolean,
      default: false
    },
    clickable: {
      type: Boolean,
      default: false
    }
  }
};
</script>

<style scoped>
.glass-card {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  padding: 20px;
  transition: all 0.3s ease;
}

.elevation-0 {
  box-shadow: none;
}

.elevation-1 {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.elevation-2 {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.elevation-3 {
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.12);
}

.hover-effect:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.15);
}

.clickable {
  cursor: pointer;
}
</style> 