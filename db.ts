import { Database } from "bun:sqlite";

const db_file = 'auth.db';

class DB {
    private db_file: string;
    public database: Database;

    public constructor(db_file_name: string) {
        this.db_file = db_file_name;
        this.database = new Database(db_file);
    }
}
const db = new DB(db_file);

export default db;
