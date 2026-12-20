import { createContext, useContext, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

const initialPosts = [
  {
    id: 1,
    title: 'Getting Started with React Router',
    content:
      'React Router helps you handle client-side routing, nested layouts, dynamic params, and protected pages cleanly.',
  },
  {
    id: 2,
    title: 'Understanding useNavigate and State',
    content:
      'You can pass extra data like the previous postId between routes using navigate(to, { state }) and read it via useLocation().',
  },
  {
    id: 3,
    title: 'Search Filters with Query Parameters',
    content:
      'Syncing search inputs with URLSearchParams makes filtered views shareable and reload-safe.',
  },
];

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (username) => {
    setUser({ name: username || 'Writer' });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        <Link to="/" className="text-lg font-bold text-indigo-600">
          React Blog
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/" className="text-slate-700 hover:text-indigo-600">
            Home
          </Link>
          <Link to="/create" className="text-slate-700 hover:text-indigo-600">
            Create Post
          </Link>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200"
            >
              Logout ({user.name})
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function HomePage({ posts }) {
  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const searchTerm = params.get('search') || '';

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const nextParams = new URLSearchParams(location.search);

    if (value.trim()) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }

    const queryString = nextParams.toString();
    navigate(queryString ? `/?${queryString}` : '/', { replace: true });
  };

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Blog Posts</h1>
          <p className="text-sm text-slate-600">
            Click any title to read the full post.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/create')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Create Post
        </button>
      </div>

      <div>
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Search posts by title (e.g. react)..."
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-6 text-sm text-slate-600">
          No posts matched &ldquo;{searchTerm}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs hover:border-indigo-300 transition"
            >
              <Link
                to={`/posts/${post.id}`}
                className="text-lg font-semibold text-slate-900 hover:text-indigo-600"
              >
                {post.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                {post.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function PostDetailPage({ posts }) {
  const { postId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const currentIndex = posts.findIndex((item) => String(item.id) === postId);

  if (currentIndex === -1) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-3">
        <h1 className="text-xl font-bold text-slate-900">Post Not Found</h1>
        <p className="text-sm text-slate-600">
          The post you are looking for does not exist.
        </p>
        <Link
          to="/"
          className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const post = posts[currentIndex];
  const prevPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  const goToPost = (targetPost) => {
    navigate(`/posts/${targetPost.id}`, {
      state: { fromPostId: post.id },
    });
  };

  return (
    <article className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Back to Home
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{post.title}</h1>
        {location.state?.fromPostId && (
          <p className="mt-1 text-xs text-slate-500">
            Navigated from Post #{location.state.fromPostId}
          </p>
        )}
      </div>

      <p className="text-slate-700 leading-relaxed">{post.content}</p>

      <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={!prevPost}
          onClick={() => prevPost && goToPost(prevPost)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Previous
        </button>

        <button
          type="button"
          disabled={!nextPost}
          onClick={() => nextPost && goToPost(nextPost)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </article>
  );
}

function CreatePostPage({ onAddPost }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Please enter both a title and content.');
      return;
    }

    onAddPost({ title: title.trim(), content: content.trim() });
    navigate('/');
  };

  return (
    <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">Create New Post</h1>
      <p className="mt-1 text-sm text-slate-600">
        Published posts are added to the Home Page list.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter post title"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Content
          </label>
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your blog post..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Publish Post
        </button>
      </form>
    </div>
  );
}

function LoginPage() {
  const [username, setUsername] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/create';

  const handleSubmit = (e) => {
    e.preventDefault();
    login(username.trim() || 'Writer');
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">Login</h1>
      <p className="mt-1 text-sm text-slate-600">
        Sign in to access the Create Post page.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-800 mb-1">
            Name
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Zakariye"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Log In
        </button>
      </form>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="rounded-xl bg-white border border-slate-200 p-8 text-center max-w-md mx-auto">
      <p className="text-4xl font-bold text-indigo-600">404</p>
      <h1 className="mt-2 text-xl font-bold text-slate-900">Page Not Found</h1>
      <p className="mt-1 text-sm text-slate-600">
        The route you requested does not exist.
      </p>
      <Link
        to="/"
        className="inline-block mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Go Home
      </Link>
    </div>
  );
}

export default function App() {
  const [posts, setPosts] = useState(initialPosts);

  const handleAddPost = (newPost) => {
    setPosts((prev) => [{ id: Date.now(), ...newPost }, ...prev]);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <main className="max-w-4xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage posts={posts} />} />
              <Route path="/posts/:postId" element={<PostDetailPage posts={posts} />} />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <CreatePostPage onAddPost={handleAddPost} />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}