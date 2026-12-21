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
			doc = (doc.startsWith('/') ? document.body : elem).querySelector(doc);
			doc.classList.add('hide');
			doc = JSON.parse(doc.value || doc.innerHTML);
		}
		Apps.E(elem).put(doc);
	}
};

})(document.currentScript);
