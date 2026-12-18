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

  upload: async (folderId, files) => {
    const all = Array.isArray(files) ? files : [files];
    const uploaded = [];
    // Keep each request small enough for the backend's upload queue.
    for (let i = 0; i < all.length; i += 10) {
      const form = new FormData();
      all.slice(i, i + 10).forEach(file => form.append("files", file));
      try {
        const batch = await request(`/api/files/${folderId}`, {method:"POST", body:form});
        uploaded.push(...batch);
      } catch (error) {
        if (uploaded.length) {
          throw new Error(`${uploaded.length} files uploaded before an error. Refresh the folder before retrying the remaining files. ${error.message}`, {cause:error});
        }
        throw error;
      }
    }
    return uploaded;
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

export const accessApi = {
  login: (body)=>request("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),
  options: async (signal) => {
    const r=await fetch(`${BASE_URL}/api/auth/options`,{signal,cache:"no-store"});
    return r.ok?r.json():{rolesEnabled:false};
  },
  verify: async (signal) => {
    const r=await fetch(`${BASE_URL}/api/auth/verify`,{headers:{Authorization:`Bearer ${getToken()}`},signal,cache:"no-store"});
    if(r.status===401||r.status===403)return null;
    if(!r.ok)throw new Error("Could not verify your access");
    return r.json();
  },
};

export const usersApi = {
  list: (signal)=>request("/api/admin/users",{signal}),
  create: (body)=>request("/api/admin/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),
  update: (id,body)=>request(`/api/admin/users/${encodeURIComponent(id)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),
};

export const valentineApi = {
  async soundtrack(signal) {
    const response=await fetch(`${BASE_URL}/api/valentine/soundtrack`,{signal,cache:"no-store",headers:{Authorization:`Bearer ${getToken()}`}});
    if(!response.ok||!response.headers.get("content-type")?.startsWith("audio/mpeg"))throw new Error("Valentine music is unavailable.");
    return response.blob();
  },
  status: signal=>request("/api/valentine/status",{signal,cache:"no-store"}),
  read: signal=>request("/api/valentine",{signal,cache:"no-store"}),
  recipient: recipient=>request("/api/valentine/recipient",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({recipient})}),
  choose: choice=>request("/api/valentine/choice",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({choice})}),
  savePhoto: (slot,file,caption)=>{
    const body=new FormData();
    body.append("photo",file);
    body.append("caption",caption);
    return request(`/api/valentine/photos/${encodeURIComponent(slot)}`,{method:"POST",body});
  },
  folio: async signal=>{
    const response=await fetch(`${BASE_URL}/api/valentine/folio`,{signal,cache:"no-store",headers:{Authorization:`Bearer ${getToken()}`}});
    if(!response.ok || !response.headers.get("content-type")?.startsWith("application/octet-stream"))
      throw new Error("Could not open this page.");
    return response.arrayBuffer();
  },
  photo: async(slot,signal)=>{
    const res=await fetch(`${BASE_URL}/api/valentine/photos/${encodeURIComponent(slot)}`,{signal,cache:"no-store",headers:{Authorization:`Bearer ${getToken()}`}});
    if(!res.ok || !res.headers.get("content-type")?.startsWith("image/"))throw new Error("Could not open the photo.");
    return res.blob();
  },
};

export async function fetchMuseumAvatar(signal){
  const token=getToken();
  if(!token)return null;
  const r=await fetch(`${BASE_URL}/api/museum/avatar`,{
    signal,cache:"no-store",headers:{Authorization:`Bearer ${token}`},
  });
  return r.ok&&r.headers.get("content-type")?.split(";")[0]==="model/gltf-binary"?r.arrayBuffer():null;
}
