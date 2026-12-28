// Run in the browser console (F12) on a dashboard page you are signed in to.
// Saves the page's STRUCTURE only (menus, buttons, form fields, table columns) as a JSON file.
// It reads no field values, table rows, cookies or tokens, and sends nothing anywhere.
(() => {
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim()
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "<email>")
    .replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, "<ip>")
    .replace(/\d{4,}/g, "<number>")
    .slice(0, 120);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const unique = (list) => [...new Set(list.filter(Boolean))];
  const path = (url) => { try { return new URL(url, location.href).pathname.replace(/\/[\w-]*\d[\w-]*(?=\/|$)/g, "/<id>"); } catch { return ""; } };
  const label = (el) => clean(
    (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent) ||
    el.closest(".form-group")?.querySelector("label")?.textContent || el.getAttribute("placeholder"));

  const page = {
    path: path(location.href),
    title: clean(document.title),
    menu: unique(all(".main-menu a, .navbar a, nav a").map((a) => a.getAttribute("href") && `${clean(a.textContent)} -> ${path(a.href)}`)),
    headings: unique(all("h1,h2,h3,h4,h5,.card-title,.modal-title").filter((h) => !h.closest("tbody")).map((h) => clean(h.textContent))),
    tabs: unique(all(".nav-tabs a, .nav-pills a").map((a) => clean(a.textContent))),
    buttons: unique(all("button, .btn, .dropdown-item").filter((b) => !b.closest(".main-menu")).map((b) => clean(b.textContent || b.title))),
    tables: all("table").map((t) => ({ columns: all("thead th", t).map((th) => clean(th.textContent)) })),
    forms: all("form").map((f) => ({
      action: path(f.getAttribute("action") || location.href),
      method: (f.getAttribute("method") || "get").toUpperCase(),
      insideModal: clean(f.closest(".modal")?.querySelector(".modal-title")?.textContent) || undefined,
      fields: all("input,select,textarea", f)
        .filter((el) => el.type !== "hidden" && el.name !== "csrfmiddlewaretoken")
        .map((el) => ({
          name: el.name, type: el.type, label: label(el), required: el.required,
          choices: el.tagName === "SELECT" ? all("option", el).slice(0, 30).map((o) => clean(o.textContent)) : undefined,
        })),
    })),
  };

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(page, null, 2)], { type: "application/json" }));
  link.download = `page-${(page.path.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "home")}.json`;
  link.click();
  console.log("Saved", link.download, page);
})();
