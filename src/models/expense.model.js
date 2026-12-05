import mongoose, { Schema } from "mongoose"

const expenseSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    //add enum in category
    category: {
        type: String,
        required: true,
        enum: ["Food", "Shopping", "Entertainment", "Fashion", "Travelling", "Education"]
    },
    date: {
        type: String,
        required: true
    }
})

/*
const expenseSchema = new Schema({
    data: {
        type: [
            dataSchema
        ]
    }
});
*/
export const Expense = mongoose.model("Expense", expenseSchema);