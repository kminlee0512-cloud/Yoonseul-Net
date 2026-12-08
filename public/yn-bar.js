// yoonseul net - 프록시된 페이지 위에 뜨는 작은 주소 팝업
// 서버가 모든 프록시 페이지에 이 스크립트를 넣어 줍니다 (src/classes/RammerheadSession.js).
// 오른쪽 위 원형 버튼(끌어서 이동 가능) 또는 Alt+L 로 열고, Esc 로 닫습니다.
(function () {
	'use strict';
	// 안쪽 프레임(광고, 임베드 등)에는 띄우지 않고, 맨 위 창에만 띄웁니다
	try {
		if (window.top !== window.self) return;
	} catch (e) {
		return;
	}
	if (window.__yoonseulBar) return;
	window.__yoonseulBar = true;

	var PROXY_PATH_RE = /^\/([a-z0-9]{32})(?:[*!][^/]*)?\/(.+)$/i;
	var ENGINES = [
		['DuckDuckGo', 'https://duckduckgo.com/?q=%s'],
		['Google', 'https://www.google.com/search?q=%s'],
		['Bing', 'https://www.bing.com/search?q=%s']
	];

	function parseHere() {
		var m = PROXY_PATH_RE.exec(location.pathname + location.search);
		return m ? { sid: m[1], dest: m[2] + location.hash } : null;
	}

	function resolveInput(raw, engine) {
		var input = String(raw || '').trim();
		if (!input) return null;
		if (/^https?:\/\//i.test(input)) return input;
		var looksLikeHost =
			!/\s/.test(input) &&
			(/^[\w-]+(\.[\w-]+)+(:\d+)?([/?#].*)?$/.test(input) || /^localhost(:\d+)?([/?#].*)?$/.test(input));
		if (looksLikeHost) return 'https://' + input;
		return engine.replace('%s', encodeURIComponent(input));
	}

	var CSS =
		':host{all:initial}' +
		'*{box-sizing:border-box;font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR",sans-serif}' +
		'.fab{position:fixed;left:0;top:0;width:44px;height:44px;border-radius:50%;border:0;padding:0;margin:0;' +
		'background:linear-gradient(135deg,#7c9cff,#b48cff);color:#10131c;font-size:20px;font-weight:700;line-height:1;cursor:grab;' +
		'box-shadow:0 4px 16px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.25);opacity:.9;transition:opacity .15s,transform .15s;' +
		'display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}' +
		'.fab:hover{opacity:1;transform:scale(1.06)}' +
		'.fab.drag{cursor:grabbing;transition:none;transform:scale(1.1)}' +
		'.panel{position:fixed;top:12px;left:50%;transform:translateX(-50%);width:min(560px,94vw);background:#161922;color:#eef0f6;' +
		'border:1px solid rgba(255,255,255,.12);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.55);padding:10px}' +
		'.panel[hidden]{display:none}' +
		'.row{display:flex;gap:6px;align-items:center}' +
		'.row+.row{margin-top:8px}' +
		'input[type=text]{flex:1;min-width:0;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#0d0f14;color:#eef0f6;padding:0 12px;font-size:14px;outline:none}' +
		'input[type=text]:focus{border-color:#7c9cff}' +
		'select{height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#0d0f14;color:#eef0f6;padding:0 8px;font-size:13px}' +
		'button.b{height:36px;min-width:36px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#1d2130;color:#eef0f6;font-size:15px;cursor:pointer}' +
		'button.b:hover{background:#262b3f}' +
		'button.go{background:linear-gradient(135deg,#7c9cff,#b48cff);border:0;color:#10131c;font-weight:700}';

	var host = document.createElement('div');
	host.setAttribute('style', 'all:initial;position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0');
	var root;
	try {
		root = host.attachShadow({ mode: 'open' });
	} catch (e) {
		root = host;
	}

	var style = document.createElement('style');
	style.textContent = CSS;
	root.appendChild(style);

	var fab = document.createElement('button');
	fab.className = 'fab';
	fab.type = 'button';
	fab.title = '주소 입력 (Alt+L) · 끌어서 이동';
	fab.textContent = '⌕';
	root.appendChild(fab);

	// 버튼부터 바로 붙인다. 아래 코드에서 문제가 생겨도 버튼은 보이게
	function attach() {
		var parent = document.documentElement;
		if (parent && host.parentNode !== parent) parent.appendChild(host);
	}
	attach();

	function el(tag, props, children) {
		var node = document.createElement(tag);
		for (var k in props || {}) {
			if (k === 'text') node.textContent = props[k];
			else node.setAttribute(k, props[k]);
		}
		for (var i = 0; i < (children || []).length; i++) node.appendChild(children[i]);
		return node;
	}
	function btn(act, title, text, extra) {
		return el('button', { class: 'b' + (extra ? ' ' + extra : ''), 'data-act': act, type: 'button', title: title, text: text });
	}
	var panel = el('div', { class: 'panel' }, [
		el('div', { class: 'row' }, [
			btn('home', '홈', '⌂'),
			btn('back', '뒤로', '←'),
			btn('forward', '앞으로', '→'),
			btn('reload', '새로고침', '↻'),
			el('input', { type: 'text', spellcheck: 'false', autocapitalize: 'off', placeholder: '검색어 또는 주소 입력' }),
			btn('go', '이동', '→', 'go')
		]),
		el('div', { class: 'row' }, [el('select')])
	]);
	panel.hidden = true;
	root.appendChild(panel);

	var input = panel.querySelector('input');
	var select = panel.querySelector('select');
	for (var i = 0; i < ENGINES.length; i++) {
		var opt = document.createElement('option');
		opt.value = ENGINES[i][1];
		opt.textContent = ENGINES[i][0];
		select.appendChild(opt);
	}

	function go() {
		var here = parseHere();
		var url = resolveInput(input.value, select.value);
		if (!url) return;
		if (!here) {
			location.href = '/';
			return;
		}
		location.href = '/' + here.sid + '/' + url;
	}

	function open() {
		var here = parseHere();
		input.value = here ? here.dest : '';
		panel.hidden = false;
		input.focus();
		input.select();
	}
	function close() {
		panel.hidden = true;
	}

	// ---- 버튼 위치: 오른쪽 위가 기본, 끌어서 옮기면 기억 ----
	var SIZE = 44;
	var MARGIN = 14;
	var POS_KEY = 'yoonseul_bar_pos';
	var pos = null;
	try {
		pos = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
	} catch (e) {}
	if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number') {
		pos = { x: window.innerWidth - SIZE - MARGIN, y: MARGIN };
	}
	function clampPos() {
		pos.x = Math.max(4, Math.min(window.innerWidth - SIZE - 4, pos.x));
		pos.y = Math.max(4, Math.min(window.innerHeight - SIZE - 4, pos.y));
	}
	function applyPos() {
		clampPos();
		fab.style.left = pos.x + 'px';
		fab.style.top = pos.y + 'px';
	}
	applyPos();
	window.addEventListener('resize', applyPos);

	var dragging = false;
	var moved = false;
	var startX = 0;
	var startY = 0;
	var baseX = 0;
	var baseY = 0;
	fab.addEventListener('pointerdown', function (e) {
		if (e.button !== undefined && e.button !== 0) return;
		dragging = true;
		moved = false;
		startX = e.clientX;
		startY = e.clientY;
		baseX = pos.x;
		baseY = pos.y;
		try {
			fab.setPointerCapture(e.pointerId);
		} catch (err) {}
		e.preventDefault();
	});
	fab.addEventListener('pointermove', function (e) {
		if (!dragging) return;
		var dx = e.clientX - startX;
		var dy = e.clientY - startY;
		if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
		moved = true;
		fab.className = 'fab drag';
		pos.x = baseX + dx;
		pos.y = baseY + dy;
		applyPos();
	});
	function endDrag(e) {
		if (!dragging) return;
		dragging = false;
		fab.className = 'fab';
		try {
			fab.releasePointerCapture(e.pointerId);
		} catch (err) {}
		if (moved) {
			try {
				localStorage.setItem(POS_KEY, JSON.stringify(pos));
			} catch (err) {}
		} else {
			panel.hidden ? open() : close();
		}
	}
	fab.addEventListener('pointerup', endDrag);
	fab.addEventListener('pointercancel', endDrag);
	panel.addEventListener('click', function (e) {
		var t = e.target;
		var act = t && t.getAttribute && t.getAttribute('data-act');
		if (act === 'go') go();
		else if (act === 'home') location.href = '/';
		else if (act === 'back') history.back();
		else if (act === 'forward') history.forward();
		else if (act === 'reload') location.reload();
	});
	input.addEventListener('keydown', function (e) {
		e.stopPropagation();
		if (e.key === 'Enter') go();
		if (e.key === 'Escape') close();
	});
	// 입력 중 키가 사이트(YouTube 단축키 등)로 새지 않게 막는다
	input.addEventListener('keyup', function (e) {
		e.stopPropagation();
	});
	input.addEventListener('keypress', function (e) {
		e.stopPropagation();
	});
	window.addEventListener(
		'keydown',
		function (e) {
			if (e.altKey && (e.key === 'l' || e.key === 'L')) {
				e.preventDefault();
				panel.hidden ? open() : close();
			} else if (e.key === 'Escape' && !panel.hidden) {
				close();
			}
		},
		true
	);

	// 사이트가 화면을 다시 그리면서 팝업이 사라지면 다시 붙인다
	setInterval(attach, 2000);
})();
