
const express = require("express");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
// Helper function: kisi bhi JSON file ko read aur parse karne ke liye
function readJSON(filePath) {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
}
// Static JSON files ko load karna aur login controller import karna
const coursedata = fs.readFileSync("data.json", "utf-8");
const teamdata = fs.readFileSync("teamdata.json", "utf-8");
const postlogin = require("./controlers/postlogin.js");
const chabi = "helloooo"; // JWT secret key
const server = express();
let port = 5500;
server.use(express.json()); // JSON body data padhne ke liye
server.use(express.urlencoded({ extended: true })); // HTML Form data padhne ke liye
server.use(cookieParser()); // Cookies padhne ke liye (req.cookies)
// Custom global middleware: har request par console print karega
server.use((req, res, next) => {
    console.log("middleware bann gaya");
    next();
});
// Route-specific middleware: sirf /home par aane wali request par chalega
server.use("/home", (req, res, next) => {
    console.log("middleware bann gaya function specific");
    next();
});
// EJS template engine set karna
server.set("view engine", "ejs");
// GET: Login page dikhane ke liye
server.get("/login", (req, res) => {
    res.render("login");
});
// GET: Register page dikhane ke liye
server.get("/register", (req, res) => {
    res.render("register");
});
// POST: Naye user ko register karke user.json mein save karne ke liye
server.post("/register", (req, res) => {
    let userarr = JSON.parse(fs.readFileSync("user.json", "utf-8"));
    let existingUser = userarr.find(usr => usr.email == req.body.useremail);
    if (existingUser != undefined) {
        return res.send("User already exists");
    }
    let hash = bcrypt.hashSync(req.body.userpass, 6);
    userarr.push({
        id: userarr.length + 1,
        name: req.body.username,
        email: req.body.useremail,
        pass: hash
    });
    fs.writeFileSync("user.json", JSON.stringify(userarr), "utf-8");
    res.send("User registered successfully, ab login karlo");
});
// POST: Login form submit hone par (controller file se chalega)
server.post("/login", postlogin);
// GET: Home page
server.get(["/", "/home"], (req, res) => {
    res.render("home");
});
// GET: About page
server.get("/about", (req, res) => {
    res.render("about");
});
// GET: Courses page (course aur instructor data jod kar bhejega)
server.get("/courses", (req, res) => {
    let coursesarray = readJSON("data.json");
    let teamarray = readJSON("teamdata.json");
    coursesarray.forEach((course) => {
        let instructor = teamarray.find((member) => member.id == course.instructorid);
        course.instructor = instructor;
    });
    res.render("courses", { courses: coursesarray });
});
// GET: Privacy page
server.get("/privacy", (req, res) => {
    res.render("privacy");
});
// GET: Team page
server.get("/team", (req, res) => {
    res.render("team");
});
// POST: Course khareedne / enroll karne ke liye (login check ke saath)
server.post("/createorder", (req, res) => {
    let token = req.cookies.jwttoken;
    if (!token) {
        return res.send("bhaiya pehle login karke aaoo");
    }
    let existinguser = jwt.verify(token, chabi);
    let userarr = JSON.parse(fs.readFileSync("user.json", "utf-8"));
    let user = userarr.find(usr => usr.email == existinguser.useremail);
    if (!user) {
        return res.send("User nahi mila, dobara login karo");
    }
    let courseid = req.body.courseid;
    let orders = JSON.parse(fs.readFileSync("orders.json", "utf-8"));
    orders.push({
        orderid: orders.length + 1,
        userid: user.id,
        courseid: Number(courseid)
    });
    fs.writeFileSync("orders.json", JSON.stringify(orders), "utf-8");
    res.send("user is enrolled in the course");
});



// GET: Frontend ko saare courses ka JSON data bhejne ke liye
server.get("/getdata", (req, res) => {
    res.json(JSON.parse(coursedata));
});
// ===== 6. PROFILE ROUTES (Login check ke saath) =====
// GET: Profile page dikhane ke liye
server.get("/profile", (req, res) => {
    let token = req.cookies.jwttoken;
    if (!token) {
        return res.send("bhaiya pehle login karke aaoo");
    }
    let decodedToken = jwt.verify(token, chabi);
    let allUsers = readJSON("user.json");
    let currentUser = allUsers.find(usr => usr.email == decodedToken.useremail);
    if (!currentUser) {
        return res.send("User nahi mila, dobara login karo");
    }

    let allOrders = JSON.parse(fs.readFileSync("orders.json")).filter(ord => ord.userid == currentUser.id);
    console.log("User ke orders:", allOrders);
    allOrders.forEach((order) => {
        let courseDetails = JSON.parse(fs.readFileSync("data.json")).find(crs => crs.courseid == order.courseid);
        order.coursedetails = courseDetails;
    });
    console.log("User ke orders with course details:", allOrders);
    res.render("profile", { user: currentUser , enrolledcourses: allOrders });
});
// GET: Profile page ke liye user aur uske enrolled courses ka JSON data bhejne ke liye
// server.get("/sendprofiledata", (req, res) => {
//     let token = req.cookies.jwttoken;
//     if (!token) {
//         return res.send("bhaiya pehle login karke aaoo");
//     }
//     let decodedToken = jwt.verify(token, chabi);
//     let allUsers = readJSON("user.json");
//     let currentUser = allUsers.find(usr => usr.email == decodedToken.useremail);
//     if (!currentUser) {
//         return res.send("User nahi mila, dobara login karo");
//     }
//     let allOrders = readJSON("orders.json");
//     let userOrders = allOrders.filter(ord => ord.userid == currentUser.id);
//     let allCourses = readJSON("data.json");
//     userOrders.forEach((order) => {
//         let courseDetails = allCourses.find(crs => crs.courseid == order.courseid);
//         order.coursedetails = courseDetails;});
//     let profileData = {
//         username: currentUser.name,
//         useremail: currentUser.email,
//         enrolledcourses: userOrders
//     };
//     res.json(profileData);
// });
// SERVER START
server.listen(port, () => {
    console.log("server is running on port " + port);
});
