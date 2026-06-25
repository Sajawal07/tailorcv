import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tailorResumeWithGroq } from './api/_lib/tailorResumeCore.js'
import { parseTextToSections } from './src/utils/sectionParser.js'

/** Vite dev middleware — serves /api/tailor-resume during `npm run dev` */
function devApiPlugin(env) {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/tailor-resume')) return next()

        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

        if (req.method === 'OPTIONS') {
          res.statusCode = 200
          return res.end()
        }

        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          return res.end(JSON.stringify({ error: 'Method not allowed' }))
        }

        try {
          const body = await new Promise((resolve, reject) => {
            let data = ''
            req.on('data', (chunk) => { data += chunk })
            req.on('end', () => resolve(data))
            req.on('error', reject)
          })

          const { inputDoc, sections, resumeText, jobDescription } = JSON.parse(body)
          let doc = inputDoc
          if (!doc?.sections) {
            doc = parseTextToSections(resumeText || '')
          }
          const result = await tailorResumeWithGroq(doc, jobDescription, env.GROQ_API_KEY)

          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        } catch (err) {
          const status =
            err.message === 'SERVER_CONFIG_ERROR' ? 500 :
            err.message === 'VALIDATION_ERROR' ? 400 : 502
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            error: err.message === 'SERVER_CONFIG_ERROR'
              ? 'Server configuration error'
              : err.message === 'VALIDATION_ERROR'
                ? 'resumeText and jobDescription are required'
                : 'GROQ_API_ERROR',
          }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), devApiPlugin(env)],
    envPrefix: 'REACT_APP_',
  }
})
