#!/usr/bin/env node
/**
 * generate-metadata.js
 *
 * Scans all images in assets/images/, sends each to Google Gemini Vision,
 * and extracts structured metadata saved to assets/metadata.json.
 *
 * Usage:
 *   GOOGLE_API_KEY=... node scripts/generate-metadata.js
 *
 * Optional env vars:
 *   IMAGES_DIR   — path to images folder (default: assets/images)
 *   OUTPUT_FILE  — path to output JSON (default: assets/metadata.json)
 *   BATCH_SIZE   — concurrent requests (default: 3)
 */

const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const IMAGES_DIR = process.env.IMAGES_DIR || path.join(__dirname, '..', 'assets', 'images');
const OUTPUT_FILE = process.env.OUTPUT_FILE || path.join(__dirname, '..', 'assets', 'metadata.json');
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '3', 10);

const SUPPORTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

const MEDIA_TYPE_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

const PROMPT = `This image contains an Islamic dua (supplication/prayer).
Please extract the following information and respond ONLY with valid JSON (no markdown, no explanation):

{
  "title": "English or Danish title/name of the dua",
  "arabic_name": "Arabic name if visible in the image, otherwise null",
  "category": "one of: morgen, aften, mad, rejse, sove, vågne, beskyttelse, tilgivelse, generel",
  "tags": ["array", "of", "relevant", "search", "keywords", "in", "danish", "and", "english"],
  "description": "brief 1-sentence description of when/why this dua is used"
}

Categories guide:
- morgen: morning prayers/adhkar
- aften: evening prayers/adhkar
- mad: food related (before/after eating, drinking)
- rejse: travel related
- sove: before sleeping
- vågne: upon waking
- beskyttelse: protection prayers
- tilgivelse: seeking forgiveness
- generel: general duas

If you cannot read the text clearly, make your best guess based on any visible Arabic text or imagery.`;

async function processImage(imagePath, index) {
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = MEDIA_TYPE_MAP[ext] || 'image/jpeg';
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString('base64');
  const filename = path.basename(imagePath);

  console.log(`  [${index}] Processing: ${filename}`);

  const result = await model.generateContent([
    PROMPT,
    {
      inlineData: {
        data: base64Image,
        mimeType,
      },
    },
  ]);

  const text = result.response.text();

  let metadata;
  try {
    const cleaned = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    metadata = JSON.parse(cleaned);
  } catch (e) {
    console.warn(`  [${index}] JSON parse failed for ${filename}, using fallback`);
    metadata = {
      title: `Dua ${index}`,
      arabic_name: null,
      category: 'generel',
      tags: ['dua', 'bøn'],
      description: 'Islamisk bøn',
    };
  }

  return {
    id: index,
    filename,
    path: `images/${filename}`,
    ...metadata,
  };
}

async function processBatch(items) {
  return Promise.all(
    items.map(({ imagePath, index }) => processImage(imagePath, index))
  );
}

async function main() {
  if (!process.env.GOOGLE_API_KEY) {
    console.error('Error: GOOGLE_API_KEY environment variable is required');
    console.error('Usage: GOOGLE_API_KEY=... node scripts/generate-metadata.js');
    process.exit(1);
  }

  if (!fs.existsSync(IMAGES_DIR)) {
    console.error(`Error: Images directory not found: ${IMAGES_DIR}`);
    process.exit(1);
  }

  const allFiles = fs.readdirSync(IMAGES_DIR)
    .filter(f => SUPPORTED_EXTENSIONS.includes(path.extname(f).toLowerCase()))
    .sort();

  if (allFiles.length === 0) {
    console.error(`No images found in ${IMAGES_DIR}`);
    process.exit(1);
  }

  console.log(`Found ${allFiles.length} images`);
  console.log(`Processing in batches of ${BATCH_SIZE}...\n`);

  // Load existing metadata to support resuming
  let existingMetadata = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      const existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
      if (Array.isArray(existing)) {
        existing.forEach(item => { existingMetadata[item.filename] = item; });
        console.log(`Loaded ${Object.keys(existingMetadata).length} existing entries (skipping)\n`);
      }
    } catch (e) {
      console.warn('Could not load existing metadata, starting fresh\n');
    }
  }

  const results = [];
  const toProcess = [];

  allFiles.forEach((filename, i) => {
    if (existingMetadata[filename]) {
      results.push(existingMetadata[filename]);
      console.log(`  [${i + 1}] Skipping (already done): ${filename}`);
    } else {
      toProcess.push({ imagePath: path.join(IMAGES_DIR, filename), index: i + 1 });
    }
  });

  for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
    const batch = toProcess.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(toProcess.length / BATCH_SIZE);
    console.log(`\nBatch ${batchNum}/${totalBatches}`);

    try {
      const batchResults = await processBatch(batch);
      results.push(...batchResults);

      // Save progress after each batch
      const sorted = [...results].sort((a, b) => a.id - b.id);
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sorted, null, 2));
      console.log(`  Saved: ${results.length}/${allFiles.length}`);
    } catch (error) {
      console.error(`  Batch error: ${error.message}`);
      if (error.status === 429 || error.message?.includes('quota')) {
        console.log('  Rate limited — waiting 15 seconds...');
        await new Promise(r => setTimeout(r, 15000));
        i -= BATCH_SIZE; // retry
      }
    }

    // Small delay between batches
    if (i + BATCH_SIZE < toProcess.length) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  const finalResults = [...results].sort((a, b) => a.id - b.id);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalResults, null, 2));

  console.log(`\nDone! Saved to: ${OUTPUT_FILE}`);
  console.log(`Total: ${finalResults.length} entries`);

  // Category summary
  const categories = {};
  finalResults.forEach(item => {
    categories[item.category] = (categories[item.category] || 0) + 1;
  });
  console.log('\nKategorier:');
  Object.entries(categories).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
    console.log(`  ${cat}: ${count}`);
  });
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
