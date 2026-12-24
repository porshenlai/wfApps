(function(SCRIPT){

SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}

	decode_csv (s, sep=',') {
		return [[1,2,3],["A","B","C"]];
	}

	async decode (elem) {
		switch (elem.dataset.type) {
		case 'csv': return this.decode_csv(elem.innerHTML, ',');
		case 'tsv': return this.decode_csv(elem.innerHTML, ',');
		case 'json':
		default:
			try { return JSON.parse(elem.innerHTML); } catch(x) { return elem.innerHTML; }
		}
	}

	async init (elem, url, reqbody) {
		if (elem.Loading)
			await elem.Loading;
		if (elem.classList.contains('mod_data')) return;

		if (url) {
			let or=()=>0,oe=()=>0;
			elem.Loading = new Promise(function(_or_,_oe_){ or=_or_; oe=_oe_; });
			const response = await fetch(url, {
				"method": reqbody ? "POST" : "GET",
				"headers": { "Content-Type": "application/json" },
				"body": "string"===typeof(reqbody) ? reqbody : JSON.stringify(reqbody)
			});
			if (response.ok) {
				elem.innerHTML = await response.text();
				elem.classList.add('mod_data');
			}
			delete elem.Loading ;
			or(elem.innerHTML);
		}
	}
};

})(document.currentScript);
