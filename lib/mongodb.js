import { MongoClient } from 'mongodb'

let clientPromise

export async function getClient() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured')
  }

  const options = {
    serverSelectionTimeoutMS: 5000,
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options)
      global._mongoClientPromise = client.connect()
    }
    return global._mongoClientPromise
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }

  return clientPromise
}

export async function getDb(dbName = 'Bit-tree') {
  const client = await getClient()
  return client.db(dbName)
}
