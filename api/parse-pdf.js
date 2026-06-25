/**
 * Vercel serverless function for PDF parsing using pdf-parse (Node.js)
 * Fallback when browser-side pdfjs-dist parsing fails
 */
import pdf from 'pdf-parse'

export const config = {
  api: { bodyParser: false },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const chunks = []
    for await (const chunk of req) {
      chunks.push(chunk)
    }
    const buffer = Buffer.concat(chunks)

    const data = await pdf(buffer)
    return res.status(200).json({ text: data.text })
  } catch {
    return res.status(400).json({ error: 'Could not parse PDF' })
  }
}
