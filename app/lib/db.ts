import { NextResponse } from "next/server";

const { DB_HOST, DB_USERNAME, DB_PASSWORD, DB_NAME } = process.env;

const config = {
  host: DB_HOST,
  username: DB_USERNAME,
  password: DB_PASSWORD,
  database: DB_NAME,
};

export async function query(query: string, values: any[] = []) {
  try {
    const response = await fetch(`https://${config.host}/psdb.v1alpha1.Database/Execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${btoa(`${config.username}:${config.password}`)}`,
      },
      body: JSON.stringify({
        query,
        params: values,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }

    const { result } = await response.json();
    return result.rows;
  } catch (err) {
    console.error("Database query failed:", err);
    throw new Error("Failed to execute database query.");
  }
}