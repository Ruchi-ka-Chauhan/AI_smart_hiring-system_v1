const mongoose =require("mongoose");
const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI);  //Waits for MongoDB to establish a connection. 
        console .log ("MongoDB connected sucessfully!");

    }catch (error){
        console.error("MongoDB conection fail:",error.message);
        process.exit(1);
}
};

module.exports = connectDB;