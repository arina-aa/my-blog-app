<template>
  <div class="create-post-page">
    <div class="back-to-main">
        <router-link :to="'/posts'">
          <p>На главную</p>
        </router-link> 
     <div class="divider"></div>
    </div>
    <div class="main-content">
      <h1>{{ isEditMode ? 'Редактировать пост' : 'Создать пост' }}</h1>
      <div class="form-container">
        <form @submit.prevent="submitForm" >
          <input v-model="form.title" placeholder="Заголовок" required />
          <textarea v-model="form.briefDescription" placeholder="Краткое описание" required></textarea>
          <textarea v-model="form.fullDescription" placeholder="Полное описание" required></textarea>
          <button :disabled="loading">
            {{ loading ? 'Отправляем...' : isEditMode ? 'Сохранить изменения' : 'Создать' }}
          </button>
        </form>
      </div>


      <p v-if="message" class="message" :class="messageType">{{ message }}</p>
    </div>
  </div>
</template>

<script>
import './CreatePostPage.css'
export default {
  data() {
    return {
      form: {
        title: '',
        briefDescription: '',
        fullDescription: '',
      },
      loading: false,
      message: '',
      messageType: '',
      isEditMode: false, // Флаг для режима редактирования
      postId: null, // ID поста для редактирования
    };
  },

  created() {
    // Получаем postId из URL
    this.postId = this.$route.query.postId;

    // Если есть postId, переходим в режим редактирования
    if (this.postId) {
      this.isEditMode = true;
      this.fetchPostData();
    }
  },

  methods: {
    async fetchPostData() {
      try {
        const response = await fetch(`/api/post/${this.postId}`, { credentials: 'include' });
        if (!response.ok) {
          throw new Error(`Ошибка загрузки поста: ${response.status}`);
        }

        const post = await response.json();
        this.form.title = post.title;
        this.form.briefDescription = post.briefDescription;
        this.form.fullDescription = post.fullDescription;
      } catch (error) {
        console.error('Ошибка при загрузке поста:', error);
        this.message = 'Не удалось загрузить данные поста.';
        this.messageType = 'error';
      }
    },

// async submitForm() {
//       this.message = '';
//       this.messageType = '';

//       // Валидация формы
//       if (!this.form.title.trim()) {
//         this.message = 'Заголовок обязателен.';
//         this.messageType = 'error';
//         return;
//       }

//       if (this.form.title.trim().length > 50) {
//         this.message = 'Заголовок не должен превышать 50 символов.';
//         this.messageType = 'error';
//         return;
//       }

//       if (!this.form.briefDescription.trim()) {
//         this.message = 'Краткое описание обязательно.';
//         this.messageType = 'error';
//         return;
//       }

//       if (this.form.briefDescription.trim().length > 100) {
//         this.message = 'Краткое описание не может превышать 100 символов.';
//         this.messageType = 'error';
//         return;
//       }

//       if (this.form.fullDescription.trim().length > 255) {
//         this.message = 'Полное описание не может превышать 255 символов.';
//         this.messageType = 'error';
//         return;
//       }

//       this.loading = true;

//       const userId = parseInt(localStorage.getItem('userId'), 10);
//       if (isNaN(userId)) {
//         this.message = 'Ошибка: некорректный ID пользователя.';
//         this.messageType = 'error';
//         this.loading = false;
//         return;
//       }

//       // Проверка postId
//       if (!this.postId || isNaN(this.postId)) {
//         this.message = 'Ошибка: некорректный ID поста.';
//         this.messageType = 'error';
//         this.loading = false;
//         return;
//       }

//       const payload = {
//         id: this.postId,
//         title: this.form.title,
//         briefDescription: this.form.briefDescription,
//         fullDescription: this.form.fullDescription,
//       };

//       try {
//         let response;
//         if (this.isEditMode) {
//           // Редактирование поста
//           console.log('Отправляем PUT-запрос:', '/post');
//           console.log('Данные:', payload);

//           response = await fetch('/api/post', {
//             method: 'PUT',
//             credentials: 'include',
//             headers: {
//               'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(payload),
//           });
//         } else {
//           // Создание нового поста
//           response = await fetch(`/api/post?userInfoId=${userId}`, {
//             method: 'POST',
//             credentials: 'include',
//             headers: {
//               'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(payload),
//           });
//         }

//         if (response.ok) {
//           this.message = this.isEditMode ? 'Пост успешно обновлен!' : 'Пост успешно создан!';
//           this.messageType = 'success';

//           setTimeout(() => {
//             this.$router.push('/posts');
//           }, 1000);
//         } else {
//           const errorText = await response.text();
//           this.message = `Ошибка: ${response.status} ${errorText}`;
//           console.log(errorText);
//           this.messageType = 'error';
//         }
//       } catch (err) {
//         this.message = 'Ошибка сети.';
//         this.messageType = 'error';
//       } finally {
//         this.loading = false;
//       }
//     },
async submitForm() {
  this.message = '';
  this.messageType = '';

  // Валидация формы
  if (!this.form.title.trim()) {
    this.message = 'Заголовок обязателен.';
    this.messageType = 'error';
    return;
  }

  if (this.form.title.trim().length > 50) {
    this.message = 'Заголовок не должен превышать 50 символов.';
    this.messageType = 'error';
    return;
  }

  if (!this.form.briefDescription.trim()) {
    this.message = 'Краткое описание обязательно.';
    this.messageType = 'error';
    return;
  }

  if (this.form.briefDescription.trim().length > 100) {
    this.message = 'Краткое описание не может превышать 100 символов.';
    this.messageType = 'error';
    return;
  }

  if (this.form.fullDescription.trim().length > 255) {
    this.message = 'Полное описание не может превышать 255 символов.';
    this.messageType = 'error';
    return;
  }

  this.loading = true;

  const userId = parseInt(localStorage.getItem('userId'), 10);
  if (isNaN(userId)) {
    this.message = 'Ошибка: некорректный ID пользователя.';
    this.messageType = 'error';
    this.loading = false;
    return;
  }

  const payload = {
    title: this.form.title,
    briefDescription: this.form.briefDescription,
    fullDescription: this.form.fullDescription,
  };

  try {
    let response;
    if (this.isEditMode) {
      // Редактирование поста
      console.log('Отправляем PUT-запрос:', `/api/post/${this.postId}`);
      console.log('Данные:', payload);

      response = await fetch(`/api/post/${this.postId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: this.form.title,
          briefDescription: this.form.briefDescription,
          fullDescription: this.form.fullDescription,
          id: Number(this.postId)
        }),
      });
    } else {
      // Создание нового поста
      response = await fetch(`/api/post?userInfoId=${userId}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    }

    if (response.ok) {
      this.message = this.isEditMode ? 'Пост успешно обновлен!' : 'Пост успешно создан!';
      this.messageType = 'success';

      setTimeout(() => {
        this.$router.push('/posts');
      }, 1000);
    } else {
      const errorText = await response.text();
      this.message = `Ошибка: ${response.status} ${errorText}`;
      console.log(errorText);
      this.messageType = 'error';
    }
  } catch (err) {
    this.message = 'Ошибка сети.';
    this.messageType = 'error';
  } finally {
    this.loading = false;
  }
}
  },
};
</script>

