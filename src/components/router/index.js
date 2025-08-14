import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
        path: '/',
        name: 'Home',
        component: () => import('../views/HomePage.vue')
        },
        {
        path: '/userInfo',
        name: 'UserInfoPage',
        component: () => import('../views/UserInfoPage/UserInfoPage.vue')
        },
        {
        path: '/posts',
        name: 'AllPostsPage',
        component: () => import('../views/AllPostsPage/AllPostsPage.vue')
        },
        {
        path: '/create-post',
        name: 'CreatePostPage',
        component: () => import('../views/CreatepostPage/CreatePostPage.vue')
        },
        {
        path: '/post/:id',
        name: 'PostPage',
        component: () => import('../views/PostPage/PostPage.vue') 
        },
        {
        path: '/author/:id',
        name: 'AuthorPage',
        component: () => import('../views/AuthorPage/AuthorPage.vue')
        }
    ]
});

export default router;