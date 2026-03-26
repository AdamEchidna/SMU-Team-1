// server.js - main server file to set up Express server and routes
const express = require("express")
const bodyParser = require("body-parser")
const path = require("path")
const webhookRouter = require("./webhook")

const app = express()
const PORT = process.env.PORT || 3000

app.use(bodyParser.json())
app.use("/api", webhookRouter)
app.use(express.static(__dirname))

// Default route - serve dashboard as home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'))
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))