(function(SCRIPT){

if (!document.head.querySelector('#ms_mplay')) Apps.E(`<style id='ms_mplay'>
	.mod_mplay { position:relative;overflow:hidden; }
	.mod_mplay audio { position:absolute;bottom:0;width:100%; }
	.mod_mplay [data-type] { position:absolute;left:0;top:0;width:100%;height:100%; }
	[data-type="lyric"] { margin:8px; line-height:180%; }
	[data-type="lyric"] .category { color:SkyBlue; }
	[data-type="lyric"] .hint { color:silver; }
`).join(document.head)

class MediaPlayback
{
	constructor (elem, url, slide) {
		this.LastTS = -1;
		this.Duration = -1;
		this.E = elem;
		if (!elem.classList.contains('mod_mplay')) {
			elem.classList.add('mod_mplay');
			this.prepareLyric(elem);
			this.prepareLoop(elem);
		}
		this.MUrl = url;
		this.E.appendChild(slide.getMediaPlayer(this));
		this.sync(0);
	}
	on_timeupdate (ME) {
		if (this.Duration<0) {
			console.log("DUR:",ME.duration);
			this.Duration = ME.duration;
			Array.from(this.E.querySelectorAll("[data-bt]"))
			.forEach((e)=>{
				if (e.dataset.bt==='$') e.dataset.bt=this.Duration;
				if (e.dataset.et==='$') e.dataset.et=this.Duration;
			})
		}
		const ts = ME.currentTime;
		if (ts > this.LastTS)
			this.sync(ts);
		this.LastTS = ts;
	}
	on_ended (ME) {
  		console.log('Audio finished playing.');
	}
	prepareLyric (elem) {
		// 歌詞元件轉換
		const le = elem.querySelector('pre[data-type="lyric"]');
		if (!le) return;
		// 轉換歌詞元件
		let R = le.innerHTML.split('\n')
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
		},{
			"p":document.createElement("div"),
			"lts":0
		});
		if (R.cs) R.p.appendChild(R.cs); delete R.cs;
		R = R.p;

		// 轉移 dataset
		for (const a of le.attributes)
				if (a.name.startsWith('data'))
					R.setAttribute(a.name,a.value);

		// 置換歌詞區段元件
		((P)=>{
			// 修補歌詞區段起始與結束時間
			let ea=[];
			for (let e=R.firstChild; e; e=e.nextSibling) ea.push(e);
				for (let i=ea.length-2; i>=0; i--)
					ea[i].dataset.et =
						ea[i+1].dataset.bt != ea[i].dataset.bt ?
						ea[i+1].dataset.bt : ea[i+1].dataset.et;
			P.insertBefore(R,le);
			P.removeChild(le);
		})(le.parentNode);
	}
	prepareLoop (elem) {
		const pe = elem.querySelector('[data-type="loop"]');
		if(!pe) return;
		const dur = parseFloat(pe.dataset.dur || 8);
		let cs = 0;
		for (let e=pe.firstChild; e; e=e.nextSibling) if (e.nodeType===1) {
			if (!e.dataset.bt) e.dataset.bt = cs;
			if (!e.dataset.et) e.dataset.et = parseFloat(e.dataset.bt) + dur;
			cs = e.dataset.et;
		}
		pe.dataset.cycle = cs;
	}
	sync (ts) {
		if (ts===undefined || this.Updating) return;
		this.Updating=true;
		Array.from(this.E.querySelectorAll('[data-bt]')).forEach((e)=>{
			let f = 'add',
				t = e.parentNode.dataset.cycle ?
					ts%parseFloat(e.parentNode.dataset.cycle) : ts ;
			if (t >= e.dataset.bt)
				f = (e.dataset.et && t >= e.dataset.et) ? 'add' : 'remove';
			e.classList[f]('hide');
		});
		this.Updating=false;
	}
}

SCRIPT.value = class extends Apps.mod_template
{
	constructor (slide) {
		super(slide);
	}	// constructor

	mediaCommand(elem, cmd, ...args) {
		const me = elem.querySelector('audio') || elem.querySelector('video');
		me[cmd](args);
	}

	getMediaTag (elem) {
		elem = Apps.E(elem).trace('.mod_mplay');
		return elem.querySelector('audio') || elem.querySelector('video');
	}
	play (elem,...args) { this.getMediaTag(elem).play(); }
	pause (elem,...args) { this.getMediaTag(elem).pause(); }

	async init (elem, ...args) {
		new MediaPlayback(elem, args.join(':'), this.Slide)
	}	// init

};

})(document.currentScript);
