// Claude OS · js/themes.js · System: themes.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- themes ----------
const PRESETS=[['Sunset','Dusk','#e0673a','light'],['Midnight','Night','#8a5cf6','dark'],['Meadow','Meadow','#1f9d6e','light'],['Ocean','Tide','#2f7ae5','auto'],['Dune','Desert','#c88a12','light'],['Northern lights','Aurora','#1f9d6e','dark'],['Rose','Dusk','#d6416b','dark'],['Slate','Night','#2f7ae5','dark']];
function applyAnim(){document.documentElement.classList.toggle('anim',!!settings.anim&&!document.documentElement.classList.contains('rm'))}
