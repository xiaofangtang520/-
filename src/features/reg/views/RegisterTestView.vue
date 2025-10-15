<template>
  <div style="padding: 20px;">
    <h1>注册测试页面</h1>
    <p>这是一个测试页面，用于验证路由是否正常工作</p>
    <div>localStorage中的token: {{ token }}</div>
    <button @click="clearToken">清除Token</button>
    <div style="margin-top: 20px;">
      <a href="/register?code=67EYFMH1">访问注册页面(查询参数)</a>
    </div>
    <div style="margin-top: 10px;">
      <a href="/register/67EYFMH1">访问注册页面(路径参数)</a>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

const token = ref(localStorage.getItem('token'));

const clearToken = () => {
  localStorage.removeItem('token');
  alert('Token已清除!');
  window.location.reload();
};
</script> 