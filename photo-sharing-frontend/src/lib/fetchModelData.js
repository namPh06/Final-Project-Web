const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8081";

function getToken() {
  return localStorage.getItem("photo_app_token");
}

function buildHeaders(extra = {}) {
  const headers = { ...extra };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function resolveUrl(url) {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }                                                                              
  return `${API_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

function getImageUrl(fileName) {
  return `${API_BASE_URL}/images/${fileName}`;
}

function parseResponse(response) {
  if (response.status === 204) {
    return Promise.resolve(null);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

function request(url, options = {}) {
  return fetch(resolveUrl(url), options).then((response) =>
    parseResponse(response).then((body) => {
      if (!response.ok) {
        const message =
          typeof body === "string"
            ? body
            : body?.message || `HTTP Error: ${response.status} ${response.statusText}`;
        const error = new Error(message);
        error.status = response.status;
        error.body = body;
        return Promise.reject(error);
      }
      return body;
    }),
  );
}

function fetchModel(url) {
  return request(url, {
    headers: buildHeaders(),
  });
}

function postModel(url, body) {
  return request(url, {
    method: "POST",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

function putModel(url, body) {
  return request(url, {
    method: "PUT",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

function deleteModel(url) {
  return request(url, {
    method: "DELETE",
    headers: buildHeaders(),
  });
}

function postFormData(url, formData) {
  return request(url, {
    method: "POST",
    headers: buildHeaders(),
    body: formData,
  });
}

export default fetchModel;
export { postModel, putModel, deleteModel, postFormData, getToken, getImageUrl };
