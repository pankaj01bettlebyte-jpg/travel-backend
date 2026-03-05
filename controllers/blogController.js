import Blog from '../models/Blog.js';

const writeBlog = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.slug === 'string') {
      payload.slug = payload.slug.trim();
      if (!payload.slug) {
        delete payload.slug;
      }
    }
    if (payload.status === 'published') payload.published = true;
    if (payload.status === 'draft') payload.published = false;
    const blog = await Blog.create(payload);
    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const readSingleBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const readAllBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, published, status } = req.query;
    const filter = {};
    if (status === 'draft' || status === 'published') {
      filter.status = status;
      filter.published = status === 'published';
    } else if (published !== undefined) {
      filter.published = published === 'true';
    }
    const skip = (Number(page) - 1) * Number(limit);
    const blogs = await Blog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();
    const total = await Blog.countDocuments(filter);
    res.status(200).json({
      success: true,
      data: blogs,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateSingleBlog = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.slug === 'string') {
      payload.slug = payload.slug.trim();
      if (!payload.slug) {
        delete payload.slug;
      }
    }
    if (payload.status === 'published') payload.published = true;
    if (payload.status === 'draft') payload.published = false;
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true, runValidators: true }
    );
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deleteSingleBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.status(200).json({ success: true, data: blog, message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export {
  writeBlog,
  readSingleBlog,
  readAllBlogs,
  updateSingleBlog,
  deleteSingleBlog,
};
