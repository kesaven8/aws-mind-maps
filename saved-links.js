const storageKey = "cloud-atlas:saved-links:v1";
const colors = {
  Violet: "#6944bf",
  Blue: "#2563bb",
  Teal: "#0f766e",
  Green: "#407325",
  Amber: "#996000",
  Rose: "#ba3e68"
};

function readLibrary() {
  const library = JSON.parse(localStorage.getItem(storageKey));
  return library ?? { folders: [], links: [] };
}

function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function publicUrl(url) {
  const host = url.hostname.replace(/\.$/, "");
  return !url.port && /\.[a-z][a-z0-9-]*$/i.test(host)
    && !/\.(localhost|local|internal|test|invalid|example|onion|lan|corp|home)$/i.test(host);
}

function previewText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function fetchPreview(url) {
  const requestedUrl = new URL(url);
  requestedUrl.hash = "";
  const endpoint = new URL("https://api.microlink.io/");
  endpoint.searchParams.set("url", requestedUrl.href);
  const response = await fetch(endpoint, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return null;
  const { status, data } = await response.json();
  if (status !== "success" || !data) return null;
  const image = webUrl(data.image?.url);
  const preview = {
    title: previewText(data.title, 200),
    description: previewText(data.description, 360),
    image: image?.protocol === "https:" && publicUrl(image) ? image.href : ""
  };
  return Object.values(preview).some(Boolean) ? preview : null;
}

export function mountSavedLinks(screen, escape) {
  const find = selector => screen.querySelector(selector);
  const folderList = find(".links-folder-list");
  const collectionTitle = find("#links-collection-title");
  const cards = find(".links-cards");
  const status = find(".links-status");
  const dialog = find(".links-dialog");
  const form = find(".links-form");
  const pending = new Map();
  let selected = "all";
  let library = { folders: [], links: [] };
  let submit;

  function folderName(id) {
    return library.folders.find(folder => folder.id === id)?.name ?? "Uncategorized";
  }

  function folderColor(id) {
    return colors[library.folders.find(folder => folder.id === id)?.color] ?? "#676981";
  }

  function cardContents(link, url) {
    const title = link.title || link.preview?.title || url.hostname;
    const image = webUrl(link.preview?.image);
    const previewImage = image?.protocol === "https:" && publicUrl(image)
      ? '<img src="' + escape(image.href) + '" loading="lazy" referrerpolicy="no-referrer" alt="">' : "";
    const description = link.preview?.description || (pending.has(link.id) ? "Fetching preview…" : "");
    return `
      <a class="links-card-preview" href="${escape(url.href)}" target="_blank" rel="noopener noreferrer">
        <span class="links-card-art" style="--folder-color:${folderColor(link.folderId)}">
          <span aria-hidden="true">↗</span>${previewImage}
        </span>
        <span class="links-card-copy">
          <span class="links-domain">${escape(url.host)} <span aria-hidden="true">↗</span></span>
          <strong>${escape(title)}</strong>
          ${description ? '<span class="links-description">' + escape(description) + '</span>' : ""}
        </span>
      </a>
      <div class="links-card-footer">
        <span class="links-tag" style="--folder-color:${folderColor(link.folderId)}">${escape(folderName(link.folderId))}</span>
        <button class="secondary" type="button" data-links-action="edit" data-id="${escape(link.id)}"
          aria-label="Edit ${escape(title)}">Edit</button>
      </div>`;
  }

  function render() {
    const folders = [{ id: "all", name: "All links" }, ...library.folders, { id: "", name: "Uncategorized" }];
    const active = folders.find(folder => folder.id === selected) ?? folders[0];
    selected = active.id;
    const counts = new Map();
    for (const link of library.links) counts.set(link.folderId, (counts.get(link.folderId) ?? 0) + 1);
    folderList.innerHTML = folders.map(folder => `
      <li><button class="links-folder" type="button" data-links-action="select" data-id="${escape(folder.id)}"
        aria-pressed="${selected === folder.id}" style="--folder-color:${folderColor(folder.id)}">
        <span class="links-folder-icon" aria-hidden="true"></span><span>${escape(folder.name)}</span>
        <span class="links-folder-count">${folder.id === "all" ? library.links.length : counts.get(folder.id) ?? 0}</span>
      </button></li>`).join("");
    collectionTitle.textContent = active.name;
    find(".links-edit-folder").hidden = !active.color;
    const visible = library.links.filter(link => (selected === "all" || link.folderId === selected) && webUrl(link.url));
    find(".links-count").textContent = visible.length + (visible.length === 1 ? " link" : " links");
    cards.innerHTML = visible.length ? visible.map(link => `
      <article class="links-card" data-link-id="${escape(link.id)}">${cardContents(link, webUrl(link.url))}</article>`).join("")
      : '<p class="links-empty">' + (selected === "all" ? "Add a link to start your collection." : "There are no links in this folder yet.") + '</p>';
  }

  function commit(change) {
    try {
      const next = change(readLibrary());
      localStorage.setItem(storageKey, JSON.stringify(next));
      library = next;
      return true;
    } catch {
      (dialog.open ? form.querySelector(".links-form-error") : status).textContent =
        "Changes could not be saved. Check that browser storage is available.";
      return false;
    }
  }

  function finish(message) {
    dialog.close();
    render();
    status.textContent = message;
    collectionTitle.focus();
  }

  async function loadPreview(link, url, request) {
    let preview;
    try {
      preview = await fetchPreview(url);
    } catch {
      preview = null;
    }
    if (pending.get(link.id) !== request) return;
    pending.delete(link.id);
    if (preview && !commit(current => ({
      ...current,
      links: current.links.map(item => item.id === link.id && item.url === link.url ? { ...item, preview } : item)
    }))) preview = null;
    const current = library.links.find(item => item.id === link.id && item.url === link.url);
    const card = [...cards.children].find(item => item.dataset.linkId === link.id);
    if (!current || !card) return;
    const focused = document.activeElement;
    const restore = card.contains(focused) && focused.tagName;
    card.innerHTML = cardContents(current, url);
    if (restore) card.querySelector(restore)?.focus();
    status.textContent = preview ? "Page preview updated." : "Page preview unavailable. Your link is saved.";
  }

  function openEditor(title, fields, buttonLabel, onSubmit, remove) {
    form.innerHTML = `
      <h2 id="links-dialog-title">${title}</h2>
      ${fields}
      <p class="links-form-error" role="alert"></p>
      <div class="links-dialog-actions">
        ${remove ? '<button class="secondary links-delete" type="button" data-links-action="' + remove.action + '">' + remove.label + '</button>' : ""}
        <button class="secondary" type="button" data-links-action="cancel">Cancel</button>
        <button class="primary" type="submit">${buttonLabel}</button>
      </div>`;
    submit = onSubmit;
    if (!dialog.open) dialog.showModal();
    form.querySelector("[autofocus], [data-links-action=cancel]").focus();
  }

  function editLink(link) {
    const folderId = link?.folderId ?? (selected === "all" ? "" : selected);
    const options = [{ id: "", name: "Uncategorized" }, ...library.folders].map(folder =>
      '<option value="' + escape(folder.id) + '"' + (folder.id === folderId ? ' selected' : '') + '>' + escape(folder.name) + '</option>').join("");
    openEditor(link ? "Edit link" : "Add link", `
      <label>URL <input name="url" inputmode="url" placeholder="https://docs.aws.amazon.com/" required maxlength="4096" autofocus value="${escape(link?.url ?? "")}"></label>
      <label>Title (optional) <input name="title" maxlength="160" value="${escape(link?.title ?? "")}"></label>
      <label>Folder <select name="folder">${options}</select></label>
      <label class="links-preview-option"><input type="checkbox" name="preview" ${link ? "" : "checked"} aria-describedby="links-preview-help"> Fetch page preview</label>
      <p id="links-preview-help">Public URLs are sent to Microlink to fetch a title, description, and image.</p>`,
    "Save link", data => {
      const entered = data.get("url").trim();
      const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(entered) && !/^[^/:]+:\d+(?=[/?#]|$)/.test(entered);
      const url = webUrl(hasScheme ? entered : "https://" + entered);
      if (!entered || !url) {
        form.querySelector(".links-form-error").textContent = "Enter a valid HTTP or HTTPS URL.";
        form.elements.url.focus();
        return;
      }
      const sameUrl = link?.url === url.href;
      const record = {
        id: link?.id ?? crypto.getRandomValues(new Uint32Array(4)).join("-"),
        url: url.href, title: data.get("title").trim(), folderId: data.get("folder"),
        preview: sameUrl ? link.preview : null
      };
      if (!commit(current => ({
        ...current,
        links: link ? current.links.map(item => item.id === link.id ? {
          ...record, preview: item.url === record.url ? item.preview : null
        } : item) : [record, ...current.links]
      }))) return;
      const wantsPreview = data.has("preview");
      const request = wantsPreview && publicUrl(url) ? Symbol() : null;
      if (!sameUrl) pending.delete(record.id);
      if (request) pending.set(record.id, request);
      if (selected !== "all") selected = record.folderId;
      finish(wantsPreview && !request ? "Link saved. Page previews are available for public domains." : "Link saved.");
      if (request) void loadPreview(record, url, request);
    }, link ? { action: "remove-link", label: "Delete link" } : null);
  }

  function editFolder(folder) {
    const options = Object.entries(colors).map(([name, color]) => `
      <label class="links-color" style="--folder-color:${color}">
        <input type="radio" name="color" value="${name}" ${name === (folder?.color ?? "Violet") ? "checked" : ""}>
        <span>${name}</span>
      </label>`).join("");
    openEditor(folder ? "Edit folder" : "New folder", `
      <label>Folder name <input name="name" required maxlength="60" autofocus value="${escape(folder?.name ?? "")}"></label>
      <fieldset><legend>Folder color</legend><div class="links-colors">${options}</div></fieldset>`,
    folder ? "Save folder" : "Create folder", data => {
      const name = data.get("name").trim();
      if (!name) {
        form.querySelector(".links-form-error").textContent = "Enter a folder name.";
        form.elements.name.focus();
        return;
      }
      const record = { id: folder?.id ?? crypto.getRandomValues(new Uint32Array(4)).join("-"), name, color: data.get("color") };
      if (!commit(current => ({
        ...current,
        folders: folder ? current.folders.map(item => item.id === record.id ? record : item) : [...current.folders, record]
      }))) return;
      selected = record.id;
      finish(folder ? "Folder updated." : "Folder created.");
    }, folder ? { action: "remove-folder", label: "Delete folder" } : null);
  }

  let editingLink;
  screen.addEventListener("click", event => {
    const button = event.target.closest("[data-links-action]");
    if (!button) return;
    switch (button.dataset.linksAction) {
      case "select":
        selected = button.dataset.id;
        render();
        folderList.querySelector("[aria-pressed=true]").focus();
        break;
      case "add": editLink(); break;
      case "edit":
        editingLink = library.links.find(link => link.id === button.dataset.id);
        if (editingLink) editLink(editingLink);
        break;
      case "new-folder": editFolder(); break;
      case "edit-folder": editFolder(library.folders.find(folder => folder.id === selected)); break;
      case "cancel": dialog.close(); break;
      case "remove-link": {
        const id = editingLink.id;
        openEditor("Delete link?", "<p>This removes the link from your collection.</p>", "Delete link", () => {
          if (!commit(current => ({ ...current, links: current.links.filter(link => link.id !== id) }))) return;
          pending.delete(id);
          finish("Link deleted.");
        });
        break;
      }
      case "remove-folder": {
        const id = selected;
        openEditor("Delete folder?", "<p>Links in this folder will move to Uncategorized.</p>", "Delete folder", () => {
          if (!commit(current => ({
            folders: current.folders.filter(folder => folder.id !== id),
            links: current.links.map(link => link.folderId === id ? { ...link, folderId: "" } : link)
          }))) return;
          selected = "";
          finish("Folder deleted.");
        });
        break;
      }
    }
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    form.querySelector(".links-form-error").textContent = "";
    submit(new FormData(form));
  });
  cards.addEventListener("error", event => {
    if (event.target.tagName === "IMG") event.target.remove();
  }, true);

  function show() {
    try {
      library = readLibrary();
    } catch {
      status.textContent = "Saved links could not be loaded from browser storage.";
    }
    render();
  }

  window.addEventListener("storage", event => {
    if ((event.key === storageKey || event.key === null) && !screen.hidden && !dialog.open) show();
  });
  return show;
}
