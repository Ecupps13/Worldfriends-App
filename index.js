const http = require('http');
const fs = require('fs');

const PORT = process.env.PORT || 3000;

const files = {
  '/': { type: 'text/html', body: fs.readFileSync('app.html', 'utf8') },
  '/style.css': { type: 'text/css', body: fs.readFileSync('style.css', 'utf8') },
  '/extras.js': { type: 'application/javascript', body: fs.readFileSync('extras.js', 'utf8') },
  '/pages.js': { type: 'application/javascript', body: fs.readFileSync('pages.js', 'utf8') }
};

http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = files[path] || files['/'];
  res.writeHead(200, { 'Content-Type': file.type });
  res.end(file.body);
}).listen(PORT, '0.0.0.0', () => {
  console.log(`WorldFriends running on port ${PORT}`);
});