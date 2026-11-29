const API_URL = "/api";

async function api(method, path, body) {
  const options = {
    method,
    credentials: "include",
    headers: {},
  };

  if (typeof body != "undefined") {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(API_URL + path, options);

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
  }

  if (!response.ok) {
    throw new Error(errorMessage(data, response.status));
  }
  return data;
}

function errorMessage(data, status) {
  if (data && data.errors) {
    return data.errors
      .map((e) => e.loc[e.loc.length - 1] + ": " + e.msg)
      .join(", ");
  }
  if (data && data.detail) {
    return data.detail;
  }
  return "Something went wrong (" + status + ")";
}
