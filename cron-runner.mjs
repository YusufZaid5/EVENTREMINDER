import http from 'http'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const cronSecret = process.env.CRON_SECRET || '7f9a8b6c5d4e3f2a1b0c9d8e7f6a5b4c'
const intervalMs = 60 * 1000 // Every 1 minute

console.log(`[CronRunner] Starting background cron polling every 60s...`)

setInterval(() => {
  console.log(`[CronRunner] Ticking cron...`)
  const req = http.request(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/cron/check-reminders?secret=${cronSecret}`,
      method: 'GET',
    },
    (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        try {
          const json = JSON.parse(data)
          if (json.fired && json.fired > 0) {
            console.log(`[CronRunner] Success: Fired ${json.fired} reminders.`)
          }
        } catch {
          if (res.statusCode !== 200) {
            console.log(`[CronRunner] Status ${res.statusCode}: ${data}`)
          }
        }
      })
    }
  )

  req.on('error', (e) => {
    // If dev server isn't up, just silently fail or log a tiny warning
    console.error(`[CronRunner] Warning: Couldn't reach dev server (${e.message})`)
  })

  req.end()
}, intervalMs)
