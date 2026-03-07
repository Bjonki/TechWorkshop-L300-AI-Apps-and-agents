"""Migrate Cosmos DB data from old to new account"""
import os
from azure.cosmos import CosmosClient, PartitionKey
from dotenv import load_dotenv

# Source (old) Cosmos DB
OLD_ENDPOINT = os.environ.get("OLD_COSMOS_ENDPOINT")
OLD_KEY = os.environ.get("OLD_COSMOS_KEY")
OLD_DATABASE = "zava"
OLD_CONTAINER = "product_catalog"

# Target (new) Cosmos DB
NEW_ENDPOINT = os.environ.get("NEW_COSMOS_ENDPOINT")
NEW_KEY = os.environ.get("NEW_COSMOS_KEY")
NEW_DATABASE = "workbench"
NEW_CONTAINER = "product_catalog"

print("=== Cosmos DB Data Migration ===\n")
print(f"Source: {OLD_ENDPOINT}")
print(f"Target: {NEW_ENDPOINT}")

# Connect to source
print("\nConnecting to source...")
source_client = CosmosClient(OLD_ENDPOINT, OLD_KEY)
source_db = source_client.get_database_client(OLD_DATABASE)
source_container = source_db.get_container_client(OLD_CONTAINER)

# Connect to target
print("Connecting to target...")
target_client = CosmosClient(NEW_ENDPOINT, NEW_KEY)
target_db = target_client.get_database_client(NEW_DATABASE)
target_container = target_db.get_container_client(NEW_CONTAINER)

# Read all items from source
print("\nReading items from source...")
items = list(source_container.read_all_items())
print(f"Found {len(items)} items to migrate")

# Migrate items
print("\nMigrating items...")
success = 0
failed = 0
for item in items:
    try:
        # Upsert to handle both new and existing items
        target_container.upsert_item(item)
        success += 1
        if success % 10 == 0:
            print(f"  Migrated {success} items...")
    except Exception as e:
        failed += 1
        print(f"  Failed to migrate item {item.get('id', 'unknown')}: {e}")

print(f"\n=== Migration Complete ===")
print(f"✅ Successfully migrated: {success} items")
print(f"❌ Failed: {failed} items")
