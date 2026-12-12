import { sides } from "@/sides/registry";
import { projects } from "@/lib/projects";

/**
 * Tiny inline script that runs before first paint and sets <html data-side>
 * from the URL, so a static page never flashes the wrong theme.
 * Kept in sync on client navigation by <SideProvider>.
 */
export function themeBootScript(): string {
  const routes = Object.fromEntries(sides.map((s) => [s.route, s.id]));
  const projectSides = Object.fromEntries(projects.map((p) => [p.slug, p.sides[0] ?? "profile"]));
  const ids = sides.map((s) => s.id);
  return `(function(){try{
var r=${JSON.stringify(routes)},ps=${JSON.stringify(projectSides)},ids=${JSON.stringify(ids)};
var p=location.pathname.replace(/\\/$/,"")||"/",s="hub";
if(r[p])s=r[p];else if(p==="/profile")s="profile";
else if(p.indexOf("/projects/")===0){var f=new URLSearchParams(location.search).get("from");s=ids.indexOf(f)>-1?f:(ps[p.slice(10)]||"profile");}
document.documentElement.setAttribute("data-side",s);
document.documentElement.classList.add("js");
var m=null;try{m=localStorage.getItem("ib:profile-theme");}catch(e){}
if(m!=="light"&&m!=="dark")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.setAttribute("data-mode",m);
}catch(e){}})();`;
}
