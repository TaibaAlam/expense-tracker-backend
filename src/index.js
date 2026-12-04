import dotenv from "dotenv";
import app from "./app.js"
import connection from "./db/index.js";

dotenv.config({
    path: "./.env"
});


connection();