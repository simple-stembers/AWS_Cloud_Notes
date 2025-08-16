const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");

const TABLE_NAME = process.env.TABLE_NAME;

const ddbClient = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(ddbClient);

const response = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "*",
  },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  try {
    const method =
      event.requestContext?.http?.method || event.httpMethod || "GET";
    const path =
      event.requestContext?.http?.path || event.path || "/";
    const id = event.pathParameters?.id;
    const body = event.body ? JSON.parse(event.body) : {};

    if (method === "OPTIONS") {
      return response(200, { ok: true });
    }

    // GET /notes
    if (method === "GET" && path.endsWith("/notes") && !id) {
      const res = await ddb.send(
        new ScanCommand({ TableName: TABLE_NAME, Limit: 50 })
      );
      return response(200, res.Items || []);
    }

    // POST /notes
    if (method === "POST" && path.endsWith("/notes")) {
      const item = {
        id: randomUUID(),
        title: (body.title || "").toString().trim(),
        content: (body.content || "").toString().trim(),
        createdAt: new Date().toISOString(),
      };
      if (!item.title) return response(400, { message: "title is required" });
      await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
      return response(201, item);
    }

    // GET /notes/{id}
    if (method === "GET" && id) {
      const res = await ddb.send(
        new GetCommand({ TableName: TABLE_NAME, Key: { id } })
      );
      if (!res.Item) return response(404, { message: "Not found" });
      return response(200, res.Item);
    }

    // PUT /notes/{id}
    if (method === "PUT" && id) {
      const updates = {};
      if (body.title !== undefined) updates.title = body.title.toString().trim();
      if (body.content !== undefined)
        updates.content = body.content.toString().trim();
      if (Object.keys(updates).length === 0)
        return response(400, { message: "No fields to update" });

      const expr = [];
      const names = {};
      const values = {};
      for (const [k, v] of Object.entries(updates)) {
        expr.push(`#${k} = :${k}`);
        names["#" + k] = k;
        values[":" + k] = v;
      }
      const res = await ddb.send(
        new UpdateCommand({
          TableName: TABLE_NAME,
          Key: { id },
          UpdateExpression: "SET " + expr.join(", "),
          ExpressionAttributeNames: names,
          ExpressionAttributeValues: values,
          ReturnValues: "ALL_NEW",
        })
      );
      return response(200, res.Attributes || { id, ...updates });
    }

    // DELETE /notes/{id}
    if (method === "DELETE" && id) {
      await ddb.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { id } }));
      return response(204, {});
    }

    return response(404, { message: "Route not found" });
  } catch (err) {
    console.error(err);
    return response(500, { message: "Internal Server Error", error: err.message });
  }
};