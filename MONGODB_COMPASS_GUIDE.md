# MongoDB Compass Connection Guide

## 🔍 Database Status

Your database **EXISTS** and has the following collections with data:

| Collection | Documents | Status |
|------------|-----------|--------|
| campaigns  | 4         | ✅ Has Data |
| users      | 4         | ✅ Has Data |
| donations  | 3         | ✅ Has Data |
| requests   | 0         | ⚠️ Empty |

## 📌 How to Connect to MongoDB Compass

### Step 1: Copy the Connection String

```
mongodb://localhost:27017/crowd_platform_2024
```

### Step 2: Open MongoDB Compass

1. Launch MongoDB Compass application
2. You'll see a connection screen

### Step 3: Paste Connection String

1. In the connection string field at the top, paste:
   ```
   mongodb://localhost:27017/crowd_platform_2024
   ```
2. Click **"Connect"** button

### Step 4: View Collections

Once connected:
1. Look at the **left sidebar** - you should see database name: `crowd_platform_2024`
2. Click on the database name to expand it
3. You'll see 4 collections:
   - `campaigns` (4 documents)
   - `donations` (3 documents)
   - `requests` (0 documents - empty)
   - `users` (4 documents)

### Step 5: View Schema

1. Click on any collection (e.g., `campaigns`)
2. Click on the **"Schema"** tab at the top
3. Click **"Analyze Schema"** button
4. You should see the schema structure

## 🚨 Common Issues & Solutions

### Issue 1: "No collections appear"
**Solution:** Make sure you clicked on the database name `crowd_platform_2024` in the left sidebar to expand it.

### Issue 2: "Collections show but no schema"
**Solution:** 
1. Click on a collection that has data (NOT `requests` since it's empty)
2. Go to Schema tab
3. Click "Analyze Schema" button

### Issue 3: "Can't see database in list"
**Solution:** 
- Make sure you're using the exact connection string above
- The database name should be part of the connection string
- Try clicking "Refresh" in Compass

### Issue 4: "Schema analysis says 'No documents'"
**Solution:** Your collection is empty. Check `campaigns`, `users`, or `donations` instead which have data.

## 🔧 Verify Your Connection

Run this command to verify your database has data:

```bash
node scripts/check-collections.js
```

This will show you all collections and document counts.

## 📊 Expected Schema View

When you analyze the `campaigns` collection schema, you should see fields like:
- `_id` (ObjectId)
- `title` (String)
- `description` (String)
- `category` (String)
- `targetAmount` (Number)
- `currentAmount` (Number)
- `status` (String)
- `creator` (ObjectId)
- And many more...

When you analyze the `users` collection, you should see:
- `_id` (ObjectId)
- `firstName` (String)
- `lastName` (String)  
- `email` (String)
- `role` (String)
- `userType` (String)
- And more...

## ✅ Quick Test

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017/crowd_platform_2024`
3. Click on `crowd_platform_2024` database in left sidebar
4. Click on `campaigns` collection
5. You should see 4 campaigns in the Documents tab
6. Click Schema tab → Analyze Schema
7. You should see the full schema structure!

## 🎯 The Schema DOES Exist!

Your database is fully functional with proper schemas. The collections were created automatically when you inserted data. MongoDB creates collections and their schemas dynamically based on the documents you insert (following your Mongoose models).
