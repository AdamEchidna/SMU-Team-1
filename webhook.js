// Webhook to receive data from form and insert to database
const express = require("express")
const { insertDB } = require("./functions")

const router = express.Router()

router.post("/submit-evaluation", async (req, res) => {
  console.log("webhook received:", req.body)

  // Calls insertDB function
  const success = await insertDB(req.body)

  if (success) {
    res.status(200).end()
  } else {
    res.status(500).end()
  }
})

// Debug endpoint to check table structure
router.get("/debug", async (req, res) => {
  const pool = require("./db")
  try {
    const [columns] = await pool.execute("DESCRIBE Peer_Evaluation")
    const [count] = await pool.execute("SELECT COUNT(*) as count FROM Peer_Evaluation")
    res.json({ columns, recordCount: count[0].count })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router