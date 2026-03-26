// Functions for database operations
const pool = require("./db")

// Function to parse body and insert to database
async function insertDB(data) {
  try {
    const { 
      studentId = 'STUDENT_001',
      course,
      teamMember,
      contributes,
      facilitates,
      planning,
      fosters,
      manages,
      comments = ''
    } = data

    const overall = (
      Number(contributes) +
      Number(facilitates) +
      Number(planning) +
      Number(fosters) +
      Number(manages)
    )

    await pool.execute(
      `INSERT INTO Peer_Evaluation 
       (dateSubmitted, isSubmitted, contributesToTeam, facilitatesContribution, 
        planningAndManaging, fostersTeamEnvironment, managesConflict, 
        overall, comments) 
       VALUES (NOW(), 1, ?, ?, ?, ?, ?, ?, ?)`,
      [
        parseInt(contributes),
        parseInt(facilitates),
        parseInt(planning),
        parseInt(fosters),
        parseInt(manages),
        overall,
        comments
      ]
    )

    console.log("Data inserted successfully")
    return true

  } catch (err) {
    console.error("Error inserting data:", err)
    return false
  }
}

module.exports = { insertDB }