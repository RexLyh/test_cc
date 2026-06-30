<template>
  <div class="header">
    <h1>🧠 记忆翻牌</h1>
    <p class="subtitle">找到所有相同的表情吧！</p>
  </div>
</template>

<style scoped>
.header {
  text-align: center;
}

.header h1 {
  font-size: clamp(1.6rem, 5vw, 2.2rem);
  background: linear-gradient(135deg, #7c4dff, #e040fb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 800;
  letter-spacing: 2px;
}

.subtitle {
  font-size: 0.85rem;
  color: #999;
  margin-top: 2px;
}
</style>
