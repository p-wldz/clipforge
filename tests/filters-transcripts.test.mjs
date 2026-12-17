import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { initWorkspace, loadConfig } from '../dist/core/paths.js';
import { analyze, normalizeTranscript } from '../dist/pipeline/analyze.js';
import { Store } from '../dist/core/db.js';

test('transcript timestamps normalize and search by phrase', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cf-search-'));
  try {
    await initWorkspace(root);
    const db = new Store(root);
    try {
      db.upsertClip({
        id: 'a',
        source_path: 'test.mp4',
        duration: 30,
        width: 640,
        height: 360,
        analyzed_at: new Date().toISOString(),
        transcript: '{}',
      });
      const segments = normalizeTranscript({
        segments: [
          { start: 2, end: 4, text: 'Tank behind us!', speaker: 'SPEAKER_00' },
          { start: 5, end: 7, text: 'Fire!' },
          { start: 8, end: 8, text: 'invalid' },
        ],
      });
      assert.equal(segments.length, 2);
      db.saveTranscriptSegments('a', segments);
      assert.equal(db.searchTranscripts('TANK')[0].start, 2);
      assert.equal(db.searchTranscripts('TANK')[0].speaker, 'SPEAKER_00');
      assert.equal(db.searchTranscripts('fire')[0].text, 'Fire!');
      assert.equal(db.searchTranscripts('tan')[0].text, 'Tank behind us!');
      assert.match(db.searchTranscripts('tank behind')[0].context, /Tank behind us/);
      assert.deepEqual(db.searchTranscripts('nonexistent'), []);
      db.saveTranscriptSegments('a', [{ start: 1, end: 2, text: 'New words' }]);
      assert.deepEqual(db.searchTranscripts('tank'), []);
    } finally {
      db.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('legacy transcript schema migrates speaker labels atomically with the search index', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cf-transcript-migration-'));
  try {
    await initWorkspace(root);
    const legacy = new DatabaseSync(path.join(root, '.clipforge', 'state.sqlite'));
    legacy.exec('CREATE TABLE transcript_segments(id INTEGER PRIMARY KEY AUTOINCREMENT,clip_id TEXT NOT NULL,start REAL NOT NULL,end REAL NOT NULL,text TEXT NOT NULL)');
    legacy.close();
    const db = new Store(root);
    try {
      db.upsertClip({ id: 'legacy', source_path: 'legacy.mp4', duration: 10, width: 640, height: 360, analyzed_at: new Date().toISOString(), transcript: null });
      db.saveTranscriptSegments('legacy', [{ start: 1, end: 2, text: 'Over here', speaker: 'SPEAKER_01' }]);
      assert.equal(db.searchTranscripts('over')[0].speaker, 'SPEAKER_01');
    } finally {
      db.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('feedback and missed moments are stored separately from AI highlights', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cf-feedback-'));
  try {
    await initWorkspace(root);
    const db = new Store(root);
    try {
      db.upsertClip({ id: 'a', source_path: 'test.mp4', duration: 30, width: 640, height: 360, analyzed_at: new Date().toISOString(), transcript: null });
      db.upsertHighlight({ id: 'h', clip_id: 'a', start: 2, end: 8, title: 'Moment', description: '', score: 50, status: 'pending_review', origin: 'heuristic', created_at: new Date().toISOString() });
      db.saveFeedback({ highlightId: 'h', rating: 5, category: 'funny_moment', notes: 'Keep the reaction', favorite: true });
      assert.equal(db.feedback('h')[0].rating, 5);
      assert.equal(db.highlight('h').status, 'pending_review');
      db.createMissedMoment({ id: 'm', clipId: 'a', start: 10, end: 14, description: 'Earlier setup', category: 'missing_context' });
      assert.equal(db.missedMoments('a')[0].description, 'Earlier setup');
      assert.throws(() => db.createMissedMoment({ id: 'bad', clipId: 'a', start: 0, end: 40 }), /Invalid missed-moment range/);
    } finally {
      db.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('duration filter skips before extracting any frames', async (t) => {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  } catch {
    t.skip('ffmpeg unavailable');
    return;
  }
  const root = await mkdtemp(path.join(os.tmpdir(), 'cf-filter-'));
  try {
    await initWorkspace(root, { maxDurationSeconds: 2 });
    const input = path.join(root, 'clips', 'long.mp4');
    execFileSync('ffmpeg', [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=c=black:s=320x180:r=10',
      '-t',
      '3',
      '-c:v',
      'mpeg4',
      '-y',
      input,
    ]);
    const lines = [];
    const result = await analyze(
      root,
      path.join(root, 'clips'),
      { withAgent: false, force: false },
      (line) => lines.push(line),
    );
    assert.equal(result.analyzed, 0);
    const db = new Store(root);
    try {
      assert.equal(db.clips().length, 0);
      assert.equal(db.skipped().length, 1);
      assert.match(db.skipped()[0].reason, /exceeds maximum/);
    } finally {
      db.close();
    }
    assert.ok(lines.some((line) => line.startsWith('FILTERED')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
