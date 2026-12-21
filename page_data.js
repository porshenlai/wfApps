(function(SCRIPT){

SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}
	async init (elem, doc) {
		if (elem.Loading)
			await elem.Loading;
		if (elem.classList.contains('mod_data')) return;
		let or=()=>0,oe=()=>0;
		elem.Loading = new Promise(function(_or_,_oe_){ or=_or_; oe=_oe_; });
		doc = await Apps.D({}).fetch(doc);
		elem.innerHTML = JSON.stringify(doc);
		elem.classList.add('mod_data','hide');
		delete elem.Loading ;
		or();
	}
};

})(document.currentScript);
