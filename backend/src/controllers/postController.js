import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { withCache, invalidateCache } from '../utils/cache.js';
import { analyzeText } from '../utils/moderation.js';

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res, next) => {
    try {
        const { category, campus, authorRole, page = 1, limit = 12 } = req.query;
        const parsedLimit = Math.min(parseInt(limit) || 12, 50);
        const parsedPage = parseInt(page) || 1;

        // Define where filter
        const where = {
            status: 'approved'
        };

        if (category && category !== 'all') {
            where.category = category;
        }

        // Campus isolation:
        // - If logged in → use user's own campus
        // - If public (not logged in) → use ?campus= query param
        const effectiveCampus = req.user?.campus || campus || null;
        if (effectiveCampus || authorRole) {
            where.author = {};
            if (effectiveCampus) where.author.campus = effectiveCampus;
            if (authorRole) where.author.role = authorRole;
        }

        const cacheKey = `posts:list:${effectiveCampus || 'all'}:${category || 'all'}:${authorRole || 'all'}:p${parsedPage}:l${parsedLimit}`;
        const result = await withCache(cacheKey, async () => {
            const [posts, total] = await Promise.all([
                prisma.post.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                    skip: (parsedPage - 1) * parsedLimit,
                    take: parsedLimit,
                    include: {
                        author: {
                            select: { id: true, fullName: true, role: true, profilePhoto: true, campus: true }
                        },
                        likes: {
                            select: { userId: true }
                        },
                        _count: {
                            select: { comments: true }
                        }
                    }
                }),
                prisma.post.count({ where })
            ]);
            return { posts, total };
        }, 120); // 2 minutes cache

        res.status(200).json(
            formatResponse(true, 'Posts retrieved successfully', {
                posts: result.posts,
                pagination: {
                    total: result.total,
                    page: parsedPage,
                    limit: parsedLimit,
                    totalPages: Math.ceil(result.total / parsedLimit)
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get single post details with comments
// @route   GET /api/posts/:id
// @access  Public
export const getPost = async (req, res, next) => {
    try {
        const { id } = req.params;

        const cacheKey = `posts:detail:${id}`;
        const post = await withCache(cacheKey, async () => {
            return await prisma.post.findUnique({
                where: { id },
                include: {
                    author: {
                        select: { id: true, fullName: true, role: true, profilePhoto: true, campus: true }
                    },
                    likes: {
                        select: { userId: true }
                    },
                    comments: {
                        where: {
                            status: 'approved'
                        },
                        orderBy: { createdAt: 'asc' },
                        include: {
                            author: {
                                select: { id: true, fullName: true, role: true, profilePhoto: true }
                            }
                        }
                    }
                }
            });
        }, 120); // 2 minutes cache

        if (!post) {
            return res.status(404).json(formatResponse(false, 'Post not found'));
        }

        if (req.user && req.user.campus && post.author && post.author.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to view post from another campus'));
        }

        res.status(200).json(
            formatResponse(true, 'Post retrieved successfully', { post })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Create new community post (moderated by TensorFlow)
// @route   POST /api/posts
// @access  Private (Student/Staff/Admin)
export const createPost = async (req, res, next) => {
    try {
        const { title, summary, content, category, coverImage, images } = req.body;
        const authorId = req.user.id;

        // Run TensorFlow.js Toxicity Model Analysis
        const textToAnalyze = `${title}. ${content}`;
        const analysis = await analyzeText(textToAnalyze);

        let status = 'approved';
        let moderationLog = null;

        if (analysis.isToxic) {
            moderationLog = JSON.stringify(analysis.scores);
            if (analysis.maxProbability >= 0.85) {
                status = 'rejected';
            } else if (analysis.maxProbability >= 0.6) {
                status = 'flagged';
            }
        }

        const post = await prisma.post.create({
            data: {
                title,
                summary,
                content,
                category: category || 'general',
                coverImage: coverImage || null,
                images: images || [],
                authorId,
                status,
                moderationLog: analysis.flagged ? JSON.stringify(analysis.flags) : null
            },
            include: {
                author: {
                    select: { id: true, fullName: true, role: true, profilePhoto: true }
                }
            }
        });

        // Clear cache
        await invalidateCache('posts:');

        let message = 'Post created successfully';
        if (status === 'flagged') {
            message = 'Post submitted, but held for moderation review.';
        } else if (status === 'rejected') {
            return res.status(400).json(
                formatResponse(false, 'MODERATION_REJECTED', {
                    status,
                    analysis,
                    label: analysis.dominantLabel || 'default'
                })
            );
        }

        res.status(201).json(
            formatResponse(true, message, { post, status })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private (Owner/Staff/Admin)
export const updatePost = async (req, res, next) => {
    try {
        const { title, summary, content, category, coverImage } = req.body;

        const post = await prisma.post.findUnique({
            where: { id: req.params.id },
            include: { author: { select: { campus: true } } }
        });

        if (!post) {
            return res.status(404).json(formatResponse(false, 'Post not found'));
        }

        // Authorize: Only author or staff/admin can edit
        if (post.authorId !== req.user.id && req.user.role !== 'staff' && req.user.role !== 'admin') {
            return res.status(403).json(formatResponse(false, 'Not authorized to edit this post'));
        }

        if (req.user.role !== 'student' && post.author.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to edit post from another campus'));
        }

        // Re-run moderation on update
        const textToAnalyze = `${title}. ${content}`;
        const analysis = await analyzeText(textToAnalyze);

        let status = 'approved';
        let moderationLog = null;

        if (analysis.isToxic) {
            moderationLog = JSON.stringify(analysis.scores);
            if (analysis.maxProbability >= 0.85) {
                status = 'rejected';
            } else if (analysis.maxProbability >= 0.6) {
                status = 'flagged';
            }
        }

        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: {
                title,
                summary,
                content,
                category,
                coverImage,
                status,
                moderationLog
            }
        });

        await invalidateCache('posts:');

        if (status === 'rejected') {
            return res.status(400).json(
                formatResponse(false, 'Post update was rejected by AI content moderation filters due to inappropriate language.')
            );
        }

        res.status(200).json(
            formatResponse(true, status === 'flagged' ? 'Post updated, pending moderation.' : 'Post updated successfully', { post: updatedPost, status })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private (Owner/Staff/Admin)
export const deletePost = async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({
            where: { id: req.params.id },
            include: { author: { select: { campus: true } } }
        });

        if (!post) {
            return res.status(404).json(formatResponse(false, 'Post not found'));
        }

        if (post.authorId !== req.user.id && req.user.role !== 'staff' && req.user.role !== 'admin') {
            return res.status(403).json(formatResponse(false, 'Not authorized to delete this post'));
        }

        if (req.user.role !== 'student' && post.author.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to delete post from another campus'));
        }

        await prisma.post.delete({
            where: { id: req.params.id }
        });

        await invalidateCache('posts:');

        res.status(200).json(formatResponse(true, 'Post deleted successfully'));
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle Like on a post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLikePost = async (req, res, next) => {
    try {
        const postId = req.params.id;
        const userId = req.user.id;

        const like = await prisma.postLike.findUnique({
            where: {
                postId_userId: { postId, userId }
            }
        });

        if (like) {
            await prisma.postLike.delete({
                where: {
                    postId_userId: { postId, userId }
                }
            });
            const io = req.app.get('io');
            if (io) io.emit('post:like', { postId, userId, liked: false });
            return res.status(200).json(formatResponse(true, 'Post unliked successfully', { liked: false }));
        } else {
            await prisma.postLike.create({
                data: { postId, userId }
            });
            const io = req.app.get('io');
            if (io) io.emit('post:like', { postId, userId, liked: true });
            return res.status(200).json(formatResponse(true, 'Post liked successfully', { liked: true }));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Add a comment to a post (moderated by TensorFlow)
// @route   POST /api/posts/:id/comments
// @access  Private
export const addComment = async (req, res, next) => {
    try {
        const postId = req.params.id;
        const { content } = req.body;
        const authorId = req.user.id;

        // Moderate Comment using TensorFlow
        const analysis = await analyzeText(content);
        let status = 'approved';

        if (analysis.isToxic && analysis.maxProbability >= 0.7) {
            // Comments are stricter - auto-reject or flag if probability is >= 0.7
            status = 'rejected';
            return res.status(400).json(
                formatResponse(false, 'MODERATION_REJECTED', {
                    status,
                    analysis,
                    label: analysis.dominantLabel || 'default'
                })
            );
        }

        const comment = await prisma.comment.create({
            data: {
                content,
                postId,
                authorId,
                status
            },
            include: {
                author: {
                    select: { id: true, fullName: true, role: true, profilePhoto: true }
                }
            }
        });

        if (status === 'approved') {
            const io = req.app.get('io');
            if (io) io.emit('post:comment', { postId, comment });
        }

        res.status(201).json(formatResponse(true, 'Comment added successfully', { comment }));
    } catch (error) {
        next(error);
    }
};

// @desc    Delete comment
// @route   DELETE /api/posts/:id/comments/:commentId
// @access  Private (Owner/Staff/Admin)
export const deleteComment = async (req, res, next) => {
    try {
        const { commentId } = req.params;

        const comment = await prisma.comment.findUnique({
            where: { id: commentId }
        });

        if (!comment) {
            return res.status(404).json(formatResponse(false, 'Comment not found'));
        }

        if (comment.authorId !== req.user.id && req.user.role !== 'staff' && req.user.role !== 'admin') {
            return res.status(403).json(formatResponse(false, 'Not authorized to delete this comment'));
        }

        await prisma.comment.delete({
            where: { id: commentId }
        });

        const io = req.app.get('io');
        if (io) io.emit('post:comment_deleted', { postId: comment.postId, commentId });

        res.status(200).json(formatResponse(true, 'Comment deleted successfully'));
    } catch (error) {
        next(error);
    }
};

// @desc    Get all flagged or rejected posts (Staff/Admin only)
// @route   GET /api/posts/moderation
// @access  Private (Staff/Admin only)
export const getModerationQueue = async (req, res, next) => {
    try {
        const where = {
            status: {
                in: ['flagged', 'rejected']
            }
        };

        if (req.user && req.user.campus) {
            where.author = { campus: req.user.campus };
        }

        const posts = await prisma.post.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                author: {
                    select: { id: true, fullName: true, role: true, profilePhoto: true }
                }
            }
        });

        res.status(200).json(
            formatResponse(true, 'Moderation queue retrieved', { posts })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Manually approve a flagged post
// @route   PUT /api/posts/:id/approve
// @access  Private (Staff/Admin only)
export const approvePost = async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({ where: { id: req.params.id }, include: { author: { select: { campus: true } } } });
        if (!post) return res.status(404).json(formatResponse(false, 'Post not found'));
        if (post.author.campus !== req.user.campus) return res.status(403).json(formatResponse(false, 'Not authorized for this campus'));

        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: { status: 'approved' }
        });

        await invalidateCache('posts:');

        res.status(200).json(formatResponse(true, 'Post approved and published.', { post: updatedPost }));
    } catch (error) {
        next(error);
    }
};

// @desc    Manually reject a flagged post
// @route   PUT /api/posts/:id/reject
// @access  Private (Staff/Admin only)
export const rejectPost = async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({ where: { id: req.params.id }, include: { author: { select: { campus: true } } } });
        if (!post) return res.status(404).json(formatResponse(false, 'Post not found'));
        if (post.author.campus !== req.user.campus) return res.status(403).json(formatResponse(false, 'Not authorized for this campus'));

        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: { status: 'rejected' }
        });

        await invalidateCache('posts:');

        res.status(200).json(formatResponse(true, 'Post rejected.', { post: updatedPost }));
    } catch (error) {
        next(error);
    }
};
