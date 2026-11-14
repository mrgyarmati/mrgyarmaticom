// Load the same env files Next.js does (.env.local first), so integration tests can reach the database.
import { config } from 'dotenv'

config({ path: ['.env.local', '.env'] })
