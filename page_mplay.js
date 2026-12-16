(function(SCRIPT){

if (!document.head.querySelector('#ms_mplay')) Apps.E(`<style id='ms_mplay'>
	[data-type="lyric"] { margin:8px; line-height:180%; }
	[data-type="lyric"] .category { color:SkyBlue; }
	[data-type="lyric"] .hint { color:silver; }
`).join(document.head)

class MediaPlayback
{
	constructor (elem) {
		this.E = elem;
		this.LE = this.prepareLyric(elem)
		this.ME = elem.querySelector('audio') || elem.querySelector('video');
		this.register();
		this.sync(0);
	}
	register () {	
		this.LastTS = -1;
		this.Duration = -1;

		if (this.ME.classList.contains("listening")) return;
		this.ME.classList.add("listening")

		this.ME.addEventListener('timeupdate', ()=>{
			if (this.Duration<0) {
				this.Duration = this.ME.duration;
				Array.from(this.E.querySelectorAll("[data-bt]"))
				.forEach((e)=>{
					if (e.dataset.bt<0) e.dataset.bt=this.Duration;
					if (e.dataset.et<0) e.dataset.et=this.Duration;
				})
			}
			const ts = this.ME.currentTime;
			if (ts > this.LastTS)
				this.sync(ts);
			this.LastTS = ts;
		});
		this.ME.addEventListener('ended', () => {
  			console.log('Audio finished playing.');
		});
	}
	prepareLyric (elem) {
		// 歌詞元件轉換
		const le = elem.querySelector('[data-type="lyric"]');
		if (le.tagName==='PRE') {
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
			return ((P)=>{
				// 修補歌詞區段起始與結束時間
				let ea=[];
				for (let e=R.firstChild; e; e=e.nextSibling) ea.push(e);
					for (let i=ea.length-2; i>=0; i--)
						ea[i].dataset.et =
							ea[i+1].dataset.bt != ea[i].dataset.bt ?
							ea[i+1].dataset.bt : ea[i+1].dataset.et;

				P.insertBefore(R,le);
				P.removeChild(le);
				return R;
			})(le.parentNode);
		} else return le;
	}
	sync (ts) {
		if (ts===undefined || this.Updating) return;
		this.Updating=true;
		Array.from(this.E.querySelectorAll('[data-bt]')).forEach((e)=>{
			let f = 'add';
			if (e.dataset.bt==-1) e.dataset.bt=this.ME.duration;
			if (ts >= e.dataset.bt) {
				f = 'remove';
				if (e.dataset.et) {
					if (e.dataset.et==-1) e.dataset.et=this.ME.duration;
					if (ts >= e.dataset.et) f = 'add';
				}
			}
			e.classList[f]('hide');
		});
		this.Updating=false;
	}
}

SCRIPT.value = class extends Apps.mod_template
{
	constructor (slide) {
		super(slide);
		console.log("Constructor");
	}	// constructor

	async init (elem) {
		if (elem.classList.contains('mod_mplay')) return;
		elem.classList.add('mod_mplay');
		const MP = new MediaPlayback(elem);
	}	// init

};

})(document.currentScript);
