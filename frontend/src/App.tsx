import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/AuthContext';

// Public Pages
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Franchise from './pages/Franchise';
import Membership from './pages/Membership';
import Blog from './pages/Blog';
import BlogDetails from './pages/BlogDetails';
import Contact from './pages/Contact';
import DynamicPage from './pages/DynamicPage';

// Admin Pages
import Login from './admin/Login';
import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import PagesList from './admin/Pages/PagesList';
import PageForm from './admin/Pages/PageForm';
import PageBuilder from './admin/Pages/PageBuilder';
import BlogList from './admin/Blogs/BlogList';
import BlogForm from './admin/Blogs/BlogForm';
import MediaList from './admin/Media/MediaList';
import MenuList from './admin/Menu/MenuList';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Guest Facing Public Website */}
          <Route
            path="/"
            element={
              <Layout>
                <Home />
              </Layout>
            }
          />
          <Route
            path="/about"
            element={
              <Layout>
                <About />
              </Layout>
            }
          />
          <Route
            path="/services"
            element={
              <Layout>
                <Services />
              </Layout>
            }
          />
          <Route
            path="/franchise"
            element={
              <Layout>
                <Franchise />
              </Layout>
            }
          />
          <Route
            path="/membership"
            element={
              <Layout>
                <Membership />
              </Layout>
            }
          />
          <Route
            path="/blog"
            element={
              <Layout>
                <Blog />
              </Layout>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <Layout>
                <BlogDetails />
              </Layout>
            }
          />
          <Route
            path="/contact"
            element={
              <Layout>
                <Contact />
              </Layout>
            }
          />
          <Route
            path="/:slug"
            element={
              <Layout>
                <DynamicPage />
              </Layout>
            }
          />

          {/* Admin Login Route */}
          <Route path="/admin/login" element={<Login />} />

          {/* Secure Admin Workspace Panel */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pages" element={<PagesList />} />
            <Route path="pages/create" element={<PageForm />} />
            <Route path="pages/edit/:id" element={<PageBuilder />} />
            <Route path="menu" element={<MenuList />} />
            <Route path="blogs" element={<BlogList />} />
            <Route path="blogs/create" element={<BlogForm />} />
            <Route path="blogs/edit/:id" element={<BlogForm />} />
            <Route path="media" element={<MediaList />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
