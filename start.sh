#!/bin/bash

echo "Starting MongoDB..."
mongod --replSet rs0 --bind_ip_all --logpath /var/log/mongodb/mongod.log --fork

echo "Waiting for MongoDB to start..."
until mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; do
    echo "MongoDB is not ready yet, waiting..."
    sleep 2
done

echo "MongoDB is ready!"

echo "Initializing Replica Set..."
mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})" > /dev/null 2>&1 || true

echo "Waiting for Replica Set to be ready..."
until mongosh --eval "rs.status()" | grep -q "ok.*1" > /dev/null 2>&1; do
    echo "Replica Set is not ready yet, waiting..."
    sleep 2
done

echo "Replica Set is ready!"

echo "Setting DATABASE_URL..."
export DATABASE_URL="mongodb://localhost:27017/zufang?replicaSet=rs0"

echo "Running Prisma db push..."
until npx prisma db push --skip-generate; do
    echo "Waiting for MongoDB to become ready..."
    sleep 2
done

echo "Starting Next.js application..."
cd .next/standalone
exec node server.js
