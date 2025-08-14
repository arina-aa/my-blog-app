<template>
  <div class = 'container'>
  <p v-if="message" class="message" :class="messageType">{{ message }}</p>
  <div class="user-info-page">
    <div v-if="step === 'login'">
      <h1>Добро пожаловать!</h1>
      <form @submit.prevent="handleLogin">
          <label for="email">Введите ваш email:</label>
          <input id="email" name='email' v-model="form.blogName" placeholder="Email" type="email" maxlength="50" required />
          <button type="submit" :disabled="loading">
            {{ loading ? 'Проверяем' : 'Войти' }}
          </button>
      </form>
    </div>

    <div class="registration">
      <div v-if="step === 'register'">
        <h1>Создайте профиль</h1>
          <form @submit.prevent="register">
            <label for="email">Введите ваш email:</label>
            <input id="email" name='email' v-model="form.blogName" placeholder="Email" type="email" maxlength="50" required />
            <label for="username">Введите ваше имя:</label>
            <input id="username" name='username' v-model="form.fullName" placeholder="Отображаемое имя автора" maxlength="50" required />
            <button :disabled="loading">
            {{ loading ? 'Сохраняем...' : 'Создать профиль' }}
          </button>
          <router-link to="/create-post" v-if="currentUser">
            Написать пост
          </router-link>
        </form>
      </div>
    </div>
  </div>
  </div>
</template>

<script>
import './UserInfoPage.css'
export default {
  data() {
    return {
      form: { blogName: '', fullName: '' },
      step: 'login',
      loading: false,
      message: '',
      messageType: ''
    };
  },

  created() {
      if (localStorage.getItem('justRegistered') && localStorage.getItem('redirectAfterLogin')) {
          const redirect = localStorage.getItem('redirectAfterLogin');
          localStorage.removeItem('justRegistered');
          localStorage.removeItem('redirectAfterLogin');
          this.$router.replace(redirect);
      }

      const reloadRedirect = localStorage.getItem('redirectAfterReload');
      if (reloadRedirect) {
        localStorage.removeItem('redirectAfterReload');
        this.$router.replace(reloadRedirect);
      }
  },

  methods: {
    async handleLogin () {
      this.loading = true;
      this.message = '';
      this.messageType = '';

      try {
        const savedUsers = await fetch('/api/userInfo/findAll', {
            method: 'GET',
            credentials: 'include'
        });
        const users = await savedUsers.json();
        const user = users.find(user => user.blogName === this.form.blogName);

        if(user) {
          localStorage.clear();  
          localStorage.setItem('userId', user.id);

          this.message = 'Успешный вход!';
          this.messageType = 'success';

          localStorage.setItem('redirectAfterReload', '/posts');

          setTimeout(() => location.reload(), 1000); 
        } else {
          this.step = 'register';
          this.message = 'Аккаунт не найден! Пройдите регистрацию.';
          this.messageType = 'info';
        }
      }
      catch (err) {
        this.message = 'Ошибка входа';
        this.messageType = 'error';
      } finally {
        this.loading = false;
      }
    },

    async register () {
      this.loading = true;
      this.message = 'Создание профиля';
      this.messageType = 'info';

      localStorage.removeItem('userId');
      localStorage.removeItem('justRegistered');
      localStorage.removeItem('redirectAfterLogin');

      if (!this.form.fullName.trim()) {
        this.message = 'Имя обязательно!';
        this.messageType = 'error';
        this.loading = false;
        return;
      }

      try {
        const savedUsers = await fetch('/api/userInfo/findAll', {
            method: 'GET',
            credentials: 'include'
        });
        const users = await savedUsers.json();
        const user = users.find(user => user.blogName === this.form.blogName);

        if(user) {
          localStorage.setItem('userId', user.id);
          this.message = 'Успешный вход!';
          this.messageType = 'success';
          setTimeout(() => this.$router.push('/posts'), 1000);
          return;
        }

        const response = await fetch('/api/userInfo', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.form)
        });

        if (response.ok) {
          this.message = 'Профиль создан!';
          this.messageType = 'success';
          this.step = 'register';

          const newUser = await response.json();

          localStorage.setItem('userId', newUser.id);

          localStorage.setItem('justRegistered', 'true');
          localStorage.setItem('redirectAfterLogin', '/create-post');
  
          setTimeout(() => {
            location.reload();
          }, 1000);
        } else {
          const text = await response.text();
          this.message = `Ошибка: ${response.status} ${text}`;
          this.messageType = 'error';
        }
      } catch (e) {
        this.message = 'Ошибка сети';
        this.messageType = 'error';
      } finally {
        this.loading = false;
      }
      },
      }
};
</script>
<!-- 
<style>
.user-info-page {
  max-width: 600px;
  margin: 40px auto;
  padding: 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.user-info-page h1 {
  font-size: 28px;
  margin-bottom: 15px;
}

.user-info-page label {
  font-weight: bold;
  margin-bottom: 5px;
  display: block;
}

.user-info-page form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.user-info-page input {
  padding: 10px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.user-info-page input.readonly {
  background-color: #f8f9fa;
  color: #6c757d;
  cursor: not-allowed;
}

.user-info-page button {
  background-color: #007bff;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.user-info-page button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

</style> -->