<template>
  <div class="container">
    <h1>Тестовое задание</h1>
    <button @click="login" :disabled="loading">
      {{ loading ? 'Входим' : 'Войти' }}
    </button>
    <p v-if="message" class="message" :class="messageType">
      {{ message }}
    </p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      message: '',
      messageType: ''
    };
  },
  methods: {
    async login() {
      this.loading = true;
      this.message = 'Отправляем запрос на вход...';
      this.messageType = 'info';

      try {
        const response = await fetch('http://localhost:3001/auth/login', {
          method: 'POST',
          credentials: 'include' 
        });

        if (response.ok) {
          this.message = 'Выполняется вход...';
          this.messageType = 'success';

          setTimeout(() => {
            this.message = '';
            this.messageType = '';
            this.$router.push('/userInfo');
          }, 800);
        } else {
          const data = await response.json();
          this.message = `Ошибка входа: ${data.error || 'неизвестная ошибка'}`;
          this.messageType = 'error';
        }
      } catch (error) {
        console.error('Ошибка сети:', error);
        this.message = `Ошибка сети: ${error.message}`;
        this.messageType = 'error';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style>
.container {
  max-width: 800px;
  margin: 40px auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  line-height: 1.6;
}

button {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 5px;
  margin: 10px 0;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  padding: 10px;
  border-radius: 5px;
  margin: 10px 0;
}

.message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.message.info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

</style>
