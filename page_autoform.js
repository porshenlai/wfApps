(function(SCRIPT){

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
			const mn = doc.dataset.xl || doc.dataset.x;
			if (mn.startsWith('data:')) {
				await this.Slide.call_module(doc);
				doc = JSON.parse(doc.innerHTML);
			}else doc = {};
		}
		Apps.E(elem).put(doc);
	}
};

})(document.currentScript);
