// Inline in <head> (layout.tsx): sets data-theme before first paint. Its key and query match
// theme.ts, which takes over once React loads. Kept apart so the server layout can import it.
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t})()`
