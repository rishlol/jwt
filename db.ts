import { Database, Statement } from "bun:sqlite";
import ENV from "./ENV";

const db_file: string = ENV.SQLITE ?? "auth.db";
const sql_create_users: string = "CREATE TABLE IF NOT EXISTS users (user TEXT PRIMARY KEY, pwdhash TEXT NOT NULL, salt TEXT NOT NULL);";

class DB {
    private db_file: string;
    public database: Database;

    public constructor(db_file_name: string) {
        // Initialize properties
        this.db_file = db_file_name;
        this.database = new Database(this.db_file);

        // Initialize database if required
        const stmt: Statement = this.database.prepare(sql_create_users);
        stmt.run();
    }

    public getDBFile(): string { return this.db_file; }
}

const db = new DB(db_file);
export default db;
