import neo4j from "neo4j-driver";

let driver: ReturnType<typeof neo4j.driver> | undefined;

export async function assessments(code: string) {
  const password = process.env.NEO4J_PASSWORD;
  if (!password) throw new Error("Missing Neo4j password");
  driver ??= neo4j.driver("bolt://127.0.0.1:7687", neo4j.auth.basic("neo4j", password), {
    connectionTimeout: 5000,
  });

  const result = await driver.executeQuery(
    `MATCH (:Module {code: $code})-[:HAS_ASSESSMENT]->(item:Assessment)
     RETURN item.title AS title, toString(item.deadline) AS deadline
     ORDER BY title`,
    { code },
    { database: "neo4j", routing: neo4j.routing.READ },
  );
  return result.records.map(record => ({
    title: record.get("title"),
    deadline: record.get("deadline") ?? "Not listed",
  }));
}
