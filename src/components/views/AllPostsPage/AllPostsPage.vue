<template>
  <div class="posts-page">
    <div class="header-of-posts">
      <div class="header-actions">
        <router-link to="/create-post" class="create-post-btn" title="Написать пост">
          +
        </router-link>
        <router-link v-if="userId" :to="`/author/${userId}`" class="profile-page" title="Мой профиль">
          Моя страница
        </router-link>
      </div>
      <h1>Записи пользователей</h1>
      <span v-if="posts.length > 0" class="post-count">
        Найдено записей: {{ posts.length }}
      </span>

      <p v-if="message" class="message" :class="messageType">{{ message }}</p>
    </div>

    <div v-if="posts.length" class="posts-list">
      <div v-for="post in posts" :key="post.id" class="post-item">
        <div class="post-header">
          <router-link :to="`/post/${post.id}`" class="post-title-link">
            {{ post.title }}
          </router-link>
          <div class="post-date">
            {{ formatDate(post.dateTime) }}
          </div>
        </div>

        <div class="post-details">
          <p>
            <strong>Автор:</strong>
            <router-link :to="`/author/${post.userId}`" class="author-link">
              {{ post.author }}
            </router-link>
          </p>
          <p><strong>Краткое описание:</strong> {{ post.briefDescription }}</p>
          <p><strong>Комментарии:</strong> {{ post.comments?.length || 0 }}</p>
        </div>

        <hr />
      </div>
    </div>
  </div>
</template>


<script>
import './AllPostsPage.css'
export default {
    data() {
        return {
        posts: [],
        message: '',
        messageType: '',
        userId: localStorage.getItem('userId')
        };
    },
    async mounted() {
      await this.loadAllPosts();
    },
    methods: {
        formatDate(dateStr) {
          const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false, 
          };
            return new Date(dateStr).toLocaleDateString('ru-RU', options);
        },

        async loadAllPosts() {
          this.message = 'Загружаем пользователей...';
          this.messageType = 'info';

          try {
              const res = await fetch('/api/userInfo/findAll', {
              credentials: 'include'
              });

              if (!res.ok) throw new Error ('Ошибка сети');

              const users = await res.json();
              const allPosts = [];

              for (const user of users) {
              if (user.post && Array.isArray(user.post)) {
                  for (const post of user.post) {
                  allPosts.push({
                      ...post,
                      author: user.fullName || user.blogName || 'Неизвестно',
                      userId: user.id
                  });
                  }
              }
              }

              this.posts = allPosts.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
              this.message = '';
              this.messageType = '';
              // this.message = `Найдено ${this.posts.length} записей.`;
              // this.messageType = 'success';
          } catch (e) {
              this.message = 'Ошибка при загрузке постов.';
              this.messageType = 'error';
          } finally {
              this.loading = false;
          }
        }
    }
    };
</script>

