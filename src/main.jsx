import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import Layout from './components/Layout.jsx'
import './index.css'
import AdminPanel from './pages/AdminPanel.jsx'
import Vault from './pages/Vault.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Layout>
        <App />
      </Layout>
    ),
  },
  {
    path: '/vault',
    element: (
      <Layout>
        <Vault />
      </Layout>
    ),
  },
  {
    path: '/x3692',
    element: (
      <Layout>
        <AdminPanel />
      </Layout>
    ),
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)
