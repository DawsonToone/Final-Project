var express = require('express');
var router = express.Router();

//variables that can be changed without disturbing the system
const COMMENTS_PER_PAGE = 10;
const MAX_AUTHOR_LENGTH = 60;
const MAX_COMMENT_LENGTH = 500;

// Escapes special HTML characters to help prevent Cross-Site Scripting (XSS) (used an AI to assist me with this one)
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// determines what displays when comments are loaded
function formatTime(dateValue) {
  //first two if statements will print 'just now' if time was the same as the current time or was less than a minute ago
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Just now';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';

  //if time difference is less than an hour, prints the minutes
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;

  //if time difference is less than a day, prints the hours
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;

  //returns the date values
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

//consists of everything needed to render the comments and pages onto the pug file
function renderPage(req, res, { errorMessage = null, formValues = {} } = {}) {
  //disallows negative numbers. sets page to 1
  const rawPage = parseInt(req.query.page, 10);
  const requestedPage = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  //counts the comments to determine how many pages there are
  req.db.query('SELECT COUNT(*) AS total FROM comments;', (countErr, countRows) => {
    if (countErr) {
      console.error('Count query error:', countErr);
      return res.status(500).render('index', {
        title: 'Customer Comments',
        comments: [],
        currentPage: 1,
        totalPages: 1,
        totalComments: 0,
        errorMessage: 'Unable to count comments. Please refresh the page.',
        formValues
      });
    }

    const totalComments = countRows[0]?.total || 0;
    const totalPages = Math.max(1, Math.ceil(totalComments / COMMENTS_PER_PAGE));
    const currentPage = Math.min(requestedPage, totalPages);
    const offset = (currentPage - 1) * COMMENTS_PER_PAGE;

    //gets the newest comments/current page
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

        //formats the date and passes on the comment
        const formattedComments = rows.map((row) => ({
          id: row.id,
          author: row.author,
          comment: row.comment,
          formattedDate: formatTime(row.created_at)
        }));

        //renders the comments onto the page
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

//gets the comments page
router.get('/', function (req, res) {
  renderPage(req, res);
});

//code for when a comment is submitted
router.post('/', function (req, res) {
  //checks to see if submittions are strings. trims space
  const rawAuthor = typeof req.body.author === 'string' ? req.body.author.trim() : '';
  const rawComment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

  //rejects empty submissions of either category
  if (!rawAuthor || !rawComment) {
    return renderPage(req, res, {
      errorMessage: 'Please make sure to include a name and comment.',
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  //rejects if submissions are greater than the character limit
  if (rawAuthor.length > MAX_AUTHOR_LENGTH) {
    return renderPage(req, res, {
      errorMessage: `Name must be ${MAX_AUTHOR_LENGTH} characters or fewer.`,
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  if (rawComment.length > MAX_COMMENT_LENGTH) {
    return renderPage(req, res, {
      errorMessage: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
      formValues: { author: rawAuthor, comment: rawComment }
    });
  }

  //sanitizes input before storing in the database (again, AI helped with this)
  const sanitizedAuthor = escapeHtml(rawAuthor);
  const sanitizedComment = escapeHtml(rawComment);

  req.db.query(
    'INSERT INTO comments (author, comment, created_at) VALUES (?, ?, NOW());',
    [sanitizedAuthor, sanitizedComment],
    (err) => {
      if (err) {
        console.error('Insert comment error:', err);
        return renderPage(req, res, {
          errorMessage: 'Something went wrong while saving your comment. Please try again.',
          formValues: { author: rawAuthor, comment: rawComment }
        });
      }
      //redirects to the first page to prevent resubmitions
      res.redirect('/?page=1');
    }
  );
});

module.exports = router;