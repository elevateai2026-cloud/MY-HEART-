// src/lib/api.js
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function getToken() {
  return localStorage.getItem("moniverseToken");
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ── Folders ──────────────────────────────────────────────
export const foldersApi = {
  list: () => request("/api/folders"),
 create: (name, parentId = null, color, glow) => {
  console.log("API create payload:", {
    name,
    parentId,
  });

  return request("/api/folders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
  name,
  parentId,
  color,
  glow,
}),
  });
},
  update: (id, data) =>
    request(`/api/folders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  delete: (id) => request(`/api/folders/${id}`, { method: "DELETE" }),
};

// ── Files ─────────────────────────────────────────────────
export const filesApi = {
  list: (folderId) => request(`/api/files/${folderId}`),

 // 3. src/lib/api.js — upload now appends all files under the "files" key
upload: (folderId, files) => {
  const form = new FormData();
  // files can be a single File or an array
  const fileArray = Array.isArray(files) ? files : [files];
  fileArray.forEach((f) => form.append("files", f));   // ✅ key matches upload.array("files")

  return request(`/api/files/${folderId}`, {
    method: "POST",
    body: form,
  });
},

  rename: (fileId, name) =>
    request(`/api/files/${fileId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }),

  deleteOne: (fileId) => request(`/api/files/${fileId}`, { method: "DELETE" }),

  deleteBulk: (folderId, fileIds) =>
    request(`/api/files/bulk/${folderId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileIds }),
    }),

  // Returns the full URL to use directly in <img src="">
  imageUrl: (fileId) =>
    `${BASE_URL}/api/files/image/${fileId}`,
};
// ── Future Plans ──────────────────────────────────────────
export const futurePlansApi = {
  list: () => request("/api/future-plans"),

  create: (data) =>
    request("/api/future-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    request(`/api/future-plans/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  uploadMedia: (id, { photos, video }, onProgress) => {
    const form = new FormData();
    photos.forEach((photo) => form.append("photos", photo));
    if (video) form.append("video", video);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${BASE_URL}/api/future-plans/${id}/media`);
      xhr.setRequestHeader("Authorization", `Bearer ${getToken()}`);

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      });

      xhr.addEventListener("load", () => {
        let payload;

        try {
          payload = JSON.parse(xhr.responseText || "{}");
        } catch {
          payload = {};
        }

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(payload);
          return;
        }

        reject(new Error(payload.error || `Upload failed: ${xhr.status}`));
      });

      xhr.addEventListener("error", () =>
        reject(new Error("Network error while uploading mission media"))
      );
      xhr.addEventListener("abort", () =>
        reject(new Error("Mission media upload was cancelled"))
      );

      xhr.send(form);
    });
  },
};
