(function(SCRIPT){

if (!document.head.querySelector('#ms_mplay')) Apps.E(`<style id='ms_mplay'>
	.lyric { margin:8px; line-height:180%; }
	.lyric .category { color:SkyBlue; }
	.lyric .hint { color:silver; }
`).join(document.head)

class MediaShot
{
	static loadConfig (cfg)
	{	// [起始時間, [...[間隔時間,..."畫面元件"]]]
		let r = document.createElement("div");
		r.dataset.ts = cfg.shift();

		function af (e, d) {
			if (d.startsWith("html:"))
				e.innerHTML=d.substr(5);
			else
			if (d.startsWith("text:"))
				e.textContent=d.substr(5);
			else
				console.log(d);
			return e;
		}

		for (let s of cfg) {
			if (Array.isArray(s)) {
				let f = document.createElement("div");
				f.dataset.dur = s.shift();
				s.reduce(af,f)
				r.appendChild(f);
			} else af(r,s);
		}
		return r;
	}
	constructor (e) { // e: <[data-ts=開始時間(+:循環播放)] ...<[data-dur=長度]>>
		// 時間段落物件 {{{
		this.E = e;
		this.S = Array.from(e.querySelectorAll('[data-dur]'));
		this.S.forEach((m)=>{
			if (m.dataset.image)
				m.style.background = `url('${m.dataset.image}') no-repeat 50% 50%/contain`;
		});
		this.Dur = undefined;
		this.TS = e.dataset.ts;
		if (this.TS.endsWith('+')) {
			this.TS = this.TS.substring(0, this.TS.length - 1);
			this.Dur = this.S.reduce((r,e)=>r + parseFloat(e.dataset.dur), 0);
		}
		this.TS = parseFloat(this.TS);
		this.lts = -1;
	}	// }}}
	tick (ts) { // ts: timestamp in seconds
		// 時間事件 {{{
		let cur = undefined, t = ts;
		t -= this.TS;
		if (t >= 0) {
			if (this.Dur) t %= this.Dur;
			cur = this.S.find( (e) => (
				e.dataset.dur <= 0 && (t - ts + this.lts) <= 0
			) || (
				(t -= parseFloat(e.dataset.dur)) <= 0
			));
		}
		if (cur) {
			this.E.classList.remove('hide');
			Array.from(this.E.querySelectorAll('[data-dur]'))
				.forEach((e) => e.classList[e===cur ? 'remove' : 'add']('hide'));
		} else this.E.classList.add('hide');
		this.lts = ts;
		if (cur && cur.dataset.dur <= 0) return "pause";
	}	// }}}
}

class MediaItem
{
	static loadConfig (cfg)
	{	// [ 媒體URL, ...MediaShot] 
		let r=document.createElement("div");
		if (!Array.isArray(cfg)) cfg=[cfg];
		r.dataset.media=cfg.shift();
		for (let s of cfg)
			r.appendChild(MediaShot.loadConfig(s));
		return r;
	}
	static createDOM (s) { // s:HTML 腳本
		// 根據 HTML 建立元件 {{{
		const C=document.createElement("div");
		C.innerHTML=s;
		return C.firstChild;
	}	// }}}
	static create (e) { // e:<[data-media=網址] ...(MediaShot)>
		// 建立 ImageItem/AudioItem/VidoeItem 媒體管理物件 {{{
		let url=e.dataset.media;
		if (e.parentNode) e.parentNode.removeChild(e);

		if (url.startsWith('https://www.youtube.com/watch?')) {
			url=url.substring(30).split('&').reduce(
				(r, v) => {
					v = /([^=]+)=(.*)/.exec(v);
					if (v) r[v[1]]=v[2];
					return r;
				}, {}
			);
			return new YouTubeItem(e,url.v);
		}
		const ext=(/.*\.([^\.]+)(\?.*)?/.exec(url)||[null,''])[1].toLowerCase();
		switch ({jpg:"I", jpeg:"I", png:"I", gif:"I", svg:"I", mp4:"V", mp3:"A"}[ext]) {
		case "I": return new ImageItem(e,url);
		case "A": return new AudioItem(e,url);
		case "V": return new VideoItem(e,url);
		}
	}	// }}}
	constructor (e) { // e:建立媒體元件
		// 管理時間段落物件 {{{
		this.E = e;
		e.classList.add('MediaItem');
		this.Shots = Array.from(e.querySelectorAll('[data-ts]')).map((e)=>new MediaShot(e));
		this.LastTick=-1;
	}	// }}}
	tick () {}
	getMediaURL () {
		if (this.rbase){
			return (
				(rb,u)=>u.indexOf('://')>0 ? u : (rb[0] + (u.startsWith('/') ? '' : rb[1]) + u)
			)(JSON.parse(this.rbase),this.E.dataset.media);
		} else return this.E.dataset.media;
	}
	async play (ctrl) {}
	async pause () {}
}

class AudioItem extends MediaItem {
	tick () {
		// {{{
		const ts = this.A ? this.A.currentTime : 0;
		if (ts === this.LastTick || (ts > 0 && this.A.paused)) return;
		this.Shots.forEach((s) => {
			const cmd = s.tick(ts);
			if (cmd && this[cmd]) this[cmd]();
		});
		this.LastTick = ts;
	}	// }}}
	async play (ctrl) {
		// {{{
		const CE=`<audio controls><source type="audio/mp3" src="${this.E.dataset.media}"/>Not supported: &lt;audio&gt;</audio>`;
		this.A = MediaItem.createDOM(CE);
		this.E.appendChild(this.A);
		ctrl.appendChild(this.A);
		//this.A.play();
	}	// }}}
	async pause (on) { this.A[on ? 'play' : on===false ? 'pause' : this.A.paused ? "play" : "pause"](); }
}

class VideoItem extends MediaItem {
	tick () {
		// {{{
		const ts = this.V ? this.V.currentTime : 0;
		if (ts <= this.LastTick || (ts > 0 && this.V.paused)){
			if (ts <= this.LastTick) this.LastTick=ts;
			return;
		}
		this.Shots.forEach((s) => {
			const cmd = s.tick(ts);
			if (cmd && this[cmd]) this[cmd]();
		});
		this.LastTick = ts;
	}	// }}}
	async play (ctrl) {
		// {{{
		ctrl.innerHTML = "<span style='flex:1 1 auto;'></span><span data-h='m:pause'>⏯️</span>";
		const CE = `<video width="100%" height="100%" controls>
<source type="video/mp4" src="${this.E.dataset.media}"/>
Not supported: &lt;video&gt;
</video>`;
		this.V = MediaItem.createDOM(CE);
		this.V.addEventListener('loadedmetadata', () => {
			const [vw,vh] = [this.V.videoWidth,this.V.videoHeight];
			const cr = this.E.parentNode.getBoundingClientRect();
			const gr = [1,1,1,1];
			if (vw*cr.height > vh*cr.width) {
				gr[0] = cr.width;
				gr[1] = Math.floor(cr.width/vw*vh);
			} else {
				gr[0] = Math.floor(cr.height/vh*vw);
				gr[1] = cr.height;
			}
			gr[2] = Math.floor((cr.width-gr[0])/2);
			gr[3] = Math.floor((cr.height-gr[1])/2);
			['width','height','left','top'].forEach((n,i) => (this.E.style[n] = gr[i]+'px'));
		});
		this.E.appendChild(this.V);
		//this.V.play();
	}	// }}}
	async pause (on) { this.V[on ? 'play' : on===false ? 'pause' : this.A.paused ? "play" : "pause"](); }
}

class ImageItem extends MediaItem {
	constructor (e) { 
		// 影像播放物件 {{{
		super(e);
		this.I = ((ee) => {
			ee.classList.add('fill', 'col');
			e.appendChild(ee);
			return ee;
		})(document.createElement("div"));
	}	// }}}
	async play (ctrl) {
		// {{{
		//this.E.style.width = this.E.style.height = '100%';
		const img = new Image();
		img.addEventListener('load',() => {
			this.Size = [img.width,img.height];
			this.scale('Contain');
		});
		img.src = this.getMediaURL();
		this.I.style.background = `url("${img.src}") no-repeat 50% 50%/contain`;

		ctrl.innerHTML=`<select data-h='m:scale'>
	<option value='-'>Scale</option>
	<option value='Contain'>Contain</option>
	<option value='Cover'>Cover</option>
</select>
<input data-h='m:scale' style='flex:1 1 auto' value='1' type='range' min='0.5' max='2' step='0.1'></input>`;
		this.Since=(new Date()).getTime();
	}	// }}}
	tick () {
		// {{{
		const ts = ((new Date()).getTime()-this.Since)/1000;
		if (ts <= this.LastTick) return;
		this.Shots.forEach((s) => s.tick(ts));
		this.LastTick = ts;
	}	// }}}
	scale (v) {
		// {{{
		this.E.style.width = this.E.style.height = '100%';
		const CSize = ((cr) => [
			Math.floor(cr.width),
			Math.floor(cr.height)
		])(this.E.parentNode.getBoundingClientRect());

		if (v instanceof Event)
			v = v.target;
		if (v instanceof Element) {
			const VVALUE = v.value;
			if (v.tagName === 'SELECT')
				v.value = '-';
			v = VVALUE;
		}
		if ('string' === typeof(v)) {
			switch (v) {
			case 'Cover':
				((cw,ch,iw,ih) => {
					v = iw*ch < ih*cw ? 1 : ch*iw/ih/cw;
				})(...CSize, ...this.Size);
				break;
			case 'Contain':
				((cw,ch, iw, ih) => {
					v = iw*ch > ih*cw ? 1 : ch*iw/ih/cw;
				})(...CSize, ...this.Size);
				break;
			default:
				v = parseFloat(v);
				if (!v) return;
			}
		}
		const [w,h,p] = [
			Math.floor(100 * v),
			Math.floor(100 * v * this.Size[1] * CSize[0] / this.Size[0] / CSize[1]),
			this.E.parentNode ];
		[['width',w+'%'],
		 ['left',w<100 ? Math.floor((100-w)/2)+'%' : 0],
		 ['height',h+'%'],
		 ['top',h<100 ? Math.floor((100-h)/2)+'%' : 0]
		].forEach((v)=>(this.E.style[v[0]]=v[1]));
		if (w>100) p.scrollLeft=Math.floor((p.scrollWidth-CSize[0])/2);
		if (h>100) p.scrollTop=Math.floor((p.scrollHeight-CSize[1])/2);
		return v;
	}	// }}}
}

let YouTubeLoader=undefined;
class YouTubeItem extends MediaItem {
	constructor (e, id) {
		// {{{
		super(e);
		e.appendChild(MediaItem.createDOM(`<div id="YTPlayer" class="fill">`));
		if (!YouTubeLoader)
			YouTubeLoader = new Promise((or,oe)=>{
				window.onYouTubeIframeAPIReady = () => or(YT);
				window.Apps.loadScript('https://www.youtube.com/iframe_api');
			});
		this.Player = undefined;
		this.VideoID = id;
	}	// }}}
	tick ()
	{	// {{{
		if (!this.Player.getCurrentTime) return;
		const ts = this.Player.getCurrentTime();
		if (ts <= this.LastTick || (ts > 0 && 1 !== this.Player.getPlayerState())) {
			if (ts < this.LastTick) this.LastTick=ts;
			return;
		}
		this.Shots.forEach((s) => {
			const cmd = s.tick(ts);
			if(cmd && this[cmd]) this[cmd]();
		});
		this.LastTick = ts;
	}	// }}}
	async play (ctrl) {
		// {{{
		ctrl.innerHTML = "<span style='flex:1 1 auto;'></span><span data-h='m:pause'>⏯️</span>";
		this.Player = new (await YouTubeLoader).Player('YTPlayer', {
			videoId: this.VideoID,
			playerVars: {
				'controls': 1, // Show player controls
				'rel': 0,      // Disable related videos at end
				'modestbranding': 1 // Less intrusive branding
			},
			events: {
				'onReady': () => { // onPlayerReady,
					this.Player.playVideo();
				},
				'onStateChange': () => { // onPlayerStateChange
				}
			}
		});
	}	// }}}
	async pause (on) { this.Player[
		on ? "playVideo" :
		on===false ? "pauseVideo" :
		1===this.Player.getPlayerState() ? "pauseVideo" : "playVideo"
	](); }
}

class MediaList {
	static loadConfig (cfg)
	{	// [ ...MediaItem ] 
		let r=document.createElement("div");
		for (let i of Array.isArray(cfg) ? cfg : decodeURIComponent(cfg).split(';').filter((v)=>v))
		{
			let ne=MediaItem.loadConfig(i);
			r.appendChild(ne);
		}
		return r;
	}
	constructor (e, rb)
	{ // {{{
		this.E = e;
		// 建立播放清單
		let list = Array.from(e.querySelectorAll('[data-media]')).map((m) => MediaItem.create(m));
		list.forEach((e)=>e.rbase=rb);

		// 建立播放界面
		e.innerHTML=`<div class='fill' style='position:relative'>
<div data-uid='canvas' class='fill' style='position:absolute;overflow:auto;'></div>
<div data-uid='control' style='position:absolute;left:5%;top:0;width:90%;padding:2px 4px;opacity:0;background-color:rgba(255,255,255,0.7)'>
	<div style='text-align:right;'>
		<span>
			<span data-h='prev'> &lt;&lt; </span>
			<output data-uid='pager' type='number'></output>
			<span data-h='next'> &gt;&gt; </span>
		</span>
	</div>
	<div data-uid='mctrl' class='row'>
	</div>
</div>
</div>`;

		this.PlayList = list;
		this.Current = 0;

		((C) => {
			C.addEventListener('mouseover', (evt) => C.style.opacity='1');
			C.addEventListener('mouseout', (evt) => C.style.opacity='0');
			C.addEventListener("click", (evt) => {
				evt.stopPropagation();
				evt.preventDefault();
				for (let e=evt.target; e!==C; e=e.parentNode) if (e.dataset.h) {
					const h = e.dataset.h.split(":");
					switch (h[0]) {
					case 'next': this.Current='+1'; break;
					case 'prev': this.Current='-1'; break;
					case 'm': this.PlayList[this.Current][h[1]](evt); break;
					}
					return;
				}
			});
		})(this.E.querySelector('[data-uid="control"]'));
	}	// }}}
	tick (on) {
		if (this.CurrentMedia) this.CurrentMedia[on ? "tick" : "pause"](on);
	}
	set Current (v) {
		// {{{
		const [C, P, MC] = ['canvas', 'pager', 'mctrl'].map(
			(k) =>
			this.E.querySelector('[data-uid="'+k+'"]')
		);
		this.CurrentMedia = undefined;
		let cur = this.Current;
		if ('string' === typeof(v))
			cur = Math.floor(
				({
					'+':(a,b)=>a+b,
					'-':(a,b)=>a-b,
					'*':(a,b)=>a*b,
					'/':(a,b)=>a/b
				}[v[0]]||(() => parseFloat(v)))
				(cur, parseFloat(v.substring(1)))
			);
		else if ('number' === typeof(v)) cur = Math.floor(v);

		if (this.PlayList.length > 0)
			((PL, cur) => {
				cur = (cur+PL.length)%PL.length;
				while (C.firstChild) C.removeChild(C.firstChild);
				C.appendChild(PL[cur].E);
				while (MC.firstChild) MC.removeChild(MC.firstChild);
				(this.CurrentMedia=PL[cur]).play(MC);
				P.value=cur+1;
			})(this.PlayList, cur);
	}	// }}}
	get Current () { return this.E.querySelector('[data-uid="pager"]').value-1; }
}

SCRIPT.value=async function (slide, elem, data) {
	if (elem.classList.contains('resolved')) return;
	elem.classList.add('fill','resolved');
	if (!data || data==='&this') data=elem;
	if (data instanceof Element) {
		let D = Apps.Ns.resolve('data',data);
		try {
			data = await D.get();
		} catch(x) { console.log("ERROR",x); }
	}
	if (data) {
		while(elem.firstChild) elem.removeChild(elem.firstChild);
		elem.appendChild(MediaList.loadConfig(data));
	}
	const ML = new MediaList(elem, rbase);
	window.Apps.E(elem).trace('section').tick = (v) => ML.tick(v);
};

SCRIPT.value = class extends Apps.mod_template
{
	constructor (slide) {
		super(slide);
		console.log("Constructor");
	}	// constructor

	async init (elem) {
		if (elem.classList.contains('mod_mplay')) return;
		elem.classList.add('mod_mplay');

		const ME=elem.querySelector('audio') || elem.querySelector('video');
		const SE=elem.querySelector('pre[data-music-style]');
		if (SE)
			((r)=>{
				if (r.cs) r.p.appendChild(r.cs); delete r.cs;
				r.p.dataset.musicStyle=SE.dataset.musicStyle;
				const P=SE.parentNode; P.insertBefore(r.p,SE); P.removeChild(SE);
				let ea=[];
				for (let e=r.p.firstChild; e; e=e.nextSibling) ea.push(e);
				for (let i=ea.length-2; i>=0; i--)
					ea[i].dataset.et =
						ea[i+1].dataset.bt != ea[i].dataset.bt ?
						ea[i+1].dataset.bt : ea[i+1].dataset.et;
			})(
				SE.innerHTML.split('\n')
				.map((l)=>l.trim())
				.filter((l)=>l)
				.reduce((r,l)=>{
					let m=/\[\s*([^@]*)\s*(@\s*(.*)\s*)?\]/.exec(l);
					if (m) {
						if (m[2] && m[3]) r.lts=parseFloat(m[3]);
						if (r.cs) r.p.appendChild(r.cs);
						r.cs = document.createElement('div');
						r.cs.classList.add("lyric");
						r.cs.dataset.bt = r.lts;
						if (m[1]) {
							r.cs.dataset.func = m[1];
							r.cs.innerHTML += `<h4 class='category'>${m[1]}</h4>`;
						}
					} else
						r.cs.innerHTML += (/\s*\(.*\)\s*/.exec(l))
							? `<div class='hint'>${l}</div>`
							: `<div>${l}</div>`
					return r;
				},{"p":document.createElement("div"),"lts":0})
			); // convert lyric text to DOM
		let last=-1;
		let timer = setInterval(()=>{
			let ts=ME.currentTime;
			if (ts>last) {
				Array.from(elem.querySelectorAll('[data-bt]')).forEach((e)=>{
					let f = 'add';
					if (e.dataset.bt==-1) e.dataset.bt=ME.duration;
					if (ts >= e.dataset.bt) {
						f = 'remove';
						if (e.dataset.et) {
							if (e.dataset.et==-1) e.dataset.et=ME.duration;
							if (ts >= e.dataset.et) f = 'add';
						}
					}
					e.classList[f]('hide');
				});
			}
			last=ts;
		},500);
	}	// init

};

})(document.currentScript);
