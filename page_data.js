(function(SCRIPT){

function findAny (s, sep=',\n') {
	let min = s.length, c;
	for (let p of sep) {
		c = s.indexOf(p);
		if (c>=0 && c<min) min = c;
	}
	return min;
}
function getValue (s) {
	let v = '', k = undefined;
	s = s.trim();
	if (s[0]==='"' || s[0]==="'") {
		let c = 1+findAny(s.substr(1), s[0]);
		v = s.substr(1, c-1);
		s = s.substr(c+1);
		c = findAny(s, ',\t\n');
		k = s[c];
		s = s.substr(c+1);
	} else {
		let c = findAny(s, ',\t\n');
		v = s.substr(0, c).trim();
		k = s[c];
		s = s.substr(c+1);
	}
	return [v,s,(k||'\n')==='\n'];
}


SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}

	decode_csv (s) {
		let doc=[], row=[], v,k;
		while (s) {
			[v,s,k] = getValue(s);
			row.push(v);
			if (k) {
				doc.push(row);
				row=[];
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
