// Database connection pool
const mysql = require("mysql2/promise")

const pool = mysql.createPool({
  host: 'smu.cluster-c382gsmgefll.us-east-2.rds.amazonaws.com',
  port: 3306,
  user: 'Lee',
  password: 'LeeSMU',
  database: 'SMUSchema'
})

module.exports = pool