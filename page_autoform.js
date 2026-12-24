(function(SCRIPT){

function getInput (elem, qs) {
	if ('string'===typeof(qs)) {
		qs = qs.startsWith('#') ?
			document.getElementById(qs.substr(1)) :
			elem.querySelector(qs) ;
		if ((qs.dataset.xl || qs.dataset.x || "").startsWith('data:'))
			await this.Slide.call_module(doc);
	}
	return qs.innerHTML;
}

SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
	}
	async __init__ (elem) {
	}
	async init (elem, doc) {
		if (elem.classList.contains('mod_autoform')) return;
		elem.classList.add('mod_autoform');

		if ('string'===typeof(doc)) {
			doc = doc.startsWith('#') ?
				document.getElementById(doc.substr(1)) :
				elem.querySelector(doc) ;
			if ((doc.dataset.xl || doc.dataset.x || "").startsWith('data:'))
				await this.Slide.call_module(doc);
			if (doc.innerHTML) {
				doc.classList.add('hide');
				doc = await this.Slide.call_module(doc,"data","decode");
			} else doc = {};
		}
		Apps.E(elem).put(doc);
	}
};

})(document.currentScript);
