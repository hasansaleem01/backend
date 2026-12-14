import mongoose from "mongoose"

let pending

export default async function connectDB() {
    if (mongoose.connection.readyState === 1) return
    pending ??= mongoose.connect(process.env.MONGODB_URL).finally(() => {
        pending = undefined
    })
    await pending
}
