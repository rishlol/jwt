import { Database, Statement } from "bun:sqlite";
import dotenv from "dotenv";

dotenv.config();
const db_file: string = process.env.SQLITE ?? "auth.db";

class DB {
    private db_file: string;
    public database: Database;

    public constructor(db_file_name: string) {
        const file = Bun.file(db_file_name);
        let db_file_exists = false;
        file.exists().then(e => { if(e) db_file_exists = true; });

        // Initialize properties
        this.db_file = db_file_name;
        this.database = new Database(db_file);

        // If sqlite db file does not exist, initialize users table
        if(!db_file_exists) {
            const stmt: Statement = this.database.prepare("CREATE TABLE users (user TEXT PRIMARY KEY, pwdhash TEXT NOT NULL);");
            stmt.run();
        }
    }
}

const db = new DB(db_file);
export default db;
