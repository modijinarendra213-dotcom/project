const express=require("express")
const cookieParser = require("cookie-parser");
const fs=require("fs")
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt')

const about = fs.readFileSync('about.html', 'utf-8');
const courses = fs.readFileSync('courses.html', 'utf-8');
const home = fs.readFileSync('home.html', 'utf-8');
const team = fs.readFileSync('team.html', 'utf-8');
const privacy = fs.readFileSync('privacy.html', 'utf-8');
const register = fs.readFileSync('register.html', 'utf-8');
const coursedata = fs.readFileSync('data.json', 'utf-8');
const teamdata=fs.readFileSync('teamdata.json','utf-8');
const login = fs.readFileSync("login.html", "utf-8");
const users = fs.readFileSync("user.json","utf-8");
const order = fs.readFileSync('orders.json','utf-8');
const profilepage= fs.readFileSync('profile.html','utf-8')
const postlogin = require('./controlers/postlogin.js');


const chabi = "helloooo"

const server=express();
let port=3000;

server.use(express.json());

server.use(express.urlencoded({ extended: true }));

server.use(cookieParser());

server.use((req,res,next)=>{
    console.log("middleware bann gaya")
    next();
})
server.use('/home',(req,res,next)=>{
    console.log("middleware bann gaya function specific")
    next();
})

// server.use('/courses',((req,res,next)=>{
//     if(req.cookies.useremail != undefined){
//         let user = JSON.parse(users).find(usr=>usr.email == req.cookies.useremail);
//         if(user){
//             next();
//         }
//         else{
//             res.send("login karke aaooo");
//         }
//     }
//     else{
//         res.send("login karke aaooo");
//     }
// }))


server.use('/courses',(req,res,next)=>{
    let token = req.cookies.jwttoken;
    let usercookiedetails = jwt.verify(token,chabi)
    console.log(usercookiedetails)
    usercookiedetails.useremail 
    res.send(courses);
})

// GET login page
server.get("/login", (req, res) => {
    res.send(login);
});
// POST registration
server.post("/register", (req, res) => {
    let userarr = JSON.parse(
        fs.readFileSync("user.json", "utf-8")
    );
    let existingUser = userarr.find(
        usr => usr.email == req.body.useremail
    );
    if (existingUser != undefined) {
        res.send("User already exists");
    } else {
        //hash
        let hash = bcrypt.hashSync(req.body.userpass,6)
        console.log(hash);
        userarr.push({
            id: userarr.length + 1,
            name: req.body.username,
            email: req.body.useremail,
            pass: hash
        });
        fs.writeFileSync(
            "user.json",
            JSON.stringify(userarr),
            "utf-8"
        );
        res.redirect('/home');
    }
});

// POST login
server.post("/login", postlogin);
// GET profile page
// server.get("/profile", (req, res) => {
//     let email = req.cookies.useremail;
//     if (email) {
//         res.send(`Welcome ${email}`);
//     } else {
//         res.send("Please login first");
//     }
// });
server.get(['/', '/home'], (req, res) => {
  res.send(home);
});
server.get('/about',(req,res)=>{
    res.send(about)
})
server.get('/courses',(req,res)=>{
    res.send(courses)
})
server.get('/privacy',(req,res)=>{
    res.send(privacy)
})
server.get('/register',(req,res)=>{
    res.send(register)
})
server.get('/team',(req,res)=>{
    res.send(team)
})
server.post('/createorder',(req,res)=>{
    // let userid = 3
    // let courseid = req.body.courseid

    let token = req.cookies.jwttoken;
    let userdetails = jwt.verify(token, chabi);

    let userarr = JSON.parse(fs.readFileSync('user.json','utf-8'));
    let user = userarr.find(usr => usr.email == userdetails.useremail);

    let courseid = req.body.courseid;
    let orders = JSON.parse(fs.readFileSync('orders.json','utf-8'));

    orders.push({
        orderid: orders.length+1,
        userid: user.id,
        courseid: Number(courseid)
    })
    console.log(orders)

    fs.writeFileSync('orders.json',JSON.stringify(orders));
    
    res.send('user is enrolled in the course')
})

server.get('/getdata',(req,res)=>{
    res.send(JSON.parse(coursedata));
})
server.get("/profile",(req,res)=>{
    res.send(profilepage)
})
server.get('/sendprofiledetails',(req,res)=>{
    let sendkarnewalaobject={
        username:req.cookies.username,
        useremail:req.cookies.useremail
    }
    let enrolled_courses=JSON.parse(orders).filter(ord=>ord.userid==req.cookies.userid)
    sendkarnewalaobject.enrolledcourses=enrolled_courses
    sendkarnewalaobject.enrolledcourses.forEach((course) => {
        let curcourse=JSON.parse(coursedata).find(crs=>crs.id==course.courseid)
        course.cooursedetails=curcourse
        console.log(course)
    });
    res.end(sendkarnewalaobject)
})

server.listen(port,()=>{
    console.log("server is running")
})