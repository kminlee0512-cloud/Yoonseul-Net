// yoonseul net - Rammerhead 설정 (src/config.js 의 기본값을 덮어씁니다)
const path = require('path');
const RammerheadJSFileCache = require('./src/classes/RammerheadJSFileCache.js');

// Render 는 PORT 환경변수를 지정해 줍니다. 로컬에서는 3030 을 씁니다.
const PORT = Number(process.env.PORT) || 3030;

module.exports = {
    // Render 에서는 모든 주소로, 로컬에서는 내 컴퓨터에서만 접속되게 합니다.
    bindingAddress: process.env.PORT ? '0.0.0.0' : '127.0.0.1',
    port: PORT,
    // 포트를 하나만 쓰는 모드 (Render 는 포트를 하나만 열어 줍니다)
    crossDomainPort: null,

    // 워커(멀티 프로세스)를 끕니다. 무료 서버는 CPU 가 작아서 하나로 충분합니다.
    enableWorkers: false,
    workers: 1,

    // 브라우저가 접속한 주소를 그대로 따라가도록 합니다 (localhost, onrender.com, 커스텀 도메인 모두 대응)
    getServerInfo: (req) => {
        const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
        const protocol = forwardedProto === 'https' || (req.socket && req.socket.encrypted) ? 'https:' : 'http:';
        const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost').split(',')[0].trim();
        const url = new URL(protocol + '//' + host);
        const port = url.port ? Number(url.port) : protocol === 'https:' ? 443 : 80;
        return { hostname: url.hostname, port, crossDomainPort: port, protocol };
    },

    // 화면(yoonseul net)이 세션을 자동으로 만들기 때문에 비밀번호는 쓰지 않습니다.
    password: null,
    // 접속 IP 가 바뀌어도 세션이 끊기지 않게 합니다 (IPv4/IPv6 전환 대비)
    restrictSessionToIP: false,

    // 번역한 JS 캐시: 서버 디스크를 너무 많이 쓰지 않도록 500MB 로 제한
    jsCache: new RammerheadJSFileCache(path.join(__dirname, 'cache-js'), 500 * 1024 * 1024, 20000, false),

    // Render 같은 프록시 뒤에서는 실제 접속자 IP 가 헤더에 들어 있습니다
    getIP: (req) =>
        String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '')
            .split(',')[0]
            .trim()
};
