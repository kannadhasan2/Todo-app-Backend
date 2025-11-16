const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const dbPath = path.join(__dirname, 'todoApplication.db')
const app = express()
app.use(express.json())
let db = null
const initialize = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000)
  } catch (e) {
    console.log('Error')
    process.exit(1)
  }
}

initialize()

//API 1
app.get('/todos/', async (request, response) => {
  const {status, priority, search_q = ''} = request.query
  let query
  if (priority !== undefined && status !== undefined) {
    query = `
            select * from todo 
            where status = '${status}' and priority = '${priority}';
        `
  } else if (status !== undefined) {
    query = `
            select * from todo where status = '${status}';
        `
  } else if (priority !== undefined) {
    query = `Select * from todo where priority = '${priority}';`
  } else {
    query = `select * from todo where todo like '%${search_q}%';`
  }
  const data = await db.all(query)
  response.send(data)
})

//API 2
app.get('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = ` select * from todo where id = ${todoId};`
  const data = await db.get(query)
  response.send(data)
})

//API 3
app.post('/todos/', async (request, response) => {
  const {id, todo, priority, status} = request.body
  const query = `
        insert into todo(id,todo,status,priority)
        values (${id},'${todo}','${status}','${priority}');
    `
  await db.run(query)
  response.send('Todo Successfully Added')
})

//API 4
app.put('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const {status, priority, todo} = request.body
  if (status !== undefined) {
    const query = `update todo set status = '${status}' where id = ${todoId};`
    await db.run(query)
    response.send('Status Updated')
  } else if (priority !== undefined) {
    const query = `update todo set priority = '${priority}' where id = ${todoId};`
    await db.run(query)
    response.send('Priority Updated')
  } else {
    const query = `update todo set todo = '${todo}' where id = ${todoId};`
    await db.run(query)
    response.send('Todo Updated')
  }
})

//API 5
app.delete('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = `
        delete from todo 
        where id = ${todoId};
    `
  await db.run(query)
  response.send('Todo Deleted')
})

module.exports = app
