const fs=require("fs")
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt')

const chabi = "helloooo"

const users = fs.readFileSync("user.json","utf-8");

function postlogin (req, res){

    let userarr = JSON.parse(
        fs.readFileSync("user.json", "utf-8")
    );

    let existingUser = userarr.find(
        usr => usr.email == req.body.useremail
    );

    if (existingUser != undefined) {

        let kyapasswordsahihai = bcrypt.compareSync(req.body.userpass,existingUser.pass)

        // if(existingUser.pass == req.body.userpass)
        if (kyapasswordsahihai) {

            let token =  jwt.sign({'useremail':existingUser.email},chabi,{expiresIn:"1h"})
            console.log(token)

            res.cookie("jwttoken", token, {
                maxAge: 3600000,
                httpOnly: true
            });
            console.log("done")
            res.redirect('/home');

        } else {

            res.send("Wrong password");

        }

    } else {

        res.send("Please register first");

    }
}

module.exports = postlogin;