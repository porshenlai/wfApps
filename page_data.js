(function(SCRIPT){

SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}
	async init (elem, type, url) {
		if (elem.Loading)
			await elem.Loading;
		if (elem.classList.contains('mod_data')) return;

		if (type) elem.dataset.type=type;
		if (url) {
			let or=()=>0,oe=()=>0;
			elem.Loading = new Promise(function(_or_,_oe_){ or=_or_; oe=_oe_; });
			doc = await Apps.D({}).fetch(url);
			elem.innerHTML = JSON.stringify(doc);
			elem.classList.add('mod_data');
			delete elem.Loading ;
			or();
		}
	}
};

})(document.currentScript);
