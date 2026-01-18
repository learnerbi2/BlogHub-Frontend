
// ===== client/src/pages/PostDetail.jsx =====
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, Edit2, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    try {
      const response = await api.get(`/posts/${id}`);
      setPost(response.data);
    } catch (error) {
      showToast(error.details || 'Failed to load post', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/posts/${id}`);
      showToast('Post deleted successfully');
      navigate('/my-posts');
    } catch (error) {
      showToast(error.details || 'Failed to delete post', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!post) return null;

  const isOwner = user?.username === post.username;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/" className="text-indigo-600 hover:text-indigo-700 font-medium mb-4 inline-block">
        ← Back to posts
      </Link>

      <article className="bg-white rounded-xl shadow-md overflow-hidden">
        {post.imageURL && (
          <img
            src={post.imageURL}
            alt={post.title}
            className="w-full h-96 object-cover"
          />
        )}
        
        <div className="p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-6 pb-6 border-b">
            <span className="flex items-center gap-1">
              <User size={16} />
              {post.username}
            </span>
            <span>{new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
            {post.createdAt !== post.updatedAt && (
              <span className="text-gray-500">(edited)</span>
            )}
          </div>

          <div className="prose max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
            {post.content}
          </div>

          {isOwner && (
            <div className="flex gap-3 mt-8 pt-6 border-t">
              <Link
                to={`/edit/${post._id}`}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <Edit2 size={16} />
                Edit Post
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <Trash2 size={16} />
                Delete Post
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};

export default PostDetail;