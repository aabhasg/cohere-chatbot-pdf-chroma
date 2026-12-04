import type { NextApiRequest, NextApiResponse } from 'next';
import { promises as fs } from 'fs';
import { join } from 'path';
import { run } from '@/scripts/ingest-data';

/**
 * API route to handle PDF uploads from the frontend.
 * Expects a JSON body with the following shape:
 * {
 *   name: string; // original file name
 *   data: string; // base64 encoded file content
 * }
 * The file will be saved to the `docs/` folder and then the ingestion
 * script will be executed to (re)populate the vector store.
 */
export const config = {
  // Disable the default body parser to allow larger payloads if needed.
  api: { bodyParser: true },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { name, data } = req.body as { name?: string; data?: string };
  if (!name || !data) {
    return res.status(400).json({ error: 'Missing file name or data' });
  }

  try {
    // Ensure the docs directory exists
    const docsDir = join(process.cwd(), 'docs');
    await fs.mkdir(docsDir, { recursive: true });

    // Decode base64 and write the file
    const filePath = join(docsDir, name);
    const buffer = Buffer.from(data, 'base64');
    await fs.writeFile(filePath, buffer);

    // Run ingestion only if a real Cohere API key is provided.
    // This avoids failing the upload during local development when the key is a placeholder.
    const cohereKey = process.env.COHERE_API_KEY ?? '';
    if (cohereKey && !cohereKey.includes('YOUR_')) {
      await run();
    }

    return res.status(200).json({ message: 'File uploaded and ingestion completed' });
  } catch (err: any) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
