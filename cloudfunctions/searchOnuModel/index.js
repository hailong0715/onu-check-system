const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event) => {
  const keyword = String(event.keyword || "").trim().toUpperCase();
  if (!keyword) {
    return { data: null, message: "empty keyword" };
  }

  const result = await db
    .collection("onu_models")
    .where({
      model_name: db.RegExp({
        regexp: keyword,
        options: "i"
      })
    })
    .limit(1)
    .get();

  return {
    data: result.data[0] || null
  };
};
