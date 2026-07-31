import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { Document } from '@langchain/core/documents';

import { chunkDocuments } from '../utils/chunker.js';
import { parseCSV } from '../utils/csvParser.js';

test('parseCSV converts each row into a document with row metadata', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'document-rag-'));
  const csvPath = path.join(directory, 'courses.csv');

  try {
    await writeFile(csvPath, 'course,credits\nNetworks,3\nDatabases,4\n');
    const documents = await parseCSV(csvPath);

    assert.equal(documents.length, 2);
    assert.match(documents[0].pageContent, /course: Networks/);
    assert.equal(documents[0].metadata.row, 1);
    assert.equal(documents[1].metadata.row, 2);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('chunkDocuments splits long content and preserves all returned chunks', async () => {
  const documents = [new Document({ pageContent: 'retrieval '.repeat(300) })];
  const chunks = await chunkDocuments(documents);

  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.pageContent.length <= 1000));
});
