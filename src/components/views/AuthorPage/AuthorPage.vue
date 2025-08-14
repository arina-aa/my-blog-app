<template>
  <div class="author-page">
    <div class="back-to-main">
        <router-link :to="'/posts'">
          <p>На главную</p>
        </router-link> 
     <div class="divider"></div>
    </div>
    <div v-if="author" class="header">
      <!-- Левая часть: информация о блоге и авторе -->
      <div class="header-left">
        <p>Автор: {{ author?.fullName }}</p>
        <h1>Блог: {{ author?.blogName }}</h1>
      </div>

      <!-- Правая часть: кнопка "Добавить запись" -->
      <div class="header-right">
        <router-link
          v-if="isOwnProfile"
          to="/create-post"
          class="add-post-button"
        >
          Добавить запись
        </router-link>
      </div>
    </div>

    <!-- Основное содержимое -->
    <div v-if="author" class="content">
      <div class="header-posts">
        <h2>Записи автора:</h2>
        <span v-if="posts.length > 0" class="post-count">
          Найдено записей: {{ posts.length }}
        </span>
        <p v-if="message" class="message" :class="messageType">{{ message }}</p>
      </div>


      <div v-if="posts.length" class="posts-list">
        <div v-for="post in posts" :key="post.id" class="post-item">
          <div class="post-header">
            <router-link :to="`/post/${post.id}`" class="post-title-link">
              <h3>{{ post.title }}</h3>
            </router-link>
            <div class="post-date">
              {{ formatDate(post.dateTime) }}
            </div>
          </div>

          <div class="post-details">
            <p><strong>Краткое описание:</strong> {{ post.briefDescription }}</p>

            <p><strong>Комментарии:</strong> {{ post.comments?.length || 0 }}</p>
          </div>
          <hr />
        </div>
      </div>

      <p v-else>У автора пока нет записей.</p>
    </div>
  </div>
</template>

<script>
import './AuthorPage.css'
export default {
  data() {
    return {
      author: null,
      posts: [],
      message: '',
      messageType: '',
      isOwnProfile: false
    };
  },

  async mounted() {
    const authorId = this.$route.params.id;
    await this.loadAuthorData(authorId);
  },

  methods: {
    formatDate(dateStr) {
      return new Date(dateStr).toLocaleString('ru-RU', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    },

    async loadAuthorData(id) {
      this.message = '';
      this.messageType = '';

      try {
        const res = await fetch('/api/userInfo/findAll', {
          credentials: 'include'
        });

        if (!res.ok) throw new Error('Ошибка при получении данных');

        const users = await res.json();
        const author = users.find(u => u.id === +id);

        if (!author) {
          this.message = 'Автор не найден.';
          this.messageType = 'error';
          return;
        }

        this.author = author;
        this.posts = author.post || [];

        this.posts = [...(author.post || [])]
        .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
        // this.message = `Найдено ${this.posts.length} записей.`;
        // this.messageType = 'success';  
        this.message = '';      

        const currentUserId = parseInt(localStorage.getItem('userId'), 10);

        this.isOwnProfile = author.id === currentUserId;
      } catch (e) {
        this.message = 'Ошибка загрузки данных автора.';
        this.messageType = 'error';
        console.error(e);
      }
    }
  }
};
</script>

