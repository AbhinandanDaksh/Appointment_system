
import './env.js'
import { createApp } from './app.js'
import { config } from './config.js'



const app = await createApp()

app.listen(config.port, () => {
  console.log(`API: http://localhost:${config.port}/api`)
})

