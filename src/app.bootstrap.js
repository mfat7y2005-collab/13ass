
import {  port } from '../config/config.service.js'
import { globalErrorHandling } from './common/Utils/index.js'
import { connectDB } from './DB/index.js'
import { authRouter, userRouter } from './modules/index.js'
import express from 'express'
import {resolve} from 'node:path'

 async function bootstrap() {
    const app = express()
    //convert buffer data
    app.use(express.json())
    //load static files
    app.use("/uploads",express.static(resolve("./uploads")))
    //DB
    await connectDB()
    //application routing
    app.get('/', (req, res) => res.send('Hello World!'))
    app.use('/auth', authRouter)
    app.use('/user', userRouter)


    //invalid routing
    app.use('{/*dummy}', (req, res) => {
        return res.status(404).json({ message: "Invalid application routing" })
    })

    //error-handling
    app.use(globalErrorHandling)
    app.listen(port, () => console.log(`Example app listening on port ${port}!`))
}
export default bootstrap