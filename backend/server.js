import dotenv from "dotenv"
dotenv.config()

import app from "./app.js"

import connectDB from "./config/db.js"

import { Server } from "socket.io"

// OPTIONAL REDIS
// import client from "./config/redis.js"



// Database Connection
connectDB()



const PORT =
process.env.PORT || 8080



// Start Express Server
const server = app.listen(
    PORT,
    () => {

        console.log(
            `Server running on ${PORT}`
        )

    }
)



// Socket.io Setup
const io = new Server(server, {

    cors: {

        origin: "*",

        methods: [
            "GET",
            "POST",
            "PUT",
            "DELETE"
        ]

    }

})



// Socket Connection
io.on(
    "connection",
    (socket) => {

        console.log(
            `User Connected: ${socket.id}`
        )



        // Disconnect
        socket.on(
            "disconnect",
            () => {

                console.log(
                    `User Disconnected: ${socket.id}`
                )

            }
        )

    }
)



// Graceful Shutdown
process.on(
    "SIGINT",
    async () => {

        console.log(
            "Server shutting down..."
        )

        process.exit(0)

    }
)



export { io }