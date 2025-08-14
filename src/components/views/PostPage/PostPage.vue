<template>
  <div class="post-page" v-if="post">
      <div class="back-to-main">
        <router-link :to="'/posts'">
          <p>На главную</p>
        </router-link> 
     <div class="divider"></div>
    </div>
    <div class="header">
      <div class="post-meta">
        <p class="post-author">
          <span>Автор: </span>
          <router-link :to="`/author/${post.userId}`" class="author-link">
            {{ post.author }}
          </router-link>
        </p>
        <p class="date-post">
          <span>Дата:</span> {{ formatDate(post.dateTime) }}
        </p>
      </div>

        <div v-if="isAuthor" class="post-actions">
          <router-link :to="{ path: '/create-post', query: { postId: post.id } }" class="btn btn-edit">
            Редактировать
          </router-link>
          <button @click="deletePost" class="btn btn-delete">Удалить</button>
      </div>
    </div>

    <h1 class="post-title">{{ post.title }}</h1>

    <div class="description-box">
      <strong>Краткое описание:</strong>
      <p>{{ post.briefDescription }}</p>
    </div>

    <div class="description-box">
      <strong>Полное описание:</strong>
      <p>{{ post.fullDescription }}</p>
    </div>

    <div class="comments-section">
      <h3 class="comments-title">Комментарии</h3>

      <form @submit.prevent="addComment" class="comment-form">
        <textarea
          v-model="newCommentText"
          placeholder="Напишите ваш комментарий..."
          required
          rows="3"
          class="comment-textarea"
        />
        <button type="submit" :disabled="!currentUser" class="comment-submit-btn">
          {{ currentUser ? 'Отправить' : 'Загрузка профиля...' }}
        </button>
      </form>

      <p v-if="!currentUser" class="auth-warning">
        Вы не авторизованы. Пожалуйста, <router-link to="/user-info">создайте профиль</router-link>.
      </p>

      <p v-if="comments.length === 0" class="no-comments">Пока нет комментариев.</p>

      <ul class="comments-list">
        <li v-for="comment in comments" :key="comment.id" class="comment-item">
          <div class="comment-info">
            <p><strong>{{ comment.userInfo }}</strong></p>
            <small>{{ formatDate(comment.dateTime) }}</small>
            <p>{{ comment.textComment }}</p>
          </div>

          <button
          v-if="canDeleteComment(comment)"
          @click="deleteComment(comment)"
          class="btn btn-delete-comment"
          title="Удалить комментарий"
        >
          Удалить
        </button>
        </li>
      </ul>
    </div>
  </div>
  <p v-else class="post-not-found">Пост не найден</p>
</template>

<script>
import './PostPage.css'
export default {
  name: 'PostPage',

  data() {
    return {
      post: null,
      comments: [],
      currentUser: null,
      newCommentText: '',
      isAuthor: false,
    };
  },

  computed: {
    postId() {
      return parseInt(this.$route.params.id, 10);
    },

    canDeleteComment() {
      return (comment) => {
        if (!this.currentUser || !comment) return false;

        const userId = localStorage.getItem('userId');
        if (!userId) return false;

        const isPostAuthor = this.post && this.post.userId === parseInt(userId, 10);

        const isCommentAuthor = comment.email === this.currentUser.email;

        return isPostAuthor || isCommentAuthor;
      };
    }
  },

  methods: {
    formatDate(dateStr) {
      const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      };
      return new Date(dateStr).toLocaleString('ru-RU', options);
    },

    async loadCurrentUser() {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        console.warn('Пользователь не авторизован: userId отсутствует');
        return null;
      }

      try {
        const res = await fetch('/api/userInfo/findAll', { credentials: 'include' });
        if (!res.ok) {
          throw new Error('Не удалось загрузить список пользователей');
        }

        const users = await res.json();
        const user = users.find(u => u.id === parseInt(userId, 10));

        if (user) {
          this.currentUser = {
            email: user.blogName,
            fullName: user.fullName
          };
          return this.currentUser;
        } else {
          console.warn('Пользователь с id=' + userId + ' не найден');
        }
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error);
      }

      return null;
    },

    checkIfAuthor() {
      const userId = localStorage.getItem('userId');
      if (!userId || !this.post) return;

      this.isAuthor = this.post.userId === parseInt(userId, 10);
    },

    async loadPost() {
      try {
        const res = await fetch('/api/userInfo/findAll', { credentials: 'include' });
        if (!res.ok) throw new Error('Ошибка загрузки пользователей');

        const users = await res.json();

        for (const user of users) {
          if (user.post && Array.isArray(user.post)) {
            const found = user.post.find(p => p.id === this.postId);
            if (found) {
              this.post = {
                ...found,
                author: user.fullName || user.blogName || 'Неизвестно',
                userId: user.id
              };
              this.comments = found.comments || [];
              break;
            }
          }
        }

        this.checkIfAuthor();

      } catch (error) {
        console.error('Ошибка при загрузке поста:', error);
      }
    },

    async addComment() {
      // const newComment = {
      //   email: this.currentUser.email,
      //   textComment: text,
      //   userInfo: this.currentUser.fullName,
      // };

      const text = this.newCommentText.trim();
      if (!text) {
        alert('Напишите комментарий!');
        return;
      }

      if (!this.currentUser) {
        alert('Пользователь не авторизован. Пожалуйста, зарегистрируйтесь.');
        return;
      }

      const newComment = {
        email: this.currentUser.email,
        textComment: text,
        userInfo: this.currentUser.fullName,
      };

      try {
        const res = await fetch(`/api/comment?postId=${this.postId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newComment)
        });

        if (res.ok) {
          const savedComment = await res.json();
          this.comments.unshift(savedComment);
          this.newCommentText = '';
        } else {
          const text = await res.text();
          console.error('Ошибка сервера:', text);
          alert('Не удалось добавить комментарий.');
        }
      } catch (error) {
        console.error('Ошибка сети:', error);
        alert('Ошибка сети. Попробуйте позже.');
      }
    },

    async deletePost() {
      if (!confirm('Вы уверены, что хотите удалить этот пост?')) return;

      try {
        const res = await fetch(`/api/post/${this.postId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (res.ok) {
          alert('Пост успешно удалён');
          setTimeout(() => {
            this.$router.push(`/author/${this.post.userId}`);
          }, 1000);
        } else {
          const text = await res.text();
          console.error('Ошибка удаления:', text);
          alert('Не удалось удалить пост.');
        }
      } catch (error) {
        console.error('Ошибка сети:', error);
        alert('Ошибка сети. Попробуйте позже.');
      }
    },

    
  async deleteComment(comment) {
    if (!confirm('Вы уверены, что хотите удалить этот комментарий?')) return;

    try {
      const res = await fetch(`/api/comment/${comment.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (res.ok) {
        this.comments = this.comments.filter(c => c.id !== comment.id);
        alert('Комментарий удалён');
      } else {
        const text = await res.text();
        console.error('Ошибка удаления комментария:', text);
        alert('Не удалось удалить комментарий.');
      }
    } catch (error) {
      console.error('Ошибка сети:', error);
      alert('Ошибка сети. Попробуйте позже.');
    }
  }
  },

  async created() {
    await this.loadPost();
  },

  async mounted() {
    await this.loadCurrentUser();
  }
};
</script>