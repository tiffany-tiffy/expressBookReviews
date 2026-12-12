const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// True if the username is non-empty and not already taken
const isValid = (username) => {
    return typeof username === 'string'
        && username.trim() !== ''
        && !users.some((user) => user.username === username);
};

// True if the username and password match a registered user
const authenticatedUser = (username, password) => {
    return users.some((user) => user.username === username && user.password === password);
};

// Task 7: login as a registered user
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid login. Check username and password" });
    }

    const accessToken = jwt.sign({ data: username }, 'access', { expiresIn: 60 * 60 });
    req.session.authorization = { accessToken, username };

    return res.status(200).json({ message: "User successfully logged in" });
});

// Task 8: add or modify a book review (review comes in the query string)
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
    }
    if (!review) {
        return res.status(400).json({ message: "Review text is required as a query parameter" });
    }

    const existed = books[isbn].reviews[username] !== undefined;
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: existed ? "Review modified successfully" : "Review added successfully",
        reviews: books[isbn].reviews
    });
});

// Task 9: delete the logged-in user's own review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
    }
    if (books[isbn].reviews[username] === undefined) {
        return res.status(404).json({ message: "No review by " + username + " found for this book" });
    }

    delete books[isbn].reviews[username];

    return res.status(200).json({ message: "Review for ISBN " + isbn + " deleted successfully" });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
