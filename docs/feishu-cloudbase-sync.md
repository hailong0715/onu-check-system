# 飞书多维表格同步到微信云数据库

## 1. 先处理密钥安全

`app_secret` 已经在对话中出现过，建议在飞书开放平台重置一次。

重置后不要写入代码仓库，只配置到微信云函数环境变量。

## 2. 飞书应用权限

在飞书开放平台进入你的应用，确认添加多维表格相关权限：

- 查看、评论、编辑和管理多维表格
- 查看、评论、编辑和管理云空间中所有文件

如果你的应用权限粒度更细，只要保证应用可以读取目标多维表格记录即可。

修改权限后，需要发布应用版本，企业内应用还需要管理员审核/启用。

## 3. 多维表格字段

目标数据表字段名保持如下：

| 字段名 | 类型 |
|---|---|
| model_name | 文本 |
| brand | 单选 |
| carrier | 单选 |
| pon_type | 单选 |
| gigabit_ports | 数字 |
| fast_ports | 数字 |
| has_2_5g | 复选框 |
| wifi_type | 单选 |
| recommend_bandwidth | 单选 |
| device_level | 单选 |
| replace_advice | 多行文本 |
| summary | 多行文本 |
| weaknesses | 多选 |
| suitable_users | 多选 |
| cover_image | 附件 |
| release_year | 数字 |

## 4. 获取 app_token 和 table_id

打开多维表格，浏览器地址一般类似：

```text
https://xxx.feishu.cn/base/APP_TOKEN?table=TABLE_ID
```

其中：

- `APP_TOKEN` 配置为 `FEISHU_APP_TOKEN`
- `TABLE_ID` 配置为 `FEISHU_TABLE_ID`

如果地址栏不明显，可以通过飞书开放平台的「列出数据表」接口查询。

## 5. 配置云函数环境变量

在微信开发者工具中：

1. 打开「云开发」。
2. 进入「云函数」。
3. 找到 `syncOnuModels`。
4. 配置环境变量：

```text
FEISHU_APP_ID=你的飞书 App ID
FEISHU_APP_SECRET=你的飞书 App Secret
FEISHU_APP_TOKEN=你的多维表格 app_token
FEISHU_TABLE_ID=你的数据表 table_id
```

## 6. 上传并运行云函数

在微信开发者工具中右键：

```text
cloudfunctions/syncOnuModels
```

选择：

```text
上传并部署：云端安装依赖
```

测试参数可以传空对象：

```json
{}
```

成功返回示例：

```json
{
  "ok": true,
  "total": 12,
  "inserted": 10,
  "updated": 2,
  "skipped": 0
}
```

## 7. 云数据库集合

云函数会写入集合：

```text
onu_models
```

前端查询云函数 `searchOnuModel` 会从这个集合按 `model_name` 模糊查询。

## 8. 定时同步

确认手动同步成功后，可以给 `syncOnuModels` 添加云函数定时触发器，例如每 6 小时同步一次。
