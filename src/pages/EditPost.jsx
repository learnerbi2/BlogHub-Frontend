import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageURL: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    try {
      const response = await api.get(`/posts/${id}`);
      const post = response.data;
      setFormData({
        title: post.title,
        content: post.content,
        imageURL: post.imageURL || ''
      });
    } catch (error) {
      showToast(error.details || 'Failed to load post', 'error');
      navigate('/my-posts');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.title || formData.title.length < 5 || formData.title.length > 120) {
      newErrors.title = 'Title must be between 5 and 120 characters';
    }
    
    if (!formData.content || formData.content.length < 50) {
      newErrors.content = 'Content must be at least 50 characters';
    }
    
    if (formData.imageURL && !formData.imageURL.match(/^https?:\/\/.+/)) {
      newErrors.imageURL = 'Must be a valid URL starting with http:// or https://';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await api.put(`/posts/${id}`, formData);
      showToast('Post updated successfully!');
      navigate(`/posts/${response.data.post._id}`);
    } catch (error) {
      showToast(error.details || 'Failed to update post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Post</h1>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter post title (5-120 characters)"
            />
            <p className="text-sm text-gray-500 mt-1">{formData.title.length}/120 characters</p>
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image URL
            </label>
            <input
              type="text"
              value={formData.imageURL}
              onChange={(e) => setFormData({...formData, imageURL: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="https://example.com/image.jpg (optional)"
            />
            {errors.imageURL && <p className="text-red-500 text-sm mt-1">{errors.imageURL}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              rows={12}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Write your post content (minimum 50 characters)..."
            />
            <p className="text-sm text-gray-500 mt-1">{formData.content.length} characters</p>
            {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content}</p>}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Update Post'}
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 border rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditPost;