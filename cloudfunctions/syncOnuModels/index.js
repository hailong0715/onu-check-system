const https = require("https");
const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

const FIELD_MAP = {
  model_name: "model_name",
  brand: "brand",
  carrier: "carrier",
  pon_type: "pon_type",
  gigabit_ports: "gigabit_ports",
  fast_ports: "fast_ports",
  has_2_5g: "has_2_5g",
  wifi_type: "wifi_type",
  recommend_bandwidth: "recommend_bandwidth",
  device_level: "device_level",
  replace_advice: "replace_advice",
  summary: "summary",
  weaknesses: "weaknesses",
  suitable_users: "suitable_users",
  cover_image: "cover_image",
  release_year: "release_year"
};

function requestJson(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let raw = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        raw += chunk;
      });
      res.on("end", () => {
        try {
          const data = raw ? JSON.parse(raw) : {};
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`HTTP ${res.statusCode}: ${raw}`));
            return;
          }
          resolve(data);
        } catch (error) {
          reject(error);
        }
      });
    });
    req.on("error", reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function getTenantAccessToken(appId, appSecret) {
  const result = await requestJson(
    {
      hostname: "open.feishu.cn",
      path: "/open-apis/auth/v3/tenant_access_token/internal",
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    },
    {
      app_id: appId,
      app_secret: appSecret
    }
  );

  if (result.code !== 0 || !result.tenant_access_token) {
    throw new Error(`get tenant_access_token failed: ${JSON.stringify(result)}`);
  }
  return result.tenant_access_token;
}

async function listBitableRecords(token, appToken, tableId) {
  const records = [];
  let pageToken = "";

  do {
    const query = new URLSearchParams({
      page_size: "100"
    });
    if (pageToken) {
      query.set("page_token", pageToken);
    }

    const result = await requestJson({
      hostname: "open.feishu.cn",
      path: `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?${query.toString()}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (result.code !== 0) {
      throw new Error(`list bitable records failed: ${JSON.stringify(result)}`);
    }

    records.push(...(result.data.items || []));
    pageToken = result.data.has_more ? result.data.page_token : "";
  } while (pageToken);

  return records;
}

function normalizeValue(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") return item;
        return item.text || item.name || item.value || item.file_token || "";
      })
      .filter(Boolean);
  }
  if (value && typeof value === "object") {
    return value.text || value.name || value.value || value.file_token || "";
  }
  return value;
}

function normalizeRecord(record) {
  const fields = record.fields || {};
  const data = {};

  Object.keys(FIELD_MAP).forEach((key) => {
    const fieldName = FIELD_MAP[key];
    data[key] = normalizeValue(fields[fieldName]);
  });

  data.model_name = String(data.model_name || "").trim();
  data.model_name_upper = data.model_name.toUpperCase();
  data.gigabit_ports = Number(data.gigabit_ports || 0);
  data.fast_ports = Number(data.fast_ports || 0);
  data.release_year = Number(data.release_year || 0);
  data.has_2_5g = Boolean(data.has_2_5g);
  data.weaknesses = Array.isArray(data.weaknesses) ? data.weaknesses : data.weaknesses ? [data.weaknesses] : [];
  data.suitable_users = Array.isArray(data.suitable_users)
    ? data.suitable_users
    : data.suitable_users
      ? [data.suitable_users]
      : [];
  data.feishu_record_id = record.record_id;

  return data;
}

async function upsertOnuModel(record) {
  const modelName = record.model_name;
  if (!modelName) return "skipped";

  const payload = {
    ...record,
    updated_at: db.serverDate()
  };

  const exists = await db.collection("onu_models").where({ model_name: modelName }).limit(1).get();
  if (exists.data[0]) {
    await db.collection("onu_models").doc(exists.data[0]._id).update({ data: payload });
    return "updated";
  }

  await db.collection("onu_models").add({
    data: {
      ...payload,
      created_at: db.serverDate()
    }
  });
  return "inserted";
}

exports.main = async (event = {}) => {
  const appId = event.app_id || process.env.FEISHU_APP_ID;
  const appSecret = event.app_secret || process.env.FEISHU_APP_SECRET;
  const appToken = event.app_token || process.env.FEISHU_APP_TOKEN;
  const tableId = event.table_id || process.env.FEISHU_TABLE_ID;

  if (!appId || !appSecret || !appToken || !tableId) {
    return {
      ok: false,
      message: "missing config: FEISHU_APP_ID, FEISHU_APP_SECRET, FEISHU_APP_TOKEN, FEISHU_TABLE_ID"
    };
  }

  const token = await getTenantAccessToken(appId, appSecret);
  const feishuRecords = await listBitableRecords(token, appToken, tableId);
  const normalizedRecords = feishuRecords.map(normalizeRecord).filter((item) => item.model_name);

  const stats = {
    inserted: 0,
    updated: 0,
    skipped: feishuRecords.length - normalizedRecords.length
  };

  for (const record of normalizedRecords) {
    const result = await upsertOnuModel(record);
    stats[result] += 1;
  }

  return {
    ok: true,
    total: feishuRecords.length,
    ...stats
  };
};
