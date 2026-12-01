var express = require('express');
var router = express.Router();

const COMMENTS_PER_PAGE = 10;
const MAX_AUTHOR_LENGTH = 60;
const MAX_COMMENT_LENGTH = 500;

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTimestamp(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Just now';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function renderCommentsPage(req, res, { errorMessage = null, formValues = {} } = {}) {
  const rawPage = parseInt(req.query.page, 10);
  const requestedPage = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  req.db.query('SELECT COUNT(*) AS total FROM comments;', (countErr, countRows) => {
    if (countErr) {
      console.error('Count query error:', countErr);
      return res.status(500).render('index', {
        title: 'Customer Comments',
        comments: [],
        currentPage: 1,
        totalPages: 1,
        totalComments: 0,
        errorMessage: 'Unable to load comments right now. Please try again later.',
        formValues
      });
    }

    const totalComments = countRows[0]?.total || 0;
    const totalPages = Math.max(1, Math.ceil(totalComments / COMMENTS_PER_PAGE));
    const currentPage = Math.min(requestedPage, totalPages);
    const offset = (currentPage - 1) * COMMENTS_PER_PAGE;

    req.db.query(
      'SELECT id, author, comment, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?;',
      [COMMENTS_PER_PAGE, offset],
      (err, rows) => {
        if (err) {
          console.error('Fetch comments error:', err);
          return res.status(500).render('index', {
            title: 'Customer Comments',
            comments: [],
            currentPage: 1,
            totalPages: 1,
            totalComments: 0,
            errorMessage: 'Unable to load comments right now. Please try again later.',
            formValues
          });
        }

        const formattedComments = rows.map((row) => ({
          id: row.id,
          author: row.author,
          comment: row.comment,
          formattedDate: formatTimestamp(row.created_at)
        }));

        res.render('index', {
          title: 'Customer Comments',
          comments: formattedComments,
          currentPage,
          totalPages,
          totalComments,
          errorMessage,
          formValues
        });
      }
    );
  });
}

/* GET comments page */
router.get('/', function (req, res) {
  renderCommentsPage(req, res);
});

/* POST new comment */
router.post('/', function (req, res) {
  const rawAuthor = typeof req.body.author === 'string' ? req.body.author.trim() : '';
  const rawComment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

  if (!rawAuthor || !rawComment) {
    return renderCommentsPage(req, res, {
      errorMessage: 'Please fill out both your name and your comment before submitting.',
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  if (rawAuthor.length > MAX_AUTHOR_LENGTH) {
    return renderCommentsPage(req, res, {
      errorMessage: `Name must be ${MAX_AUTHOR_LENGTH} characters or fewer.`,
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  if (rawComment.length > MAX_COMMENT_LENGTH) {
    return renderCommentsPage(req, res, {
      errorMessage: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  const sanitizedAuthor = escapeHtml(rawAuthor);
  const sanitizedComment = escapeHtml(rawComment);

  req.db.query(
    'INSERT INTO comments (author, comment, created_at) VALUES (?, ?, NOW());',
    [sanitizedAuthor, sanitizedComment],
    (err) => {
      if (err) {
        console.error('Insert comment error:', err);
        return renderCommentsPage(req, res, {
          errorMessage: 'Something went wrong while saving your comment. Please try again.',
          formValues: { author: rawAuthor, comment: rawComment }
        });
      }
      res.redirect('/?page=1');
    }
  );
});

module.exports = router;