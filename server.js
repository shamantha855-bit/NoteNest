import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { randomUUID } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
let notes = [
  { id: randomUUID(), title: 'Welcome to NoteNest', content: 'Your ideas deserve a home.\n\n- Create colourful notes\n- Pin important ideas\n- Open another browser tab to see live sync', tags: ['welcome', 'ideas'], colour: 'lavender', pinned: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: randomUUID(), title: 'Project checklist', content: 'Plan the next steps for the week.\n\n# Keep it simple\nCapture ideas as they come.', tags: ['work', 'planning'], colour: 'mint', pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: randomUUID(), title: 'Things to remember', content: 'Small steps every day add up.', tags: ['personal'], colour: 'peach', pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
];
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
const validColours = ['lavender', 'mint', 'peach', 'blue', 'yellow', 'rose'];
function broadcast() { io.emit('notes:changed', notes); }
app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'NoteNest', storage: 'in-memory' }));
app.get('/api/notes', (_req, res) => res.json(notes));
app.post('/api/notes', (req, res) => {
  const { title, content = '', tags = [], colour = 'lavender', pinned = false } = req.body || {};
  if (!String(title || '').trim()) return res.status(400).json({ error: 'A note title is required.' });
  const now = new Date().toISOString();
  const note = { id: randomUUID(), title: String(title).trim(), content: String(content), tags: Array.isArray(tags) ? tags.map(String).slice(0, 12) : [], colour: validColours.includes(colour) ? colour : 'lavender', pinned: Boolean(pinned), createdAt: now, updatedAt: now };
  notes.unshift(note); broadcast(); res.status(201).json(note);
});
app.put('/api/notes/:id', (req, res) => {
  const index = notes.findIndex(n => n.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: 'Note not found.' });
  const old = notes[index]; const body = req.body || {};
  if (body.title !== undefined && !String(body.title).trim()) return res.status(400).json({ error: 'A note title is required.' });
  notes[index] = { ...old, title: body.title === undefined ? old.title : String(body.title).trim(), content: body.content === undefined ? old.content : String(body.content), tags: body.tags === undefined ? old.tags : (Array.isArray(body.tags) ? body.tags.map(String).slice(0, 12) : old.tags), colour: body.colour === undefined ? old.colour : (validColours.includes(body.colour) ? body.colour : old.colour), pinned: body.pinned === undefined ? old.pinned : Boolean(body.pinned), updatedAt: new Date().toISOString() };
  broadcast(); res.json(notes[index]);
});
app.delete('/api/notes/:id', (req, res) => {
  const before = notes.length; notes = notes.filter(n => n.id !== req.params.id);
  if (notes.length === before) return res.status(404).json({ error: 'Note not found.' });
  broadcast(); res.status(204).end();
});
io.on('connection', socket => { socket.emit('notes:changed', notes); });
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
server.listen(PORT, () => console.log(`NoteNest running on port ${PORT}`));
