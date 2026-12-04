import express from "express"
import { registerUser } from "./controller/user.controller.js";
import { loginUser, logoutUser } from "./controller/user.controller.js";
import cookieParser from "cookie-parser";
import verifyJWT from "./middleware/auth.js";

const app = express();
app.use(express.json());
app.use(cookieParser())

app.get('/', (req, res) => {
  res.send('Hello World')
})

app.listen(process.env.PORT, () => {
    console.log(`Server is running at port: ${process.env.PORT}`);
});

app.post('/signup', registerUser);
app.post("/signin", loginUser);
app.get("/logout", verifyJWT, logoutUser);

export default app;