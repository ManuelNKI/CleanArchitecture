import 'dotenv/config';
import { get } from 'env-var';

export const envs = {
    PORT: get('PORT').required().asIntPositive(),
    MONGO_URL: get('MONGO_URL').required().asString(),
    MONGO_DB_NAME: get('MONGO_DB_NAME').required().asString(),
    JWT_SEED: get('JWT_SEED').required().asString(),

    MSSQL_SA_PASSWORD: get('MSSQL_SA_PASSWORD').required().asString(),
    MSSQL_HOST: get('MSSQL_HOST').required().asString(),
    MSSQL_DATABASE: get('MSSQL_DATABASE').required().asString()
}