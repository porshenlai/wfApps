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

		console.log(await this.__getInput__(elem,doc));

		Apps.E(elem).put(await this.__getInput__(elem, doc));
	}
};

})(document.currentScript);
