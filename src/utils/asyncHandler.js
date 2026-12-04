const asyncHandler = (func) => async (req, res) => {
    try {
        await func(req, res);
    } catch (error) {
        console.log("Error in asyncHandler: ", error);
    }
}

export default asyncHandler;