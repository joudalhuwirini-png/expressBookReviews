const express=require('express');
const jwt=require('jsonwebtoken');
const crypto=require('crypto');
const books=require('./booksdb.js');
const regd_users=express.Router();
const users=[];
const secret=process.env.JWT_SECRET||crypto.randomBytes(32).toString('hex');
const isValid=username=>!users.some(user=>user.username===username);
const authenticatedUser=(username,password)=>users.some(user=>user.username===username&&user.password===password);
regd_users.post('/login',(req,res)=>{
 const {username,password}=req.body;
 if(!authenticatedUser(username,password)) return res.status(401).json({message:'Invalid credentials'});
 const token=jwt.sign({username},secret,{expiresIn:'1h'});
 req.session.authorization={accessToken:token,username};
 return res.json({message:'User successfully logged in',token});
});
function authenticate(req,res,next){
 const token=req.session?.authorization?.accessToken||req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
 try{req.user=jwt.verify(token,secret);next();}catch(error){res.status(401).json({message:'Authentication required'});}
}
regd_users.put('/auth/review/:isbn',authenticate,(req,res)=>{
 if(!Object.hasOwn(books,req.params.isbn))return res.status(404).json({message:'Book not found'});
 const book=books[req.params.isbn];const review=req.query.review??req.body.review;
 if(typeof review!=='string'||!review.trim())return res.status(400).json({message:'Review required'});
 Object.defineProperty(book.reviews,req.user.username,{value:review,writable:true,enumerable:true,configurable:true});return res.json({message:'Review successfully added or modified',reviews:book.reviews});
});
regd_users.delete('/auth/review/:isbn',authenticate,(req,res)=>{
 if(!Object.hasOwn(books,req.params.isbn))return res.status(404).json({message:'Book not found'});
 const book=books[req.params.isbn];
 if(!Object.prototype.hasOwnProperty.call(book.reviews,req.user.username))return res.status(404).json({message:'Review not found'});
 delete book.reviews[req.user.username];return res.json({message:'Review successfully deleted',reviews:book.reviews});
});
module.exports={authenticated:regd_users,isValid,users};
