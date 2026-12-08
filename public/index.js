// yoonseul net - Rammerhead 프론트엔드
const home = document.getElementById("home");
const form = document.getElementById("sj-form");
const address = document.getElementById("sj-address");
const errorBox = document.getElementById("sj-error-box");
const errorText = document.getElementById("sj-error");
const errorCode = document.getElementById("sj-error-code");
const shortcutsEl = document.getElementById("shortcuts");

const SHORTCUTS = [
	{ name: "YouTube", url: "https://www.youtube.com" },
	{ name: "Google", url: "https://www.google.com" },
	{ name: "Reddit", url: "https://www.reddit.com" },
	{ name: "Wikipedia", url: "https://ko.wikipedia.org" },
	{ name: "GitHub", url: "https://github.com" },
	{ name: "Spotify", url: "https://open.spotify.com" },
];

let initPromise;

// ---------------------------------------------------------------------------
// Rammerhead 세션: 서버에서 세션을 만들고 브라우저에 기억해 둔다.
// 프록시 주소는 /<세션ID>/<원래 주소> 형태다.
// ---------------------------------------------------------------------------
const SID_KEY = "yoonseul_net_sid";
const SID_RE = /^[a-z0-9]{32}$/i;
const PROXY_PATH_RE = /^\/([a-z0-9]{32})(?:[*!][^/]*)?\/(.+)$/i;

async function getText(path) {
	const res = await fetch(path, { cache: "no-store" });
	if (!res.ok) throw new Error(`서버 응답 오류 (${res.status}) ${path.split("?")[0]}`);
	return res.text();
}

async function createSession() {
	const id = (await getText("/newsession")).trim();
	if (!SID_RE.test(id)) throw new Error("세션 ID 를 받지 못했어요: " + id.slice(0, 80));
	// 주소 암호화(셔플)는 끄고 원래 주소 그대로 쓴다
	const edited = await getText(`/editsession?id=${id}&enableShuffling=0`);
	if (edited !== "Success") throw new Error("세션 설정 실패: " + edited.slice(0, 80));
	return id;
}

function init() {
	// 동시에 여러 번 호출돼도 한 번만 초기화
	initPromise ??= (async () => {
		let id = null;
		try {
			id = localStorage.getItem(SID_KEY);
		} catch {}
		if (id && SID_RE.test(id)) {
			const exists = await getText(`/sessionexists?id=${id}`);
			if (exists.trim() !== "exists") id = null;
		} else {
			id = null;
		}
		if (!id) {
			id = await createSession();
			try {
				localStorage.setItem(SID_KEY, id);
			} catch {}
		}
		return id;
	})().catch((err) => {
		initPromise = undefined; // 실패하면 다음 이동 때 다시 시도
		throw err;
	});
	return initPromise;
}

function selectedEngine() {
	return document.querySelector('input[name="engine"]:checked').value;
}

// 입력값을 URL 또는 검색어로 판별
function resolveInput(raw) {
	const input = raw.trim();
	if (!input) return null;

	if (/^https?:\/\//i.test(input)) return input;

	// 공백 없이 도메인 형태 (example.com, localhost:3000, 1.2.3.4)
	const looksLikeHost =
		!/\s/.test(input) &&
		(/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#].*)?$/.test(input) ||
			/^localhost(:\d+)?([/?#].*)?$/.test(input));
	if (looksLikeHost) return `https://${input}`;

	return selectedEngine().replace("%s", encodeURIComponent(input));
}

function showError(message, details) {
	errorText.textContent = message;
	errorCode.textContent = details || "";
	errorBox.hidden = false;
}

// 이 탭 전체를 프록시 페이지로 이동한다 (iframe 없음)
async function navigate(raw) {
	const url = resolveInput(raw);
	if (!url) return;

	errorBox.hidden = true;
	try {
		const sid = await init();
		location.href = `/${sid}/${url}`;
	} catch (err) {
		console.error(err);
		showError(err.message || String(err), err.stack);
	}
}

form.addEventListener("submit", (e) => {
	e.preventDefault();
	navigate(address.value);
});

// 바로가기
for (const s of SHORTCUTS) {
	const a = document.createElement("a");
	a.innerHTML = `<span class="dot"></span><span></span>`;
	a.firstChild.textContent = s.name[0];
	a.lastChild.textContent = s.name;
	a.addEventListener("click", () => navigate(s.url));
	shortcutsEl.appendChild(a);
}

// 페이지가 열리자마자 세션을 미리 준비
init().catch((err) => {
	console.warn("preinit failed, will retry on navigate", err);
});

// ?goto= 로 들어온 경우
const goto = new URL(location.href).searchParams.get("goto");
if (goto) {
	history.replaceState(null, "", location.pathname);
	address.value = goto;
	navigate(goto);
}
