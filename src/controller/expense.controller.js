import { Expense } from "../models/expense.model.js"
import { User } from "../models/user.model.js"
import asyncHandler from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";


const addExpense = asyncHandler(async (req, res) => {
    const { name, amount, category, date } = req.body;
    const user = req.user;

    if(!name || !amount || !category || !date){
        throw new ApiError(401, "All fields are required.");
    }

    if(!user){
        throw new ApiError(401, "Unauthorized user.");
    }

    const expense = await Expense.create([{
        name, 
        amount,
        category,
        date
    }])

    console.log("Expense: ", expense[0]._id);

    const createdUser = await User.findByIdAndUpdate(
        user._id,
        {
            $push: {
                expenses: {
                    $each: [expense[0]?._id],
                    $position: 0
                }
            }
        },
        { returnDocument: 'after' }
    )

    if(!createdUser){
        throw new ApiError(500, "cannot add expense.");
    }


    return res
    .status(200)
    .json(
        new ApiResponse(200, createdUser, "Expense added successfully!")
    );
})

const deleteExpense = asyncHandler(async (req, res) => {
    const expenseId = req.params?.expenseId;

    console.log("ExpenseId: ", expenseId);

    if(!expenseId){
        throw new ApiError(401, "Unavailable expense.");
    }

    console.log("here");

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $pull: {
                expenses: expenseId
            }
        },
        { returnDocument: 'after'}
    );

    if(!user){
        throw new ApiError(404, "user not found.");
    }

    console.log("user", user);

    const deletedExpense = await Expense.findByIdAndDelete(expenseId);

    console.log("deleted: ", deleteExpense);
    if(!deleteExpense){
        throw new ApiError(404, "Expense not found.");
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, { deletedExpense, user }, "Expense deleted successfully.")
    )
})

const updateExpense = asyncHandler(async (req, res) => {
    const { name, amount, category } = req.body;
    const user = req.user;

    if(name){
        user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    name: name
                }
            },
            {
                returnDocument: 'after'
            }
        )
    }

    if(amount){
        user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    amount: amount
                }
            },
            {
                returnDocument: 'after'
            }
        )
    }

    if(category){
        user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    amount: amount
                }
            },
            {
                returnDocument: 'after'
            }
        )
    }

    if(!user){
        throw new ApiError(402, "cannot change details.");
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Account updated successfully.")
    )
})

const getAllExpense = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id);
    const allExpense = [];
    for(const expenseId of user.expenses){
        const expense = await Expense.findById(expenseId);
        allExpense.push(expense);
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, allExpense, "All expense fetched")
    )
})

const getExpenseById = asyncHandler(async (req, res) => {
    const expense = await Expense.findById(req.params?.expenses);
    return res
    .status(200)
    .json(
        new ApiResponse(200, expense, "Your expense.")
    )
})

export {
    addExpense,
    deleteExpense,
    updateExpense,
    getAllExpense,
    getExpenseById
}