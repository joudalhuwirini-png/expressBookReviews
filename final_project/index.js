const express=require('express');
const session=require('express-session');
const crypto=require('crypto');
const app=express();
app.use(express.json());
app.use('/customer',session({secret:process.env.SESSION_SECRET||crypto.randomBytes(32).toString('hex'),resave:false,saveUninitialized:false}));
app.use('/customer',require('./router/auth_users.js').authenticated);
app.use('/',require('./router/general.js').general);
app.listen(process.env.PORT||5000,()=>console.log('Server is running'));
