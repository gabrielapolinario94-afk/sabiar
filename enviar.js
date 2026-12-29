/* Envia esta pasta para o ramo "ledor" do repositório no GitHub, que monta e testa o Ledor.ipa. Uso: node enviar.js */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const GIT = path.join(__dirname, '.git');
const roda = (p, a) => (execFileSync(p, a, { cwd: __dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }) || '').trim();
const [login, num] = roda('gh', ['api', 'user', '-q', '.login + " " + (.id|tostring)']).split(' ');
const git = (...a) => roda('git', ['-c', 'core.autocrlf=false', '-c', `user.name=${login}`, '-c', `user.email=${num}+${login}@users.noreply.github.com`, '-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', ...a]);
if (!fs.existsSync(GIT)) git('init', '-q', '-b', 'ledor');
git('add', '-A');
if (git('status', '--porcelain')) git('commit', '-q', '-m', (process.argv[2] || 'Ledor para iPhone') + '\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>');
git('push', '-q', `https://github.com/${login}/sabiar.git`, 'ledor'); console.log('Enviado.');
