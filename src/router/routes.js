
const routes = [
  { path: '/', component: () => import('pages/Editor.vue') },
  { path: '/notes', redirect: '/' }
]

// Always leave this as last one
if (process.env.MODE !== 'ssr') {
  routes.push({
    path: '*',
    component: () => import('pages/Error404.vue')
  })
}

export default routes
