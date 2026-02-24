const express=require('express');
const app=express();
const dotenv=require("dotenv");
const mongoose=require("mongoose");
const cookieParser=require("cookie-parser");
dotenv.config();

app.use(express.json());
app.use(cookieParser());

mongoose.connect(process.env.MONGO_URL).then(()=>{
    console.log("DB Connected")
}).catch((err)=>{
    console.log(err)
});

const authRoutes=require("./routes/auth");
const commentRoutes=require("./routes/comment");
const ticketRoutes=require("./routes/tickets");
const usersRoutes=require("./routes/users");

app.use("/api/auth", authRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/users", usersRoutes);


app.listen(process.env.PORT, ()=>{
    console.log(`Server at ${process.env.PORT}`);
})