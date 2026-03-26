// server.js - main server file to set up Express server and routes
const express = require("express")
const bodyParser = require("body-parser")
const path = require("path")
const webhookRouter = require("./webhook")

const app = express()
const PORT = 3000

app.use(bodyParser.json())
app.use("/api", webhookRouter)
app.use(express.static(__dirname))

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))