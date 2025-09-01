const express = require('express')
const path = require('path')

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()

const dbPath = path.join(__dirname, 'cricketMatchDetails.db')
app.use(express.json())
let db = null

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server is Running ')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}

initializeDBAndServer()

//API 1
app.get('/players/', async (request, response) => {
  const getPlayer = `
     SELECT player_id as playerId, player_name as playerName FROM  player_details;
    `
  const playerDetails = await db.all(getPlayer)
  response.send(playerDetails)
})

//API 2
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getPlayerQuery = `
  select
  player_id as playerId ,
  player_name as playerName
  FROM player_details
  WHERE player_id= ${playerId}
  `
  const playerDetails = await db.get(getPlayerQuery)
  response.send(playerDetails)
})

//API 3
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const {playerName} = request.body
  const updateQuery = `
  UPDATE player_details
  SET player_name = '${playerName}'
  WHERE player_id =${playerId}
  `
  await db.run(updateQuery)
  response.send('Player Details Updated')
})

//API 4
app.get('/matches/:matchId/', async (request, response) => {
  const {matchId} = request.params
  const matchQuery = `
  SELECT 
  match_id as matchId,
  match,year
  FROM match_details
  WHERE match_id= ${matchId}
  `
  const matchDetails = await db.get(matchQuery)
  response.send(matchDetails)
})

//API 5
app.get('/players/:playerId/matches', async (request, response) => {
  const {playerId} = request.params
  const matchQuery = ` SELECT 
  match_details.match_id as matchId,
  match,year
  FROM match_details
  JOIN player_match_score ON player_match_score.match_id = match_details.match_id 
  WHERE player_id =${playerId}
  `
  const matchDetails = await db.all(matchQuery)
  response.send(matchDetails)
})

//API 6
app.get('/matches/:matchId/players', async (request, response) => {
  const {matchId} = request.params
  const matchQuery = ` SELECT 
  player_details.player_id as playerId ,
  player_name as playerName
  FROM player_match_score JOIN player_details ON player_match_score.player_id = player_details.player_id 
  WHERE match_id =${matchId}
  `
  const matchDetails = await db.all(matchQuery)
  response.send(matchDetails)
})

//API 7
app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const matchQuery = ` SELECT 
  player_details.player_id as playerId ,
  player_name as playerName,
  sum(score) as totalScore,
  sum(fours) as totalFours,
  sum(sixes) as totalSixes

  FROM player_match_score JOIN player_details ON player_match_score.player_id = player_details.player_id 
  WHERE player_details.player_id = ${playerId}
  `
  const matchDetails = await db.get(matchQuery)
  response.send(matchDetails)
})
module.exports = app
