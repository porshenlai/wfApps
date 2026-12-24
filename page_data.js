(function(SCRIPT){

function getCSValue (s) {
	s = s.trim();
	if (s[0]==='"' || s[1]==="'") {
	}
	return [v,s];
}


SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}

	decode_csv (s, sep=',') {
		let doc=[], row=[];
		while (s) {
			let j=s.indexOf(sep), i=s.indexOf('\n'), x;
			if (j<0) j=s.length;
			if (i<0) i=s.length;
			x = i<j ? i : j;
			row.push(s.substr(0,x).trim());
			s = s.substr(x+1);
			if (i<j) {
				doc.push(row);
				row = [];
			}
		}
		return doc;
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
