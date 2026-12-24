(function(SCRIPT){

// https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js

SCRIPT.value=class extends Apps.mod_template {
	constructor (slide) {
		super(slide);
		this.mermaid = undefined;
	}
	async __init__ (elem) {
		if (this.mermaid) return;
		if (!window.mermaid)
			await Apps.loadScript(Apps.JSPrefix+'js/mermaid.min.js');
		window.mermaid.initialize({
			startOnLoad: false,
			themeCSS: '.nodeLabel { white-space: nowrap !important; }',
		 	theme: 'default'
		});
		this.mermaid = window.mermaid;
	}
	async init (elem, qs) {
		if (elem.classList.contains('mod_mermaid')) return;
		elem.classList.add('mod_mermaid');
		let code = await this.__getInput__(elem, qs);
		elem.innerHTML='<span>Rendering ...</span>';
		try {
			code=code.replaceAll('&gt;','>');
			elem.innerHTML=(await this.mermaid.render('graphDiv_'+(new Date()).getTime().toString(36), code)).svg;

			const svg = elem.querySelector('svg');
			if (svg && svg.style.maxWidth) svg.style.maxWidth='';
		} catch(x) { console.log(x); }
	}
};

})(document.currentScript);
