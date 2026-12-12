const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// ---------- Tasks 1-6: general user routes ----------

// Task 6: register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    if (!isValid(username)) {
        return res.status(409).json({ message: "User already exists" });
    }

    users.push({ username, password });
    return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

// Task 1: get all books
public_users.get('/', function (req, res) {
    return res.status(200).type('json').send(JSON.stringify(books, null, 4));
});

// Task 2: get book by ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
    }
    return res.status(200).json(books[isbn]);
});

// Task 3: get books by author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();
    const result = Object.keys(books)
        .filter((key) => books[key].author.toLowerCase() === author)
        .map((key) => ({ isbn: key, ...books[key] }));

    if (result.length === 0) {
        return res.status(404).json({ message: "No books found for author " + req.params.author });
    }
    return res.status(200).json({ booksbyauthor: result });
});

// Task 4: get books by title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();
    const result = Object.keys(books)
        .filter((key) => books[key].title.toLowerCase() === title)
        .map((key) => ({ isbn: key, ...books[key] }));

    if (result.length === 0) {
        return res.status(404).json({ message: "No books found with title " + req.params.title });
    }
    return res.status(200).json({ booksbytitle: result });
});

// Task 5: get book reviews
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
    }
    return res.status(200).json(books[isbn].reviews);
});

// ---------- Tasks 10-13: Axios with async/await and Promises ----------

// Task 10: all books, async/await
public_users.get('/async/books', async (req, res) => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(500).json({ message: "Error fetching books", error: error.message });
    }
});

// Task 11: by ISBN, Promises
public_users.get('/async/isbn/:isbn', (req, res) => {
    axios.get(`${BASE_URL}/isbn/${encodeURIComponent(req.params.isbn)}`)
        .then((response) => res.status(200).json(response.data))
        .catch((error) => {
            const status = error.response ? error.response.status : 500;
            res.status(status).json({ message: "Error fetching book by ISBN", error: error.message });
        });
});

// Task 12: by author, Promises
public_users.get('/async/author/:author', (req, res) => {
    axios.get(`${BASE_URL}/author/${encodeURIComponent(req.params.author)}`)
        .then((response) => res.status(200).json(response.data))
        .catch((error) => {
            const status = error.response ? error.response.status : 500;
            res.status(status).json({ message: "Error fetching books by author", error: error.message });
        });
});

// Task 13: by title, Promises
public_users.get('/async/title/:title', (req, res) => {
    axios.get(`${BASE_URL}/title/${encodeURIComponent(req.params.title)}`)
        .then((response) => res.status(200).json(response.data))
        .catch((error) => {
            const status = error.response ? error.response.status : 500;
            res.status(status).json({ message: "Error fetching books by title", error: error.message });
        });
});

module.exports.general = public_users;
