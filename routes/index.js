var express = require('express');
var router = express.Router();

const COMMENTS_PER_PAGE = 10;
const MAX_AUTHOR_LENGTH = 60;
const MAX_COMMENT_LENGTH = 500;

/* GET home page. */
router.get('/', function(req, res, next){
  try {
    req.db.query('SELECT * FROM todos;', (err, results) => {
      if (err) {
        console.error('Error fetching todos:', err);
        return res.status(500).send('Error fetching todos');
      }
      res.render('index', { title: 'Downtown Donuts Comments', todos: results });
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).send('Error fetching items');
  }
});

router.post('/create', function (req, res, next) {
    const { task } = req.body;

    // Check to see if task is blank, asks user to enter something in if so
    if (task == '') {
      return res.status(500).send('Tasks cannot be blank');
    }
    try {
      req.db.query('INSERT INTO todos (task) VALUES (?);', [task], (err, results) => {
        if (err) {
          console.error('Error adding todo:', err);
          return res.status(500).send('Error adding todo');
        }
        console.log('Todo added successfully:', results);
        // Redirect to the home page after adding
        res.redirect('/');
      });
    } catch (error) {
      console.error('Error adding todo:', error);
      res.status(500).send('Error adding todo');
    }
});

// New route which handles editing existing tasks
router.post('/edit', function (req, res, next) {
    const { id, task, completed } = req.body;

    // Check to see if task is blank, asks user to enter something in if so
    if (task == '') {
      return res.status(400).send('Tasks cannot be blank');
    }

    const isCompleted = completed ? 1 : 0;

    try {
      req.db.query('UPDATE todos SET task = ?, completed = ? WHERE id = ?;', [task, isCompleted, id], (err, results) => {
        if (err) {
          console.error('Error edting todo:', err);
          return res.status(500).send('Error edting todo');
        }
        console.log('Todo edited successfully:', results);
        res.redirect('/');
      });
    } catch (error) {
      console.error('Error edting todo:', error);
      res.status(500).send('Error edting todo');
    }
});

router.post('/delete', function (req, res, next) {
    const { id } = req.body;
    try {
      req.db.query('DELETE FROM todos WHERE id = ?;', [id], (err, results) => {
        if (err) {
          console.error('Error deleting todo:', err);
          return res.status(500).send('Error deleting todo');
        }
        console.log('Todo deleted successfully:', results);
        // Redirect to the home page after deletion
        res.redirect('/');
    });
    }catch (error) {
        console.error('Error deleting todo:', error);
        res.status(500).send('Error deleting todo:');
    }
});

module.exports = router;