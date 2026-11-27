const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');
const {isValid, users} = require('./auth_users.js');
const public_users = express.Router();
public_users.post('/register',(req,res)=>{
 const {username,password}=req.body;
 if(typeof username!=='string'||!username.trim()||typeof password!=='string'||!password) return res.status(400).json({message:'Username and password required'});
 if(!isValid(username)) return res.status(409).json({message:'User already exists'});
 users.push({username,password}); return res.status(201).json({message:'User successfully registered'});
});
public_users.get('/',(req,res)=>res.json(books));
public_users.get('/isbn/:isbn',(req,res)=>Object.hasOwn(books,req.params.isbn)?res.json(books[req.params.isbn]):res.status(404).json({message:'Book not found'}));
function search(field,value){return Object.fromEntries(Object.entries(books).filter(([id,b])=>b[field].toLowerCase()===value.toLowerCase()));}
public_users.get('/author/:author',(req,res)=>res.json(search('author',req.params.author)));
public_users.get('/title/:title',(req,res)=>res.json(search('title',req.params.title)));
public_users.get('/review/:isbn',(req,res)=>Object.hasOwn(books,req.params.isbn)?res.json(books[req.params.isbn].reviews):res.status(404).json({message:'Book not found'}));
const base=process.env.BOOK_API_URL||'http://localhost:5000';
async function getAllBooks(){const response=await axios.get(base+'/');return response.data;}
function getBookByISBN(isbn){return axios.get(base+'/isbn/'+encodeURIComponent(isbn)).then(response=>response.data);}
async function getBooksByAuthor(author){const response=await axios.get(base+'/author/'+encodeURIComponent(author));return response.data;}
async function getBooksByTitle(title){const response=await axios.get(base+'/title/'+encodeURIComponent(title));return response.data;}
module.exports={general:public_users,getAllBooks,getBookByISBN,getBooksByAuthor,getBooksByTitle};
